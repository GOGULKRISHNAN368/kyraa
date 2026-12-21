const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { getJwtSecret } = require('../middleware/requireAuth');
const { sendPasswordReset } = require('../services/orderEmail');

const COOKIE_NAME = 'kyraa_session';
const GOOGLE_CLIENT_ID = String(process.env.GOOGLE_CLIENT_ID || '').trim();
const googleOAuthClient = new OAuth2Client(GOOGLE_CLIENT_ID);
const GOOGLE_NETWORK_CODES = new Set(['ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED', 'EHOSTUNREACH', 'EPIPE', 'EACCES', 'UND_ERR_CONNECT_TIMEOUT']);

const isGoogleNetworkError = (error) => {
  let current = error;
  while (current) {
    if (GOOGLE_NETWORK_CODES.has(current.code)) return true;
    current = current.cause;
  }
  return false;
};

const logGoogleVerificationError = (error, attempt) => {
  if (process.env.NODE_ENV !== 'development') return;
  const cause = error?.cause || error;
  console.error('[Google Auth] ID token verification failed', {
    attempt,
    message: error?.message,
    code: cause?.code,
    hostname: cause?.hostname,
    syscall: cause?.syscall,
    cause: cause?.message
  });
};

const verifyGoogleCredential = async (credential) => {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const ticket = await googleOAuthClient.verifyIdToken({ idToken: credential, audience: GOOGLE_CLIENT_ID });
      return ticket.getPayload();
    } catch (error) {
      logGoogleVerificationError(error, attempt);
      if (!isGoogleNetworkError(error)) return { invalidToken: true };
      if (attempt === 3) return { networkFailure: true };
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
  return { networkFailure: true };
};

const cookieOptions = () => {
  const sameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase();
  if (!['lax', 'strict', 'none'].includes(sameSite)) {
    const error = new Error('COOKIE_SAME_SITE must be lax, strict, or none.');
    error.statusCode = 503;
    throw error;
  }
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' || sameSite === 'none',
    sameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  };
};

const publicUser = (user) => ({
  id: String(user._id),
  fullName: user.fullName,
  email: user.email,
  mobile: user.mobile || '',
  avatar: user.avatar || ''
});

const createSession = (res, user) => {
  const token = jwt.sign({ sub: String(user._id) }, getJwtSecret(), { expiresIn: '7d' });
  res.cookie(COOKIE_NAME, token, cookieOptions());
};

exports.googleLogin = async (req, res, next) => {
  try {
    const credential = String(req.body.credential || '');
    if (!GOOGLE_CLIENT_ID) return res.status(503).json({ success: false, error: "Can't reach Google to verify sign-in, please try again" });
    if (!credential || credential.length > 10000) return res.status(401).json({ success: false, error: 'Invalid Google token' });
    const claims = await verifyGoogleCredential(credential);
    if (claims?.networkFailure) return res.status(503).json({ success: false, error: "Can't reach Google to verify sign-in, please try again" });
    if (!claims || claims.invalidToken || claims.email_verified !== true || !claims.sub || !validEmail(claims.email)) {
      return res.status(401).json({ success: false, error: 'Invalid Google token' });
    }

    const email = normalizeEmail(claims.email);
    let user = await User.findOne({ googleId: claims.sub });
    let isNewUser = false;
    if (!user) {
      user = await User.findOne({ email });
      if (user) {
        if (user.googleId && user.googleId !== claims.sub) return res.status(409).json({ success: false, error: 'This email is already linked to another Google account.' });
        user.googleId = claims.sub;
        user.emailVerified = true;
        user.avatar = String(claims.picture || user.avatar || '');
        user.provider = user.passwordHash ? 'email' : 'google';
        await user.save();
      } else {
        user = await User.create({
          fullName: String(claims.name || email.split('@')[0]).slice(0, 120),
          email,
          mobile: '',
          googleId: claims.sub,
          avatar: String(claims.picture || ''),
          provider: 'google',
          emailVerified: true
        });
        isNewUser = true;
      }
    }
    createSession(res, user);
    res.status(200).json({ success: true, data: { user: publicUser(user), isNewUser } });
  } catch (error) {
    if (error.name === 'AbortError' || error.name === 'TimeoutError') return res.status(503).json({ success: false, error: 'Google sign-in timed out. Please try again.' });
    if (error.code === 11000) return res.status(409).json({ success: false, error: 'This Google account is already linked.' });
    next(error);
  }
};

exports.requestPasswordReset = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const generic = { success: true, data: { message: 'If an account exists for this email, a password reset link will be sent.' } };
    if (!validEmail(email)) return res.status(200).json(generic);
    const user = await User.findOne({ email }).select('+passwordHash');
    if (user?.passwordHash) {
      const token = crypto.randomBytes(32).toString('hex');
      user.passwordResetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
      user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();
      const frontendUrl = String(process.env.FRONTEND_URL || req.get('origin') || '').replace(/\/$/, '');
      if (frontendUrl) {
        try {
          const sent = await sendPasswordReset(user, `${frontendUrl}/auth?resetToken=${encodeURIComponent(token)}`);
          if (!sent) {
            user.passwordResetTokenHash = undefined;
            user.passwordResetExpiresAt = undefined;
            await user.save();
          }
        } catch (mailError) {
          console.warn('[Auth] Password reset email could not be sent.');
          user.passwordResetTokenHash = undefined;
          user.passwordResetExpiresAt = undefined;
          await user.save();
        }
      } else {
        user.passwordResetTokenHash = undefined;
        user.passwordResetExpiresAt = undefined;
        await user.save();
      }
    }
    return res.status(200).json(generic);
  } catch (error) { next(error); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const token = String(req.body.token || '');
    const password = String(req.body.password || '');
    if (!/^[a-f0-9]{64}$/i.test(token) || password.length < 8 || password.length > 128) {
      return res.status(400).json({ success: false, error: 'This reset link is invalid or expired. Request a new one.' });
    }
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({ passwordResetTokenHash: tokenHash, passwordResetExpiresAt: { $gt: new Date() } })
      .select('+passwordHash +passwordResetTokenHash +passwordResetExpiresAt');
    if (!user) return res.status(400).json({ success: false, error: 'This reset link is invalid or expired. Request a new one.' });
    user.passwordHash = await bcrypt.hash(password, 12);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    user.provider = 'email';
    await user.save();
    createSession(res, user);
    return res.status(200).json({ success: true, data: { user: publicUser(user) } });
  } catch (error) { next(error); }
};

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();
const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validMobile = (mobile) => /^\+?[0-9 ()-]{8,18}$/.test(mobile);
const validIndianMobile = (mobile) => /^[6-9]\d{9}$/.test(mobile);

exports.googleStatus = (_req, res) => res.status(200).json({ configured: Boolean(GOOGLE_CLIENT_ID) });

exports.loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.LOGIN_RATE_LIMIT) || 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, error: 'Too many sign-in attempts. Please try again in 15 minutes.' }
});

exports.register = async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const email = normalizeEmail(req.body.email);
    const mobile = String(req.body.mobile || '').trim();
    const password = String(req.body.password || '');

    if (fullName.length < 2 || fullName.length > 120) {
      return res.status(400).json({ success: false, error: 'Enter your full name.' });
    }
    if (!validEmail(email)) {
      return res.status(400).json({ success: false, error: 'Enter a valid email address.' });
    }
    if (mobile && !validIndianMobile(mobile)) {
      return res.status(400).json({ success: false, error: 'Enter a valid mobile number.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ success: false, error: 'Password must be between 8 and 128 characters.' });
    }
    getJwtSecret();

    const existing = await User.findOne({ email }).select('_id');
    if (existing) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ fullName, email, mobile: mobile || '', passwordHash });
    createSession(res, user);
    res.status(201).json({ success: true, data: { user: publicUser(user) } });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
    }
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || '');
    if (!validEmail(email) || password.length < 1 || password.length > 128) {
      return res.status(400).json({ success: false, error: 'Enter a valid email and password.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, error: 'The email or password is incorrect.' });
    }

    createSession(res, user);
    res.status(200).json({ success: true, data: { user: publicUser(user) } });
  } catch (error) {
    next(error);
  }
};

exports.logout = (req, res) => {
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie(COOKIE_NAME, options);
  res.status(200).json({ success: true });
};

exports.me = (req, res) => {
  res.status(200).json({ success: true, data: { user: publicUser(req.user) } });
};

exports.updateMe = async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const email = normalizeEmail(req.body.email);
    const mobile = String(req.body.mobile || '').trim();
    if (fullName.length < 2 || fullName.length > 120) {
      return res.status(400).json({ success: false, error: 'Enter your full name.' });
    }
    if (!validEmail(email)) {
      return res.status(400).json({ success: false, error: 'Enter a valid email address.' });
    }
    if (!validMobile(mobile)) {
      return res.status(400).json({ success: false, error: 'Enter a valid mobile number.' });
    }

    const existing = await User.findOne({ email, _id: { $ne: req.user._id } }).select('_id');
    if (existing) {
      return res.status(409).json({ success: false, error: 'Another account already uses this email.' });
    }
    Object.assign(req.user, { fullName, email, mobile });
    await req.user.save();
    res.status(200).json({ success: true, data: { user: publicUser(req.user) } });
  } catch (error) {
    next(error);
  }
};
