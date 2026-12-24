const Order = require('../models/Order');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { restoreOrderStock, deductOrderStockAgain, expirePendingReservations } = require('../services/sizeStock');
const { ORDER_STATUSES, normalizeStatus, statusFilterFor, canTransitionOrderStatus } = require('../services/orderStatus');
const { sendOrderStatusUpdate } = require('../services/orderEmail');

const milestoneByStatus = { pending: 'placed', paid: 'paymentVerified', confirmed: 'placed', packed: 'packed', shipped: 'shipped', out_for_delivery: 'outForDelivery', delivered: 'delivered' };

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

exports.updateAdminOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
    const patch = req.body || {};
    const update = {};
    if (patch.status !== undefined) {
      const status = normalizeStatus(patch.status);
      if (!ORDER_STATUSES.has(status)) return res.status(400).json({ success: false, error: 'Unsupported order status.' });
      if (!canTransitionOrderStatus(order.status, status)) return res.status(409).json({ success: false, error: `Order cannot move from ${order.status} to ${status}.` });
      if (status === 'cancelled' && !['pending','confirmed','packed','processing','paid','out_for_delivery','out for delivery'].includes(order.status)) return res.status(409).json({ success: false, error: 'This order cannot be cancelled in its current status.' });
      update.status = status;
      const milestone = milestoneByStatus[status];
      if (milestone && patch.milestones?.[milestone] === undefined) update[`milestones.${milestone}`] = new Date();
      if (status === 'cancelled') {
        update.cancelledAt = new Date(); update.cancelledBy = 'admin';
        update.cancelReason = patch.cancelReason !== undefined ? String(patch.cancelReason).trim().slice(0, 500) : 'Cancelled by admin';
        if (order.stockDeducted && !order.stockRestoredAt) {
          await restoreOrderStock(order._id);
          update.stockRestoredAt = new Date();
          update.stockDeducted = false;
        }
      }
      if (status === 'pending' && order.status === 'cancelled') {
        try { await deductOrderStockAgain(order._id, { allowCancelled: true }); }
        catch (error) { return res.status(409).json({ success: false, error: error.message }); }
        update.cancelledAt = null;
        update.cancelledBy = '';
        update.cancelReason = '';
        update.stockRestoredAt = null;
        update.stockDeducted = true;
      }
    }
    if (patch.expectedDelivery !== undefined) update.expectedDelivery = patch.expectedDelivery ? new Date(patch.expectedDelivery) : null;
    if (patch.trackingId !== undefined) update.trackingId = String(patch.trackingId).trim().slice(0, 100);
    if (patch.milestones && typeof patch.milestones === 'object') {
      for (const key of ['placed','paymentVerified','packed','shipped','outForDelivery','delivered']) {
        if (patch.milestones[key] !== undefined) update[`milestones.${key}`] = patch.milestones[key] ? new Date(patch.milestones[key]) : null;
      }
    }
    const updated = await Order.findByIdAndUpdate(order._id, { $set: update }, { new: true, runValidators: true }).populate('user', 'fullName email mobile').lean();
    if (updated && update.status && update.status !== order.status) {
      await sendOrderStatusUpdate(updated.user, updated);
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
