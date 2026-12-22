const Order = require('../models/Order');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');

const ORDER_STATUSES = new Set(['pending','paid','confirmed','processing','shipped','delivered','cancelled','failed']);

exports.listAdminOrders = async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, max-age=0');
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(limit).populate('user', 'fullName email').lean();
    return res.json({ success: true, count: orders.length, data: orders });
  } catch (error) { return next(error); }
};

exports.updateAdminOrderStatus = async (req, res, next) => {
  try {
    const status = String(req.body.status || '').toLowerCase();
    if (!ORDER_STATUSES.has(status)) return res.status(400).json({ success: false, error: 'Unsupported order status.' });
    const order = await Order.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true, runValidators: true }).lean();
    if (!order) return res.status(404).json({ success: false, error: 'Order not found.' });
    return res.json({ success: true, data: order });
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
    const [categories, activeCategories, products, activeProducts, users, orders, paidTotals] = await Promise.all([
      Category.countDocuments({}), Category.countDocuments({ isActive: true }), Product.countDocuments({}), Product.countDocuments({ status: 'active' }),
      User.countDocuments({}), Order.countDocuments({}), Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }])
    ]);
    return res.json({ success: true, data: { categories, activeCategories, products, activeProducts, users, orders, paidOrderTotal: paidTotals[0]?.total || 0 } });
  } catch (error) { return next(error); }
};
