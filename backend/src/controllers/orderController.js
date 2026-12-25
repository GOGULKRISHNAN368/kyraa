const Address = require('../models/Address');
const BagItem = require('../models/BagItem');
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { getProduct, getPriceSummary, getOrderSnapshot } = require('../services/commerce');
const { validateCoupon } = require('../services/couponService');
const { sendOrderStatusUpdate } = require('../services/orderEmail');
const { deriveSizeStock, reserveOrderStock, restoreOrderStock, deductOrderStockAgain, expirePendingReservations } = require('../services/sizeStock');

const normalizeIndianMobile = (value) => {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  return digits;
};
const validIndianMobile = (value) => /^[6-9]\d{9}$/.test(value);

exports.createOrder = async (req, res, next) => {
  let rollbackStock = null;
  try {
    if (req.body?.paymentMethod !== undefined && !['cod', 'cashfree'].includes(String(req.body.paymentMethod).toLowerCase())) {
      return res.status(400).json({ success: false, error: 'Choose Cashfree or Cash on Delivery.' });
    }
    const address = await Address.findOne({ _id: req.body.addressId, user: req.user._id }).lean();
    if (!address) return res.status(400).json({ success: false, error: 'Choose a saved delivery address before continuing.' });
    const addressMobile = normalizeIndianMobile(address.mobile);
    if (!validIndianMobile(addressMobile)) {
      return res.status(400).json({ success: false, error: 'Add a valid 10-digit Indian mobile number to the delivery address before continuing.' });
    }

    const bagItems = await BagItem.find({ user: req.user._id }).lean();
    if (!bagItems.length) return res.status(400).json({ success: false, error: 'Your bag is empty.' });

    const items = [];
    for (const bagItem of bagItems) {
      const product = await getProduct(bagItem.productId);
      if (!product) {
        return res.status(409).json({ success: false, error: 'A product in your bag is no longer available.' });
      }
      if (!product.sizes.includes(bagItem.size)) {
        return res.status(409).json({ success: false, error: `The selected size for ${product.name} is no longer available.` });
      }
      const color = (product.colours || []).find((entry) => entry.name === bagItem.color);
      if (!color) {
        return res.status(409).json({ success: false, error: `The selected colour for ${product.name} is no longer available.` });
      }
      const sizeStock = deriveSizeStock(product).find((entry) => entry.size === bagItem.size);
      if (!sizeStock || Number(sizeStock.stock) < bagItem.quantity) {
        return res.status(409).json({ success: false, error: `Only ${Number(sizeStock?.stock || 0)} left in size ${bagItem.size} for ${product.name}.` });
      }
      const unitPrice = Number(product.price);
      items.push({
        productId: product.productId,
        name: product.name,
        image: (product.images || []).map((image) => typeof image === 'string' ? image : image.url).find(Boolean) || product.thumbnail || '',
        size: bagItem.size,
        color: color.name,
        quantity: bagItem.quantity,
        unitPrice,
        shippingAmount: Number(product.shippingAmount ?? 0),
        lineTotal: unitPrice * bagItem.quantity
      });
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const basePrice = getPriceSummary(subtotal, '', items);
    const couponResult = req.body.couponCode ? await validateCoupon(req.body.couponCode, items, subtotal) : { couponCode: '', discount: 0 };
    const priceSummary = { ...basePrice, discount: couponResult.discount, couponCode: couponResult.couponCode, total: Math.max(0, basePrice.subtotal + basePrice.shipping - couponResult.discount) };
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 7);
    rollbackStock = await reserveOrderStock(items);
    const order = await Order.create({
      user: req.user._id,
      address: address._id,
      addressSnapshot: getOrderSnapshot({ ...address, mobile: addressMobile }),
      items,
      ...priceSummary,
      estimatedDelivery,
      expectedDelivery: estimatedDelivery,
      milestones: { placed: new Date() },
      discountAmount: couponResult.discount,
      status: 'pending',
      paymentStatus: 'pending',
      paymentMethod: req.body.paymentMethod === 'cod' ? 'cod' : 'cashfree',
      stockDeducted: true
    });
    rollbackStock = null;

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    if (rollbackStock) await rollbackStock().catch(() => {});
    if (error.code === 'INVALID_COUPON') return res.status(400).json({ success: false, error: error.message });
    next(error);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    await expirePendingReservations();
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).lean();
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
    res.status(200).json({ success: true, data: { ...order, customerEmail: String(req.user?.email || '') } });
  } catch (error) {
    next(error);
  }
};

exports.listOrders = async (req, res, next) => {
  try {
    await expirePendingReservations();
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).lean();
    res.status(200).json({ success: true, data: orders });
  } catch (error) { next(error); }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const before = await Order.findOne({ _id: req.params.id, user: req.user._id, status: { $in: ['pending', 'confirmed', 'packed'] }, cancelledAt: null }).select('status').lean();
    if (!before) return res.status(409).json({ success: false, error: 'This order can no longer be cancelled.' });
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, status: { $in: ['pending', 'confirmed', 'packed'] }, cancelledAt: null },
      { $set: { status: 'cancelled', cancelledAt: new Date(), cancelledBy: 'customer', cancelReason: String(req.body?.reason || 'Cancelled by customer').trim().slice(0, 500) }, $push: { statusHistory: { status: 'cancelled', time: new Date(), admin: 'customer' } } },
      { new: true }
    );
    if (!order) return res.status(409).json({ success: false, error: 'This order can no longer be cancelled.' });
    if (order.stockDeducted) { await restoreOrderStock(order._id); order.stockRestoredAt = new Date(); order.stockDeducted = false; await order.save(); }
    await sendOrderStatusUpdate(req.user, order).catch((error) => console.error(`[Order email] Cancellation email failed for ${order._id}: ${error.message}`));
    return res.json({ success: true, data: order });
  } catch (error) { return next(error); }
};

exports.getUserForOrder = async (userId, order) => {
  const user = await User.findById(userId).select('fullName email mobile').lean();
  if (!user) return null;
  return { ...user, mobile: user.mobile || order?.addressSnapshot?.mobile || '' };
};
