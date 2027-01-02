const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('./requireAuth');

const getAdminPassword = () => {
  const password = String(process.env.ADMIN_PASSWORD || '');
  if (password.length < 12) {
    const error = new Error('ADMIN_PASSWORD must be configured with at least 12 characters.');
    error.statusCode = 503;
    throw error;
  }
  return password;
};

const adminTokenSecret = () => `${getJwtSecret()}:admin`;

const signAdminToken = () => jwt.sign({ role: 'admin' }, adminTokenSecret(), { expiresIn: '12h' });

const verifyAdminPassword = (password) => {
  const expected = Buffer.from(getAdminPassword());
  const actual = Buffer.from(String(password || ''));
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
};

const requireAdmin = (req, res, next) => {
  const header = String(req.get('authorization') || '');
  const token = header.replace(/^Bearer\s+/i, '').trim();
  if (!token) return res.status(401).json({ success: false, error: 'Admin sign-in required.' });
  try {
    const payload = jwt.verify(token, adminTokenSecret());
    if (payload.role !== 'admin') return res.status(401).json({ success: false, error: 'Admin sign-in required.' });
    req.admin = { label: 'admin' };
    return next();
  } catch (error) {
    if (error.statusCode) return next(error);
    return res.status(401).json({ success: false, error: 'Admin session expired. Please sign in again.' });
  }
};

module.exports = { requireAdmin, signAdminToken, verifyAdminPassword };
