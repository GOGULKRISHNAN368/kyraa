const jwt = require('jsonwebtoken');
const User = require('../models/User');

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    const error = new Error('JWT_SECRET must be configured with at least 32 characters.');
    error.statusCode = 503;
    throw error;
  }
  return process.env.JWT_SECRET;
};

const requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.kyraa_session;
    if (!token) {
      return res.status(401).json({ success: false, error: 'Please sign in to continue.' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.sub).select('fullName email mobile avatar');
    if (!user) {
      return res.status(401).json({ success: false, error: 'Your session has expired. Please sign in again.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, error: 'Your session has expired. Please sign in again.' });
    }
    next(error);
  }
};

module.exports = { requireAuth, getJwtSecret };
