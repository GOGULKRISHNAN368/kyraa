const AuditLog = require('../models/AuditLog');

const trackedRoots = new Set(['products', 'categories', 'banners', 'homepage-settings', 'upload', 'coupons', 'diaries', 'admin']);

module.exports = function auditAdminAction(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  const path = req.path.replace(/^\/+|\/+$/g, '');
  if (path === 'admin/login') return next();
  const root = path.split('/')[0];
  if (!trackedRoots.has(root) || root === 'admin' && !path.startsWith('admin/')) return next();

  const sendJson = res.json.bind(res);
  let logged = false;
  res.json = (payload) => {
    if (logged || res.statusCode < 200 || res.statusCode >= 300 || payload?.success === false) return sendJson(payload);
    logged = true;
    const resource = root === 'admin' ? path.split('/')[1] || 'admin' : root;
    const resourceId = String(req.params?.id || req.params?.productId || payload?.data?._id || payload?.data?.id || '').slice(0, 120);
    const actor = String(req.admin?.label || req.user?.email || req.user?.fullName || 'admin-console').slice(0, 160);
    const changedFields = Object.keys(req.body || {}).filter((key) => !/password|token|secret|authorization|cookie|codeHash/i.test(key)).slice(0, 40);
    return AuditLog.create({
      action: `${req.method.toLowerCase()} ${resource}`,
      resource,
      resourceId,
      actor,
      method: req.method,
      changedFields,
      route: req.path.slice(0, 300)
    }).then(() => sendJson(payload), (error) => next(error));
  };
  return next();
};
