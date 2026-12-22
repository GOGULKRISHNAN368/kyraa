const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret } = require('../middleware/requireAuth');
const { allowedAdminEmails } = require('../middleware/requireAdmin');

exports.adminLogin = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const allowed = allowedAdminEmails();
    if (!allowed.size) return res.status(503).json({ success: false, error: 'Admin sign-in is not configured. Set ADMIN_EMAILS on the backend.' });
    if (!email || !password || !allowed.has(email)) return res.status(401).json({ success: false, error: 'Email or password is incorrect.' });
    const user = await User.findOne({ email }).select('+passwordHash fullName email');
    if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, error: 'Email or password is incorrect.' });
    }
    const token = jwt.sign({ sub: String(user._id), email, role: 'admin' }, getJwtSecret(), { expiresIn: '8h' });
    return res.status(200).json({ success: true, data: { token, user: { email, fullName: user.fullName } } });
  } catch (error) { return next(error); }
};
