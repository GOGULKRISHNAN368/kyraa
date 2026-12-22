const express = require('express');
const router = express.Router();
const { register, login, googleLogin, googleStatus, requestPasswordReset, resetPassword, logout, me, updateMe, loginRateLimit } = require('../controllers/authController');
const { requireAuth } = require('../middleware/requireAuth');
const { adminLogin } = require('../controllers/adminAuthController');

router.post('/register', register);
router.post('/login', loginRateLimit, login);
router.post('/google', loginRateLimit, googleLogin);
router.get('/google/status', googleStatus);
router.post('/admin/login', loginRateLimit, adminLogin);
router.post('/password/forgot', loginRateLimit, requestPasswordReset);
router.post('/password/reset', loginRateLimit, resetPassword);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.put('/me', requireAuth, updateMe);

module.exports = router;
