const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const BagItem = require('../models/BagItem');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Product = require('../models/Product');
const { getProduct } = require('../services/commerce');
const { sendOrderConfirmation } = require('../services/orderEmail');
const { verifyRazorpaySignature } = require('../services/razorpaySignature');
const { getUserForOrder } = require('./orderController');

const codEnabled = () => (process.env.ENABLE_COD || 'true').toLowerCase() !== 'false';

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

const finalizeOrder = async (orderId, paymentId, method, razorpayDetails = {}) => {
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

      for (const item of order.items) {
        const stockUpdate = await Product.updateOne(
          { productId: item.productId, status: 'active', stock: { $gte: item.quantity }, price: item.unitPrice },
          { $inc: { stock: -item.quantity } },
          { session }
        );
        if (stockUpdate.matchedCount !== 1) {
          throw Object.assign(new Error(`Stock or price changed for ${item.name}. Please retry checkout.`), { statusCode: 409 });
        }
      }

      const payment = await Payment.findOne({ _id: paymentId, order: order._id }).session(session);
      if (!payment) throw Object.assign(new Error('Payment record not found.'), { statusCode: 404 });
      payment.status = method === 'cod' ? 'pending' : 'paid';
      payment.razorpayPaymentId = razorpayDetails.paymentId || '';
      payment.razorpaySignature = razorpayDetails.signature || '';
      await payment.save({ session });

      order.status = method === 'cod' ? 'confirmed' : 'paid';
      order.paymentStatus = method === 'cod' ? 'pending' : 'paid';
      order.paymentMethod = method;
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
    const method = req.body.method;
    if (!['cod', 'razorpay'].includes(method)) {
      return res.status(400).json({ success: false, error: 'Choose a supported payment method.' });
    }
    if (typeof req.body.orderId !== 'string' || !req.body.orderId) {
      return res.status(400).json({ success: false, error: 'An order ID is required.' });
    }
    const order = await Order.findOne({ _id: req.body.orderId, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
    if (order.status !== 'pending') return res.status(409).json({ success: false, error: 'This order is no longer awaiting payment.' });
    await validateCurrentOrder(order);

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
      return res.status(200).json({ success: true, data: { orderId, emailSent: false } });
    }
    if (payment.status !== 'created') {
      return res.status(409).json({ success: false, error: 'This payment attempt is no longer active.' });
    }

    const finalized = await finalizeOrder(orderId, payment._id, 'razorpay', { paymentId, signature });
    const emailSent = await sendConfirmation(finalized);
    res.status(200).json({ success: true, data: { orderId, emailSent } });
  } catch (error) {
    next(error);
  }
};

exports.failPayment = async (req, res, next) => {
  try {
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
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

exports.paymentOptions = (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      codEnabled: codEnabled(),
      razorpayEnabled: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
    }
  });
};
