const express = require('express');
const router = express.Router();
const { register, login, googleLogin, googleStatus, requestEmailCode, verifyEmailCode, requestPasswordReset, resetPassword, logout, me, updateMe, loginRateLimit, emailStartRateLimit } = require('../controllers/authController');
const { requireAuth } = require('../middleware/requireAuth');

router.post('/register', register);
router.post('/login', loginRateLimit, login);
router.post('/google', loginRateLimit, googleLogin);
router.get('/google/status', googleStatus);
router.post('/email/start', emailStartRateLimit, requestEmailCode);
router.post('/email/verify', loginRateLimit, verifyEmailCode);
router.post('/password/forgot', loginRateLimit, requestPasswordReset);
router.post('/password/reset', loginRateLimit, resetPassword);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.put('/me', requireAuth, updateMe);

module.exports = router;
