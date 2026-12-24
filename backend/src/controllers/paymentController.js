const mongoose = require('mongoose');
const crypto = require('node:crypto');
const Razorpay = require('razorpay');
const { Cashfree, CFEnvironment } = require('cashfree-pg');
const BagItem = require('../models/BagItem');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Coupon = require('../models/Coupon');
const Product = require('../models/Product');
const { getProduct, getPriceSummary } = require('../services/commerce');
const { validateCoupon } = require('../services/couponService');
const { sendOrderConfirmation } = require('../services/orderEmail');
const { verifyRazorpaySignature } = require('../services/razorpaySignature');
const { getUserForOrder } = require('./orderController');
const { deductOrderStockAgain, restoreOrderStock } = require('../services/sizeStock');

const codEnabled = () => (process.env.ENABLE_COD || 'true').toLowerCase() !== 'false';
const cashfreeEnabled = () => Boolean(process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY);
const terminalCashfreePaymentStatuses = new Set(['FAILED', 'USER_DROPPED', 'VOID', 'CANCELLED']);
const pendingCashfreePaymentStatuses = new Set(['PENDING', 'NOT_ATTEMPTED']);

const createCashfreeIdempotencyKey = () => `kyraa_${crypto.randomUUID()}`;

const getUniqueSuccessfulPaymentIds = (payments = []) =>
  [...new Set(payments
    .filter((payment) => String(payment?.payment_status || '').toUpperCase() === 'SUCCESS')
    .map((payment) => payment?.cf_payment_id ? String(payment.cf_payment_id) : '')
    .filter(Boolean))];

const getCrossAttemptSuccessfulPaymentIds = (payments = []) => {
  const ids = [];
  for (const payment of payments) {
    if (payment?.cashfreePaymentId) ids.push(String(payment.cashfreePaymentId));
    if (Array.isArray(payment?.cashfreeDuplicatePaymentIds)) ids.push(...payment.cashfreeDuplicatePaymentIds);
  }
  return [...new Set(ids.map((id) => String(id)).filter(Boolean))];
};

const isAmbiguousCashfreeError = (error) => {
  const code = String(error?.code || '').toUpperCase();
  return code === 'ECONNABORTED' ||
    code === 'ETIMEDOUT' ||
    code === 'UND_ERR_CONNECT_TIMEOUT' ||
    error?.message === 'timeout of 0ms exceeded' ||
    (!error?.response && Boolean(error?.request));
};

const isConfirmedCashfreeOrderNotFound = (error) => {
  if (Number(error?.response?.status) !== 404) return false;
  const data = error?.response?.data;
  const code = String(data?.code || data?.error_code || error?.code || '').toLowerCase();
  const message = String(data?.message || data?.error || error?.message || '').toLowerCase();
  return code.includes('order_not_found') ||
    code.includes('order not found') ||
    (code === 'not_found' && message.includes('order')) ||
    (message.includes('order') && message.includes('not found'));
};

const recordCashfreeReconciliation = async (paymentId, successfulPaymentIds = []) => {
  const payment = await Payment.findById(paymentId).lean();
  if (!payment) return;
  const attempts = await Payment.find({
    order: payment.order,
    method: 'cashfree'
  }).lean();
  const ids = getCrossAttemptSuccessfulPaymentIds([
    ...attempts,
    { cashfreePaymentId: successfulPaymentIds?.[0] },
    { cashfreeDuplicatePaymentIds: successfulPaymentIds }
  ]);
  if (ids.length > 1) {
    await Payment.updateMany(
      { order: payment.order, method: 'cashfree' },
      {
        $set: {
          cashfreeDuplicatePaymentIds: ids,
          cashfreeReconciliationRequired: true
        },
        $unset: { cashfreeActiveOrder: '' }
      }
    );
  }
};

const retryPersistedCashfreeCreate = async (cashfree, attempt) => {
  if (!attempt?.cashfreeOrderId || !attempt.cashfreeCreatePayload || !attempt.cashfreeIdempotencyKey) {
    throw new Error('The persisted Cashfree order attempt is incomplete.');
  }
  try {
    const fetched = await cashfree.PGFetchOrder(
      attempt.cashfreeOrderId,
      attempt.cashfreeOrderId,
      attempt.cashfreeIdempotencyKey
    );
    return { action: 'reuse', fetched };
  } catch (error) {
    if (isConfirmedCashfreeOrderNotFound(error) || isAmbiguousCashfreeError(error)) {
      const gatewayOrder = await cashfree.PGCreateOrder(
        attempt.cashfreeCreatePayload,
        attempt.cashfreeOrderId,
        attempt.cashfreeIdempotencyKey
      );
      return { action: 'created', gatewayOrder };
    }
    throw error;
  }
};

const getValidCashfreePhone = (order, user) => {
  const candidates = [order.addressSnapshot?.mobile, user.mobile];
  for (const candidate of candidates) {
    const digits = String(candidate || '').replace(/\D/g, '');
    if (/^[6-9]\d{9}$/.test(digits)) return digits;
  }
  return null;
};

const fetchCashfreeOrderState = async (cashfree, cashfreeOrderId, order) => {
  const fetched = await cashfree.PGFetchOrder(cashfreeOrderId);
  const gatewayOrder = fetched.data;
  if (
    gatewayOrder?.order_id !== cashfreeOrderId ||
    String(gatewayOrder.order_currency || '').toUpperCase() !== 'INR' ||
    Number(gatewayOrder.order_amount) !== Number(order.total)
  ) {
    throw Object.assign(new Error('The Cashfree order details could not be verified.'), { statusCode: 400 });
  }

  const paymentsResponse = await cashfree.PGOrderFetchPayments(cashfreeOrderId);
  const payments = Array.isArray(paymentsResponse.data) ? paymentsResponse.data : [];
  const successfulPayment = payments.find((payment) =>
    payment?.order_id === cashfreeOrderId &&
    payment.payment_status === 'SUCCESS' &&
    (payment.payment_currency ? String(payment.payment_currency).toUpperCase() === 'INR' : true) &&
    Number(payment.payment_amount ?? payment.order_amount) === Number(order.total)
  );
  const successfulPayments = payments.filter((payment) =>
    payment?.order_id === cashfreeOrderId &&
    payment.payment_status === 'SUCCESS' &&
    (payment.payment_currency ? String(payment.payment_currency).toUpperCase() === 'INR' : true) &&
    Number(payment.payment_amount ?? payment.order_amount) === Number(order.total)
  );
  const successfulPaymentIds = getUniqueSuccessfulPaymentIds(successfulPayments);

  if (gatewayOrder.order_status === 'PAID' && successfulPayment?.cf_payment_id) {
    return {
      status: 'paid',
      paymentId: String(successfulPayment.cf_payment_id),
      successfulPaymentIds,
      gatewayOrder
    };
  }
  if (gatewayOrder.order_status === 'PAID') {
    return { status: 'pending', paymentId: '', gatewayOrder };
  }
  if (['EXPIRED', 'TERMINATED'].includes(gatewayOrder.order_status)) {
    return { status: 'failed', paymentId: '', gatewayOrder };
  }

  const hasPendingPayment = payments.some((payment) =>
    pendingCashfreePaymentStatuses.has(String(payment.payment_status || '').toUpperCase())
  );
  if (hasPendingPayment || gatewayOrder.order_status === 'ACTIVE') {
    const hasTerminalFailure = payments.some((payment) =>
      terminalCashfreePaymentStatuses.has(String(payment.payment_status || '').toUpperCase())
    );
    return { status: hasTerminalFailure && !hasPendingPayment ? 'failed' : 'active', paymentId: '', gatewayOrder };
  }

  const hasTerminalFailure = payments.some((payment) =>
    terminalCashfreePaymentStatuses.has(String(payment.payment_status || '').toUpperCase())
  );
  return { status: hasTerminalFailure ? 'failed' : 'pending', paymentId: '', gatewayOrder };
};

const getCashfreeClient = () => {
  if (!cashfreeEnabled()) {
    throw Object.assign(new Error('Online payments are not configured yet.'), { statusCode: 503 });
  }
  const environment = (process.env.CASHFREE_ENV || 'sandbox').toLowerCase() === 'production'
    ? CFEnvironment.PRODUCTION
    : CFEnvironment.SANDBOX;
  return new Cashfree(environment, process.env.CASHFREE_APP_ID, process.env.CASHFREE_SECRET_KEY);
};

const validateCurrentOrder = async (order) => {
  for (const item of order.items) {
    const product = await getProduct(item.productId);
    if (!product) throw Object.assign(new Error(`${item.name} is no longer available.`), { statusCode: 409 });
    if (Number(product.price) !== Number(item.unitPrice)) {
      throw Object.assign(new Error(`The price for ${item.name} has changed. Return to your bag and try again.`), { statusCode: 409 });
    }
    if (Number(product.stock || 0) < item.quantity) {
      throw Object.assign(new Error(`Only ${Number(product.stock || 0)} ${item.name} item(s) are available.`), { statusCode: 409 });
    }
  }
};

const finalizeOrder = async (orderId, paymentId, method, paymentDetails = {}) => {
  const existingOrder = await Order.findById(orderId).lean();
  if (!existingOrder) throw Object.assign(new Error('Order not found.'), { statusCode: 404 });
  if (!existingOrder.stockDeducted) await deductOrderStockAgain(orderId);
  const session = await mongoose.startSession();
  let finalOrder;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);
      if (!order) throw Object.assign(new Error('Order not found.'), { statusCode: 404 });
      if (order.status === 'paid' || order.status === 'confirmed') {
        finalOrder = order.toObject();
        return;
      }
      if (order.status !== 'pending') {
        throw Object.assign(new Error('This order is no longer awaiting payment.'), { statusCode: 409 });
      }

      if (!order.stockDeducted) throw Object.assign(new Error('Stock reservation expired. Return to your bag and try again.'), { statusCode: 409 });

      const payment = await Payment.findOne({ _id: paymentId, order: order._id }).session(session);
      if (!payment) throw Object.assign(new Error('Payment record not found.'), { statusCode: 404 });
      payment.status = method === 'cod' ? 'pending' : 'paid';
      payment.razorpayPaymentId = paymentDetails.razorpayPaymentId || '';
      payment.razorpaySignature = paymentDetails.razorpaySignature || '';
      payment.cashfreePaymentId = paymentDetails.cashfreePaymentId || payment.cashfreePaymentId || '';
      if (paymentDetails.cashfreeWebhookEventId) {
        payment.cashfreeWebhookEventId = paymentDetails.cashfreeWebhookEventId;
      }
      if (paymentDetails.cashfreeDuplicatePaymentIds?.length > 1) {
        payment.cashfreeDuplicatePaymentIds = [...new Set(paymentDetails.cashfreeDuplicatePaymentIds)];
        payment.cashfreeReconciliationRequired = true;
      }
      if (method !== 'cod') {
        payment.cashfreeActiveOrder = undefined;
      }
      await payment.save({ session });

      order.status = method === 'cod' ? 'confirmed' : 'paid';
      order.paymentStatus = method === 'cod' ? 'pending' : 'paid';
      if (method !== 'cod' && !order.milestones?.paymentVerified) order.milestones.paymentVerified = new Date();
      order.paymentMethod = method;
      if (order.couponCode && !order.couponUsageCounted) {
        const coupon = await Coupon.findOneAndUpdate(
          { code: order.couponCode, isActive: true, expiresAt: { $gte: new Date() }, $or: [{ usageLimit: 0 }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] },
          { $inc: { usedCount: 1 } },
          { new: true, session }
        );
        if (!coupon) throw Object.assign(new Error('This coupon is no longer available. Please return to your bag and reapply an eligible offer.'), { statusCode: 409 });
        order.couponUsageCounted = true;
      }
      await order.save({ session });
      await BagItem.deleteMany({ user: order.user }, { session });
      finalOrder = order.toObject();
    });
  } finally {
    await session.endSession();
  }
  return finalOrder;
};

const sendConfirmation = async (order) => {
  if (order.confirmationEmailSent) return true;
  let user;
  try {
    user = await getUserForOrder(order.user, order);
  } catch (error) {
    console.error(`[Order email] Could not load customer for order ${order._id}:`, error.message);
    return false;
  }
  if (!user) {
    console.error(`[Order email] Could not find customer for order ${order._id}.`);
    await Order.updateOne({ _id: order._id }, { $set: { confirmationEmailSent: false } });
    return false;
  }
  let sent = false;
  try {
    sent = await sendOrderConfirmation(user, order);
  } catch (error) {
    console.error(`[Order email] Failed to send confirmation for order ${order._id}:`, error.message);
  }
  try {
    await Order.updateOne({ _id: order._id }, { $set: { confirmationEmailSent: sent } });
  } catch (error) {
    console.error(`[Order email] Could not save confirmation status for order ${order._id}:`, error.message);
  }
  return sent;
};

exports.createPayment = async (req, res, next) => {
  try {
    const expiry = require('../services/sizeStock').expirePendingReservations;
    await expiry();
    const method = req.body.method;
    if (!['cod', 'razorpay', 'cashfree'].includes(method)) {
      return res.status(400).json({ success: false, error: 'Choose a supported payment method.' });
    }
    if (typeof req.body.orderId !== 'string' || !req.body.orderId) {
      return res.status(400).json({ success: false, error: 'An order ID is required.' });
    }
    const order = await Order.findOne({ _id: req.body.orderId, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
    if (order.status !== 'pending') return res.status(409).json({ success: false, error: 'This order is no longer awaiting payment.' });
    await validateCurrentOrder(order);
    if (order.couponCode) {
      const subtotal = order.items.reduce((sum, item) => sum + Number(item.lineTotal), 0);
      const coupon = await validateCoupon(order.couponCode, order.items, subtotal);
      const base = getPriceSummary(subtotal, '');
      order.discount = coupon.discount;
      order.discountAmount = coupon.discount;
      order.total = Math.max(0, base.subtotal + base.shipping - coupon.discount);
      await order.save();
    }

    if (method === 'cod') {
      if (!codEnabled()) {
        return res.status(400).json({ success: false, error: 'Cash on Delivery is currently unavailable.' });
      }
      const payment = await Payment.create({
        user: req.user._id,
        order: order._id,
        method: 'cod',
        status: 'pending',
        amount: order.total
      });
      const finalized = await finalizeOrder(order._id, payment._id, 'cod');
      const emailSent = await sendConfirmation(finalized);
      return res.status(200).json({
        success: true,
        data: { orderId: String(finalized._id), method: 'cod', emailSent }
      });
    }

    if (method === 'cashfree') {
      let existing = await Payment.findOne({
        order: order._id,
        user: req.user._id,
        method: 'cashfree',
        status: { $in: ['created', 'pending'] }
      }).sort({ createdAt: -1 });
      const cashfree = getCashfreeClient();
      const customerPhone = getValidCashfreePhone(order, req.user);
      if (!customerPhone) {
        return res.status(400).json({
          success: false,
          error: 'A valid 10-digit mobile number is required for Cashfree payments.'
        });
      }

      if (existing?.cashfreeOrderId) {
        try {
          const state = await fetchCashfreeOrderState(cashfree, existing.cashfreeOrderId, order);
          if (state.status === 'paid') {
            await recordCashfreeReconciliation(existing._id, state.successfulPaymentIds);
            if (order.status !== 'paid' && order.status !== 'confirmed') {
              const finalized = await finalizeOrder(order._id, existing._id, 'cashfree', {
                cashfreePaymentId: state.paymentId,
                cashfreeDuplicatePaymentIds: state.successfulPaymentIds
              });
              await sendConfirmation(finalized);
            } else {
              await Payment.updateOne(
                { _id: existing._id },
                {
                  $set: { status: 'paid', cashfreePaymentId: state.paymentId },
                  $unset: { cashfreeActiveOrder: '' }
                }
              );
            }
            return res.status(200).json({
              success: true,
              data: { orderId: String(order._id), status: 'paid', emailSent: false }
            });
          }
          if (state.status !== 'failed' && state.gatewayOrder?.payment_session_id) {
            await Payment.updateOne(
              { _id: existing._id, status: { $in: ['created', 'pending'] } },
              { $set: { status: 'pending', cashfreeCreationStatus: 'created' } }
            );
            await Order.updateOne(
              { _id: order._id, status: 'pending' },
              { $set: { paymentStatus: 'pending' } }
            );
            return res.status(200).json({
              success: true,
              data: {
                orderId: String(order._id),
                cashfreeOrderId: existing.cashfreeOrderId,
                paymentSessionId: state.gatewayOrder.payment_session_id,
                amount: existing.amount,
                currency: 'INR',
                status: 'pending'
              }
            });
          }
          if (state.status === 'failed') {
            await Payment.updateOne(
              { _id: existing._id, status: { $in: ['created', 'pending'] } },
              {
                $set: { status: 'failed', cashfreeCreationStatus: 'failed' },
                $unset: { cashfreeActiveOrder: '' }
              }
            );
            existing = null;
          }
        } catch (error) {
          if (isConfirmedCashfreeOrderNotFound(error) || isAmbiguousCashfreeError(error)) {
            const retried = await retryPersistedCashfreeCreate(cashfree, existing);
            if (retried.action === 'created') {
              await Payment.updateOne(
                { _id: existing._id },
                {
                  $set: {
                    status: 'created',
                    cashfreeOrderId: retried.gatewayOrder.data.order_id,
                    cashfreeCreationStatus: 'created'
                  }
                }
              );
              return res.status(201).json({
                success: true,
                data: {
                  orderId: String(order._id),
                  cashfreeOrderId: retried.gatewayOrder.data.order_id,
                  paymentSessionId: retried.gatewayOrder.data.payment_session_id,
                  amount: retried.gatewayOrder.data.order_amount,
                  currency: retried.gatewayOrder.data.order_currency,
                  paymentRecordId: String(existing._id)
                }
              });
            }
            if (retried.action === 'reuse' && retried.fetched?.data?.payment_session_id) {
              await Payment.updateOne(
                { _id: existing._id },
                { $set: { status: 'pending', cashfreeCreationStatus: 'created' } }
              );
              return res.status(200).json({
                success: true,
                data: {
                  orderId: String(order._id),
                  cashfreeOrderId: existing.cashfreeOrderId,
                  paymentSessionId: retried.fetched.data.payment_session_id,
                  amount: existing.amount,
                  currency: 'INR',
                  status: 'pending'
                }
              });
            }
            return res.status(503).json({
              success: false,
              error: 'Cashfree could not confirm the payment order. Please retry again safely.'
            });
          }
          throw error;
        }
      }

      let attempt = existing;
      let gatewayPayload;
      let cashfreeOrderId;
      let idempotencyKey;

      if (attempt?.cashfreeOrderId &&
          ['ambiguous', 'created'].includes(attempt.cashfreeCreationStatus) &&
          attempt.cashfreeCreatePayload &&
          attempt.cashfreeIdempotencyKey) {
        gatewayPayload = attempt.cashfreeCreatePayload;
        cashfreeOrderId = attempt.cashfreeOrderId;
        idempotencyKey = attempt.cashfreeIdempotencyKey;
      } else if (!attempt) {
        cashfreeOrderId = `kyraa_${String(order._id).slice(-12)}_${crypto.randomBytes(8).toString('hex')}`;
        idempotencyKey = createCashfreeIdempotencyKey();
        gatewayPayload = {
          order_id: cashfreeOrderId,
          order_amount: Number(order.total),
          order_currency: 'INR',
          customer_details: {
            customer_id: String(req.user._id),
            customer_name: String(order.addressSnapshot?.fullName || req.user.fullName || 'Kyraa Customer'),
            customer_email: req.user.email,
            customer_phone: customerPhone
          },
          order_meta: {
            return_url: `${(process.env.FRONTEND_URL || 'https://kyraastyle.com').split(',')[0].replace(/\/$/, '')}/payment/cashfree/return/${String(order._id)}?cashfree_order_id={order_id}`
          },
          order_note: `Kyraa order ${String(order._id)}`
        };

        try {
          attempt = await Payment.create({
            user: req.user._id,
            order: order._id,
            method: 'cashfree',
            status: 'created',
            amount: order.total,
            cashfreeOrderId,
            cashfreeIdempotencyKey: idempotencyKey,
            cashfreeCreatePayload: gatewayPayload,
            cashfreeCreationStatus: 'created',
            cashfreeActiveOrder: String(order._id)
          });
        } catch (error) {
          if (error?.code === 11000) {
            attempt = await Payment.findOne({
              order: order._id,
              user: req.user._id,
              method: 'cashfree',
              status: { $in: ['created', 'pending'] }
            }).sort({ createdAt: -1 });
            if (attempt?.cashfreeOrderId && attempt.cashfreeCreatePayload && attempt.cashfreeIdempotencyKey) {
              gatewayPayload = attempt.cashfreeCreatePayload;
              cashfreeOrderId = attempt.cashfreeOrderId;
              idempotencyKey = attempt.cashfreeIdempotencyKey;
            } else {
              return res.status(409).json({ success: false, error: 'A Cashfree payment attempt is already being created.' });
            }
          } else {
            throw error;
          }
        }
      }

      if (!gatewayPayload || !cashfreeOrderId || !idempotencyKey) {
        return res.status(409).json({ success: false, error: 'A Cashfree payment attempt is already in progress.' });
      }

      try {
        const gatewayOrder = await cashfree.PGCreateOrder(
          gatewayPayload,
          cashfreeOrderId,
          idempotencyKey
        );
        await Payment.updateOne(
          { _id: attempt._id },
          {
            $set: {
              status: 'created',
              cashfreeOrderId: gatewayOrder.data.order_id,
              cashfreeCreationStatus: 'created',
              cashfreeActiveOrder: String(order._id)
            }
          }
        );
        return res.status(201).json({
          success: true,
          data: {
            orderId: String(order._id),
            cashfreeOrderId: gatewayOrder.data.order_id,
            paymentSessionId: gatewayOrder.data.payment_session_id,
            amount: gatewayOrder.data.order_amount,
            currency: gatewayOrder.data.order_currency,
            paymentRecordId: String(attempt._id)
          }
        });
      } catch (error) {
        if (isAmbiguousCashfreeError(error)) {
          await Payment.updateOne(
            { _id: attempt._id },
            {
              $set: {
                status: 'pending',
                cashfreeCreationStatus: 'ambiguous',
                cashfreeActiveOrder: String(order._id)
              }
            }
          );
          return res.status(503).json({
            success: false,
            error: 'Cashfree could not confirm the payment order. Please retry to reconcile it safely.'
          });
        }
        await Payment.updateOne(
          { _id: attempt._id },
          {
            $set: {
              status: 'failed',
              cashfreeCreationStatus: 'failed'
            },
            $unset: { cashfreeActiveOrder: '' }
          }
        );
        throw error;
      }
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ success: false, error: 'Online payments are not configured yet.' });
    }

    const existing = await Payment.findOne({
      order: order._id,
      user: req.user._id,
      method: 'razorpay',
      status: 'created'
    });
    if (existing?.razorpayOrderId) {
      return res.status(200).json({
        success: true,
        data: {
          orderId: String(order._id),
          razorpayOrderId: existing.razorpayOrderId,
          amount: existing.amount * 100,
          currency: 'INR',
          keyId: process.env.RAZORPAY_KEY_ID
        }
      });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    const gatewayOrder = await razorpay.orders.create({
      amount: Math.round(order.total * 100),
      currency: 'INR',
      receipt: String(order._id),
      notes: { kyraaOrderId: String(order._id) }
    });
    const payment = await Payment.create({
      user: req.user._id,
      order: order._id,
      method: 'razorpay',
      status: 'created',
      amount: order.total,
      razorpayOrderId: gatewayOrder.id
    });
    res.status(201).json({
      success: true,
      data: {
        orderId: String(order._id),
        razorpayOrderId: gatewayOrder.id,
        amount: gatewayOrder.amount,
        currency: gatewayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        paymentRecordId: String(payment._id)
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    await require('../services/sizeStock').expirePendingReservations();
    if (typeof req.body.cashfreeOrderId === 'string' && req.body.cashfreeOrderId) {
      const { orderId, cashfreeOrderId } = req.body;
      if (typeof orderId !== 'string' || !orderId) {
        return res.status(400).json({ success: false, error: 'The payment response is invalid.' });
      }
      const order = await Order.findOne({ _id: orderId, user: req.user._id });
      if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
      const payment = await Payment.findOne({
        order: orderId,
        user: req.user._id,
        method: 'cashfree',
        cashfreeOrderId
      });
      if (!payment) return res.status(404).json({ success: false, error: 'Payment attempt not found.' });

      const cashfree = getCashfreeClient();
      const state = await fetchCashfreeOrderState(cashfree, cashfreeOrderId, order);
      if (state.status === 'paid') {
        if (order.status === 'paid' || order.status === 'confirmed') {
          if (payment.cashfreePaymentId !== state.paymentId) {
            await Payment.updateOne(
              { _id: payment._id },
              {
                $set: { status: 'paid', cashfreePaymentId: state.paymentId },
                $unset: { cashfreeActiveOrder: '' }
              }
            );
          }
          await recordCashfreeReconciliation(payment._id, state.successfulPaymentIds);
          return res.status(200).json({
            success: true,
            data: { orderId, status: 'paid', emailSent: false }
          });
        }
        if (!['created', 'pending', 'failed'].includes(payment.status)) {
          return res.status(409).json({ success: false, error: 'This payment attempt cannot be finalized.' });
        }
        const finalized = await finalizeOrder(orderId, payment._id, 'cashfree', {
          cashfreePaymentId: state.paymentId,
          cashfreeDuplicatePaymentIds: state.successfulPaymentIds
        });
        const emailSent = await sendConfirmation(finalized);
        return res.status(200).json({
          success: true,
          data: { orderId, status: 'paid', emailSent }
        });
      }
      if (state.status === 'active' || state.status === 'pending') {
        await Payment.updateOne(
          { _id: payment._id, status: { $in: ['created', 'pending'] } },
          { $set: { status: 'pending' } }
        );
        await Order.updateOne({ _id: orderId, status: 'pending' }, { $set: { paymentStatus: 'pending' } });
        return res.status(200).json({
          success: true,
          data: { orderId, status: 'pending' }
        });
      }
      await Payment.updateOne({ _id: payment._id, status: { $in: ['created', 'pending'] } }, { $set: { status: 'failed' } });
      await Order.updateOne(
        { _id: orderId, status: 'pending', paymentStatus: { $ne: 'paid' } },
        { $set: { paymentStatus: 'failed' } }
      );
      await restoreOrderStock(orderId);
      return res.status(200).json({
        success: true,
        data: { orderId, status: 'failed' }
      });
    }

    const { orderId, razorpay_order_id: razorpayOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
    if (![orderId, razorpayOrderId, paymentId, signature].every((value) => typeof value === 'string' && value.length > 0 && value.length <= 200)) {
      return res.status(400).json({ success: false, error: 'The payment response is invalid.' });
    }
    if (!/^[a-f\d]{64}$/i.test(signature)) {
      return res.status(400).json({ success: false, error: 'The payment signature is invalid.' });
    }

    const payment = await Payment.findOne({
      order: orderId,
      user: req.user._id,
      method: 'razorpay',
      razorpayOrderId
    });
    if (!payment) return res.status(404).json({ success: false, error: 'Payment attempt not found.' });
    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ success: false, error: 'Online payments are not configured yet.' });
    }

    if (!verifyRazorpaySignature(razorpayOrderId, paymentId, signature, process.env.RAZORPAY_KEY_SECRET)) {
      return res.status(400).json({ success: false, error: 'We could not verify the payment. Please retry.' });
    }

    const order = await Order.findOne({ _id: orderId, user: req.user._id }).lean();
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
    if (order.status === 'paid') {
      return res.status(200).json({ success: true, data: { orderId, status: 'paid', emailSent: false } });
    }
    if (payment.status !== 'created') {
      return res.status(409).json({ success: false, error: 'This payment attempt is no longer active.' });
    }

    const finalized = await finalizeOrder(orderId, payment._id, 'razorpay', {
      razorpayPaymentId: paymentId,
      razorpaySignature: signature
    });
    const emailSent = await sendConfirmation(finalized);
    res.status(200).json({ success: true, data: { orderId, status: 'paid', emailSent } });
  } catch (error) {
    next(error);
  }
};

exports.failPayment = async (req, res, next) => {
  try {
    await require('../services/sizeStock').expirePendingReservations();
    if (typeof req.body.cashfreeOrderId === 'string' && req.body.cashfreeOrderId) {
      const { orderId, cashfreeOrderId } = req.body;
      if (typeof orderId !== 'string') {
        return res.status(400).json({ success: false, error: 'The payment attempt details are invalid.' });
      }
      const payment = await Payment.findOne({
        order: orderId,
        user: req.user._id,
        cashfreeOrderId,
        method: 'cashfree'
      });
      if (!payment) return res.status(404).json({ success: false, error: 'Payment attempt not found.' });
      const order = await Order.findOne({ _id: orderId, user: req.user._id });
      if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
      const state = await fetchCashfreeOrderState(getCashfreeClient(), cashfreeOrderId, order);
      if (state.status === 'failed' && order.status === 'pending' && order.paymentStatus !== 'paid') {
        await Payment.updateOne({ _id: payment._id, status: { $in: ['created', 'pending'] } }, { $set: { status: 'failed' } });
        await Order.updateOne({ _id: order._id, status: 'pending' }, { $set: { paymentStatus: 'failed' } });
        await restoreOrderStock(order._id);
      }
      return res.status(200).json({
        success: true,
        data: { orderId, status: state.status === 'paid' ? 'paid' : state.status === 'failed' ? 'failed' : 'pending' }
      });
    }

    const { orderId, razorpayOrderId } = req.body;
    if (typeof orderId !== 'string' || typeof razorpayOrderId !== 'string') {
      return res.status(400).json({ success: false, error: 'The payment attempt details are invalid.' });
    }
    const payment = await Payment.findOneAndUpdate(
      { order: orderId, user: req.user._id, razorpayOrderId, status: 'created' },
      { $set: { status: 'failed' } },
      { new: true }
    );
    if (!payment) return res.status(404).json({ success: false, error: 'Payment attempt not found.' });
    await Order.updateOne(
      { _id: orderId, user: req.user._id, status: 'pending' },
      { $set: { paymentStatus: 'failed' } }
    );
    await restoreOrderStock(orderId);
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

exports.cashfreeWebhook = async (req, res, next) => {
  try {
    await require('../services/sizeStock').expirePendingReservations();
    if (!cashfreeEnabled()) {
      return res.status(503).json({ success: false, error: 'Cashfree is not configured.' });
    }
    const signature = req.get('x-webhook-signature');
    const timestamp = req.get('x-webhook-timestamp');
    if (!signature || !timestamp || !req.rawBody) {
      return res.status(400).json({ success: false, error: 'Invalid webhook request.' });
    }

    const cashfree = getCashfreeClient();
    let event;
    try {
      event = cashfree.PGVerifyWebhookSignature(signature, req.rawBody.toString('utf8'), timestamp);
    } catch (error) {
      return res.status(400).json({ success: false, error: 'Webhook signature verification failed.' });
    }

    const payload = event.object || {};
    const eventData = payload.data || {};
    const gatewayOrderId = eventData.order?.order_id || eventData.order?.orderId;
    if (typeof gatewayOrderId !== 'string' || !gatewayOrderId) {
      return res.status(400).json({ success: false, error: 'Webhook order details are invalid.' });
    }
    const relevantEvents = new Set([
      'PAYMENT_SUCCESS_WEBHOOK',
      'PAYMENT_FAILED_WEBHOOK',
      'PAYMENT_USER_DROPPED'
    ]);
    if (payload.type && !relevantEvents.has(payload.type)) {
      return res.status(200).json({ success: true });
    }

    const payment = await Payment.findOne({ method: 'cashfree', cashfreeOrderId: gatewayOrderId });
    if (!payment) return res.status(404).json({ success: false, error: 'Payment attempt not found.' });
    const eventId = payload.event_id ? String(payload.event_id) : '';
    if (eventId && payment.cashfreeWebhookEventId === eventId) {
      return res.status(200).json({ success: true });
    }
    const order = await Order.findOne({ _id: payment.order, user: payment.user });
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });

    const state = await fetchCashfreeOrderState(cashfree, gatewayOrderId, order);
    if (state.status === 'paid') {
      if (order.status !== 'paid' && order.status !== 'confirmed') {
        if (['created', 'pending', 'failed'].includes(payment.status)) {
          await finalizeOrder(order._id, payment._id, 'cashfree', {
            cashfreePaymentId: state.paymentId,
            cashfreeWebhookEventId: eventId,
            cashfreeDuplicatePaymentIds: state.successfulPaymentIds
          });
          const finalized = await Order.findById(order._id);
          await sendConfirmation(finalized);
        }
      } else {
        await Payment.updateOne(
          { _id: payment._id },
          {
            $set: { status: 'paid', cashfreePaymentId: state.paymentId, cashfreeWebhookEventId: eventId },
            $unset: { cashfreeActiveOrder: '' }
          }
        );
      }
      await recordCashfreeReconciliation(payment._id, state.successfulPaymentIds);
      return res.status(200).json({ success: true });
    }

    if (order.status === 'paid' || order.status === 'confirmed') {
      return res.status(200).json({ success: true });
    }

    if (state.status === 'active' || state.status === 'pending') {
      await Payment.updateOne(
        { _id: payment._id, status: { $in: ['created', 'pending'] } },
        { $set: { status: 'pending', cashfreeWebhookEventId: eventId } }
      );
      await Order.updateOne({ _id: order._id, status: 'pending' }, { $set: { paymentStatus: 'pending' } });
      return res.status(200).json({ success: true });
    }
    if (state.status !== 'failed') {
      return res.status(200).json({ success: true });
    }

    await Payment.updateOne(
      { _id: payment._id, status: { $in: ['created', 'pending'] } },
      { $set: { status: 'failed' } }
    );
    await Order.updateOne({ _id: order._id, status: 'pending' }, { $set: { paymentStatus: 'failed' } });
    await restoreOrderStock(order._id);
    return res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

exports.paymentOptions = (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      codEnabled: codEnabled(),
      razorpayEnabled: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      cashfreeEnabled: cashfreeEnabled(),
      cashfreeMode: (process.env.CASHFREE_ENV || 'sandbox').toLowerCase() === 'production' ? 'production' : 'sandbox'
    }
  });
};

exports.__testPaymentHelpers = {
  createCashfreeIdempotencyKey,
  isAmbiguousCashfreeError,
  isConfirmedCashfreeOrderNotFound,
  retryPersistedCashfreeCreate,
  recordCashfreeReconciliation,
  getValidCashfreePhone,
  getUniqueSuccessfulPaymentIds,
  getCrossAttemptSuccessfulPaymentIds,
  codEnabled
};
