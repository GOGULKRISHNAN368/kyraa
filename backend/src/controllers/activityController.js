const AuditLog = require('../models/AuditLog');
const StockMovement = require('../models/StockMovement');

exports.listAdminActivity = async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, max-age=0');
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
    const [activity, stock] = await Promise.all([
      AuditLog.find({}).sort({ createdAt: -1 }).limit(limit).lean(),
      StockMovement.find({}).sort({ createdAt: -1 }).limit(limit).lean()
    ]);
    const data = [
      ...activity.map((item) => ({ ...item, type: 'admin', timestamp: item.createdAt })),
      ...stock.map((item) => ({ ...item, type: 'stock', timestamp: item.createdAt }))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, limit);
    return res.json({ success: true, count: data.length, data });
  } catch (error) { return next(error); }
};
