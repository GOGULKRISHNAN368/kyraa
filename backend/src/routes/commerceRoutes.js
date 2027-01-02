const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');
const { requireAdmin } = require('../middleware/requireAdmin');
const bagController = require('../controllers/bagController');
const addressController = require('../controllers/addressController');
const orderController = require('../controllers/orderController');
const paymentController = require('../controllers/paymentController');
const adminController = require('../controllers/adminController');
const activityController = require('../controllers/activityController');
const emailController = require('../controllers/emailController');

const adminLoginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.ADMIN_LOGIN_RATE_LIMIT) || 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, error: 'Too many admin sign-in attempts. Please try again in 15 minutes.' }
});

router.get('/payments/options', paymentController.paymentOptions);
router.post('/admin/login', adminLoginRateLimit, adminController.adminLogin);
router.use('/admin', requireAdmin);
router.get('/admin/orders', adminController.listAdminOrders);
router.get('/admin/orders/:id', adminController.getAdminOrder);
router.post('/admin/orders/:id/resend-email', adminController.resendOrderConfirmationEmail);
router.get('/admin/stats', adminController.getAdminStats);
router.get('/admin/activity', activityController.listAdminActivity);
router.post('/admin/email/test', emailController.sendTestEmail);
router.patch('/admin/orders/:id', adminController.updateAdminOrderStatus);
router.patch('/admin/orders/:id/status', adminController.updateAdminOrderStatus);
router.get('/admin/users', adminController.listAdminUsers);

router.post('/bag/quote', bagController.quoteBag);
router.get('/bag', requireAuth, bagController.getBag);
router.post('/bag', requireAuth, bagController.addBagItem);
router.post('/bag/merge', requireAuth, bagController.mergeBag);
router.put('/bag', requireAuth, (req, res, next) => {
  req.params.itemId = req.body.itemId;
  return bagController.updateBagItem(req, res, next);
});
router.put('/bag/:itemId', requireAuth, bagController.updateBagItem);
router.delete('/bag/:itemId', requireAuth, bagController.removeBagItem);
router.delete('/bag', requireAuth, bagController.clearBag);

router.get('/addresses', requireAuth, addressController.listAddresses);
router.post('/addresses', requireAuth, addressController.createAddress);
router.put('/addresses/:id', requireAuth, addressController.updateAddress);
router.delete('/addresses/:id', requireAuth, addressController.deleteAddress);

router.post('/orders/create', requireAuth, orderController.createOrder);
router.get('/orders', requireAuth, orderController.listOrders);
router.get('/orders/:id', requireAuth, orderController.getOrder);
router.post('/orders/:id/cancel', requireAuth, orderController.cancelOrder);

router.post('/payments/create', requireAuth, paymentController.createPayment);
router.post('/payments/verify', requireAuth, paymentController.verifyPayment);
router.post('/payments/fail', requireAuth, paymentController.failPayment);
router.post('/payments/cashfree/webhook', paymentController.cashfreeWebhook);

module.exports = router;
