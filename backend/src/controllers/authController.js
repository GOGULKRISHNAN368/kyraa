const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const EmailLoginChallenge = require('../models/EmailLoginChallenge');
const { getJwtSecret } = require('../middleware/requireAuth');
const { sendPasswordReset } = require('../services/orderEmail');
const { sendEmailLoginCode } = require('../services/emailService');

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
  // The storefront and API are on different origins in production (Vercel + Render).
  // Lax cookies are omitted from those credentialed fetches, so keep the session
  // available to /auth/me, bag, favorites, and checkout requests.
  const sameSite = process.env.NODE_ENV === 'production'
    ? 'none'
    : (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase();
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
    if (!GOOGLE_CLIENT_ID) return res.status(503).json({ success: false, code: 'not_configured', error: 'Google sign-in is not configured on the server.' });
    if (!credential || credential.length > 10000) return res.status(401).json({ success: false, code: 'invalid_token', error: 'Invalid Google token.' });
    const claims = await verifyGoogleCredential(credential);
    if (claims?.networkFailure) return res.status(503).json({ success: false, code: 'verify_network_error', error: "Can't reach Google to verify sign-in. Please try again." });
    if (!claims || claims.invalidToken || claims.email_verified !== true || !claims.sub || !validEmail(claims.email)) {
      return res.status(401).json({ success: false, code: 'invalid_token', error: 'Invalid Google token.' });
    }

    const email = normalizeEmail(claims.email);
    let user = await User.findOne({ googleId: claims.sub });
    let isNewUser = false;
    if (!user) {
      user = await User.findOne({ email });
      if (user) {
        if (user.googleId && user.googleId !== claims.sub) return res.status(409).json({ success: false, code: 'account_conflict', error: 'This email is already linked to another Google account.' });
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
    if (error.name === 'AbortError' || error.name === 'TimeoutError') return res.status(503).json({ success: false, code: 'verify_network_error', error: 'Google sign-in timed out. Please try again.' });
    if (error.code === 11000) return res.status(409).json({ success: false, code: 'account_conflict', error: 'This Google account is already linked.' });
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

const emailCodeDigest = (email, code) => crypto.createHmac('sha256', getJwtSecret()).update(`${email}\0${code}`).digest('hex');

exports.requestEmailCode = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const mode = req.body.mode === 'signup' ? 'signup' : 'login';
    if (!validEmail(email)) return res.status(400).json({ success: false, error: 'Enter a valid email address.' });
    if (mode === 'signup' && req.body.termsAccepted !== true) {
      return res.status(400).json({ success: false, error: 'Please agree to the Terms & Privacy Policy to continue.' });
    }

    const now = Date.now();
    const existingChallenge = await EmailLoginChallenge.findOne({ email });
    const inSendWindow = existingChallenge?.sendWindowStartedAt && now - new Date(existingChallenge.sendWindowStartedAt).getTime() < 60 * 60_000;
    if (inSendWindow && existingChallenge.sendCount >= 5) {
      return res.status(429).json({ success: false, error: 'Too many sign-in codes requested. Please try again later.' });
    }
    if (existingChallenge && now - new Date(existingChallenge.requestedAt).getTime() < 30_000) {
      if (mode === 'signup' && req.body.termsAccepted === true && existingChallenge.expiresAt > new Date(now)) {
        const activeChallenge = await EmailLoginChallenge.findOneAndUpdate(
          { email, expiresAt: { $gt: new Date(now) } },
          { $set: { mode: 'signup', termsAccepted: true } },
          { new: true }
        );
        if (activeChallenge) {
          return res.status(200).json({ success: true, data: { message: 'A sign-in code is already active. Use the code sent to your email.' } });
        }
      }
      return res.status(429).json({ success: false, error: 'Please wait 30 seconds before requesting another code.' });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const requestedAt = new Date(now);
    const sendWindowStartedAt = inSendWindow ? existingChallenge.sendWindowStartedAt : requestedAt;
    const sendCount = inSendWindow ? existingChallenge.sendCount + 1 : 1;
    await EmailLoginChallenge.findOneAndUpdate(
      { email },
      { $set: { codeHash: emailCodeDigest(email, code), mode, termsAccepted: mode === 'signup', expiresAt: new Date(now + 10 * 60_000), attempts: 0, requestedAt, sendCount, sendWindowStartedAt } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    try {
      const sent = await sendEmailLoginCode(email, code);
      if (!sent) throw new Error('Email delivery is not configured.');
    } catch (mailError) {
      return res.status(503).json({ success: false, error: 'Email sign-in is temporarily unavailable. Please try again.' });
    }

    return res.status(200).json({ success: true, data: { message: 'A sign-in code has been sent if this email can receive mail.' } });
  } catch (error) { next(error); }
};

exports.verifyEmailCode = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const code = String(req.body.code || '').trim();
    if (!validEmail(email) || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ success: false, error: 'Enter the six-digit code sent to your email.' });
    }

    const challenge = await EmailLoginChallenge.findOne({ email }).select('+codeHash');
    if (!challenge || challenge.expiresAt <= new Date()) {
      return res.status(400).json({ success: false, error: 'That code has expired. Request a new one.' });
    }
    if (challenge.attempts >= 5) {
      await EmailLoginChallenge.deleteOne({ _id: challenge._id });
      return res.status(429).json({ success: false, error: 'Too many incorrect codes. Request a new one.' });
    }

    const expected = Buffer.from(challenge.codeHash, 'hex');
    const actual = Buffer.from(emailCodeDigest(email, code), 'hex');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      const attempts = challenge.attempts + 1;
      if (attempts >= 5) await EmailLoginChallenge.deleteOne({ _id: challenge._id });
      else await EmailLoginChallenge.updateOne({ _id: challenge._id }, { $set: { attempts } });
      return res.status(400).json({ success: false, error: attempts >= 5 ? 'Too many incorrect codes. Request a new one.' : 'That code is incorrect. Please try again.' });
    }

    let user = await User.findOne({ email }).select('+passwordHash');
    if (!user && (challenge.mode !== 'signup' || !challenge.termsAccepted)) {
      return res.status(400).json({ success: false, error: 'No account was found. Choose Sign up, accept the terms, and use this code to create one.' });
    }

    const consumed = await EmailLoginChallenge.findOneAndDelete({ _id: challenge._id, codeHash: challenge.codeHash });
    if (!consumed) return res.status(409).json({ success: false, error: 'That code has already been used. Request a new one.' });

    let isNewUser = false;
    if (!user) {
      const localPart = email.split('@')[0].replace(/[._+-]+/g, ' ').trim();
      const fullName = localPart ? localPart.replace(/\b\w/g, (character) => character.toUpperCase()).slice(0, 120) : 'Kyraa Customer';
      user = await User.create({ fullName, email, mobile: '', emailVerified: true, provider: 'email', termsAcceptedAt: challenge.termsAccepted ? new Date() : null });
      isNewUser = true;
    } else if (!user.emailVerified) {
      user.emailVerified = true;
      await user.save();
    }

    createSession(res, user);
    return res.status(200).json({ success: true, data: { user: publicUser(user), isNewUser } });
  } catch (error) {
    if (error.code === 11000) {
      const user = await User.findOne({ email: normalizeEmail(req.body.email) });
      if (user) {
        createSession(res, user);
        return res.status(200).json({ success: true, data: { user: publicUser(user), isNewUser: false } });
      }
    }
    next(error);
  }
};

exports.googleStatus = (req, res) => {
  const frontendClientId = String(req.query.clientId || '').trim();
  const configured = Boolean(GOOGLE_CLIENT_ID);
  const matchesClientId = frontendClientId ? frontendClientId === GOOGLE_CLIENT_ID : undefined;
  return res.status(200).json({
    configured,
    code: !configured ? 'not_configured' : matchesClientId === false ? 'client_id_mismatch' : 'configured',
    ...(frontendClientId ? { matchesClientId } : {})
  });
};

exports.loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.LOGIN_RATE_LIMIT) || 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, error: 'Too many sign-in attempts. Please try again in 15 minutes.' }
});

exports.emailStartRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, error: 'Too many sign-in codes requested. Please try again later.' }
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
