const Order = require('../models/Order');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { restoreOrderStock, expirePendingReservations } = require('../services/sizeStock');
const { ORDER_STATUSES, normalizeStatus, statusFilterFor } = require('../services/orderStatus');
const { sendOrderStatusUpdate } = require('../services/orderEmail');
const { deliver: deliverOrderConfirmation } = require('../services/orderEmailDelivery');
const { signAdminToken, verifyAdminPassword } = require('../middleware/requireAdmin');

const milestoneByStatus = { pending: 'placed', confirmed: 'paymentVerified', packed: 'packed', shipped: 'shipped', out_for_delivery: 'outForDelivery', delivered: 'delivered' };
const indiaDateToday = () => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = (type) => parts.find((entry) => entry.type === type)?.value || '';
  return new Date(`${part('year')}-${part('month')}-${part('day')}T00:00:00+05:30`);
};
const parseIndiaDate = (value) => {
  if (value === null || value === '') return null;
  if (value instanceof Date) return value;
  const text = String(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00:00+05:30`) : new Date(text);
};

exports.adminLogin = (req, res, next) => {
  try {
    if (!verifyAdminPassword(req.body?.password)) {
      return res.status(401).json({ success: false, error: 'Incorrect admin password.' });
    }
    return res.json({ success: true, data: { token: signAdminToken(), expiresIn: '12h' } });
  } catch (error) { return next(error); }
};

exports.listAdminOrders = async (req, res, next) => {
  try {
    await expirePendingReservations();
    res.set('Cache-Control', 'no-store, max-age=0');
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const filter = {};
    if (req.query.status) {
      const status = normalizeStatus(req.query.status);
      filter.status = statusFilterFor(status);
    }
    else filter.status = { $nin: ['delivered', 'cancelled'] };
    if (req.query.paymentMethod) filter.paymentMethod = String(req.query.paymentMethod).toLowerCase();
    const q = String(req.query.q || '').trim().slice(0, 120);
    if (q) {
      const userIds = await User.find({ $or: [{ email: { $regex: q, $options: 'i' } }, { mobile: { $regex: q, $options: 'i' } }] }).distinct('_id');
      const orderIds = /^[a-f\d]{1,24}$/i.test(q)
        ? await Order.find({ $expr: { $regexMatch: { input: { $toString: '$_id' }, regex: `${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, options: 'i' } } }).distinct('_id')
        : [];
      filter.$or = [{ _id: { $in: orderIds } }, { user: { $in: userIds } }];
    }
    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('user', 'fullName email mobile').lean(),
      Order.countDocuments(filter)
    ]);
    return res.json({ success: true, count: orders.length, total, page, pages: Math.ceil(total / limit), data: orders });
  } catch (error) { return next(error); }
};

exports.getAdminOrder = async (req, res, next) => {
  try {
    await expirePendingReservations();
    const order = await Order.findById(req.params.id).populate('user', 'fullName email mobile').lean();
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
    return res.json({ success: true, data: order });
  } catch (error) { return next(error); }
};

exports.resendOrderConfirmationEmail = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).select('_id emailStatus emailError emailAttempts emailSentAt').lean();
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
    const result = await deliverOrderConfirmation(order._id, { manual: true });
    const updated = await Order.findById(order._id).select('_id emailStatus emailError emailAttempts emailSentAt').lean();
    return res.status(result.sent ? 200 : 502).json({
      success: result.sent,
      data: updated || result,
      error: result.sent ? undefined : result.emailError || 'Email could not be sent.'
    });
  } catch (error) { return next(error); }
};

exports.updateAdminOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
    if (normalizeStatus(order.status) === 'cancelled') return res.status(409).json({ success: false, error: 'Cancelled orders cannot be edited.' });
    const patch = req.body || {};
    const update = {};
    const statusChanged = patch.status !== undefined && normalizeStatus(patch.status) !== normalizeStatus(order.status);
    if (patch.status !== undefined) {
      const status = normalizeStatus(patch.status);
      if (!ORDER_STATUSES.has(status)) return res.status(400).json({ success: false, error: 'Unsupported order status.' });
      update.status = status;
      const milestone = milestoneByStatus[status];
      if (milestone && patch.milestones?.[milestone] === undefined && (statusChanged || !order.milestones?.[milestone])) update[`milestones.${milestone}`] = indiaDateToday();
      if (status === 'cancelled') {
        update.cancelledAt = new Date(); update.cancelledBy = 'admin';
        update.cancelReason = patch.cancelReason !== undefined ? String(patch.cancelReason).trim().slice(0, 500) : 'Cancelled by admin';
        if (order.stockDeducted) {
          await restoreOrderStock(order._id, 'order-cancelled');
          update.stockRestoredAt = new Date();
          update.stockDeducted = false;
        }
      }
    }
    if (patch.expectedDelivery !== undefined) update.expectedDelivery = parseIndiaDate(patch.expectedDelivery);
    if (patch.trackingId !== undefined) update.trackingId = String(patch.trackingId).trim().slice(0, 100);
    if (patch.milestones && typeof patch.milestones === 'object') {
      for (const key of ['placed','paymentVerified','packed','shipped','outForDelivery','delivered']) {
        if (patch.milestones[key] !== undefined) update[`milestones.${key}`] = parseIndiaDate(patch.milestones[key]);
      }
    }
    update.updatedAt = new Date();
    const updateDocument = { $set: update };
    if (statusChanged) updateDocument.$push = { statusHistory: { status: normalizeStatus(patch.status), time: new Date(), admin: String(req.user?.email || req.user?.fullName || 'admin').slice(0, 160) } };
    const updated = await Order.findByIdAndUpdate(order._id, updateDocument, { new: true, runValidators: true }).populate('user', 'fullName email mobile').lean();
    if (updated && statusChanged) {
      await sendOrderStatusUpdate(updated.user, updated).catch((error) => console.error(`[Order email] Status email failed for ${updated._id}: ${error.message}`));
    }
    return res.json({ success: true, data: updated });
  } catch (error) { return next(error); }
};

exports.listAdminUsers = async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, max-age=0');
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
    const users = await User.find({}).select('fullName email mobile provider emailVerified createdAt').sort({ createdAt: -1 }).limit(limit).lean();
    return res.json({ success: true, count: users.length, data: users });
  } catch (error) { return next(error); }
};

exports.getAdminStats = async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, max-age=0');
    const [categories, activeCategories, products, activeProducts, users, orders, pendingOrders, paidTotals] = await Promise.all([
      Category.countDocuments({}), Category.countDocuments({ isActive: true }), Product.countDocuments({}), Product.countDocuments({ status: 'active' }),
      User.countDocuments({}), Order.countDocuments({}), Order.countDocuments({ status: 'pending' }), Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }])
    ]);
    return res.json({ success: true, data: { categories, activeCategories, products, activeProducts, users, orders, pendingOrders, paidOrderTotal: paidTotals[0]?.total || 0 } });
  } catch (error) { return next(error); }
};
