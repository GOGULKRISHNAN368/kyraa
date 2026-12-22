const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('./requireAuth');

const allowedAdminEmails = () => new Set(
  String(process.env.ADMIN_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean)
);

const requireAdmin = (req, res, next) => {
  const authorization = String(req.headers.authorization || '');
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : req.cookies?.kyraa_admin_session;
  if (!token) return res.status(401).json({ success: false, error: 'Admin sign-in is required.' });
  try {
    const payload = jwt.verify(token, getJwtSecret());
    const email = String(payload.email || '').trim().toLowerCase();
    if (payload.role !== 'admin' || !email || !allowedAdminEmails().has(email)) {
      return res.status(403).json({ success: false, error: 'This account is not authorized for admin access.' });
    }
    req.admin = { email };
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, error: 'Admin session expired. Sign in again.' });
    }
    return next(error);
  }
};

module.exports = { requireAdmin, allowedAdminEmails };
