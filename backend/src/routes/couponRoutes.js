const express = require('express');
const controller = require('../controllers/couponController');
const { requireAdmin } = require('../middleware/requireAdmin');
const router = express.Router();

router.get('/coupons/available', controller.getAvailableCoupons);
router.get('/coupons/featured', controller.getFeaturedCoupon);
router.post('/coupons/validate', controller.validateCoupon);
router.get('/admin/coupons', requireAdmin, controller.listAdminCoupons);
router.post('/admin/coupons', requireAdmin, controller.createCoupon);
router.put('/admin/coupons/:id', requireAdmin, controller.updateCoupon);
router.delete('/admin/coupons/:id', requireAdmin, controller.deleteCoupon);
router.patch('/admin/coupons/:id/status', requireAdmin, controller.patchCouponStatus);

module.exports = router;
