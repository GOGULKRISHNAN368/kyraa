const express = require('express');
const controller = require('../controllers/couponController');
const router = express.Router();

router.get('/coupons/available', controller.getAvailableCoupons);
router.get('/coupons/featured', controller.getFeaturedCoupon);
router.post('/coupons/validate', controller.validateCoupon);
router.get('/admin/coupons', controller.listAdminCoupons);
router.post('/admin/coupons', controller.createCoupon);
router.put('/admin/coupons/:id', controller.updateCoupon);
router.delete('/admin/coupons/:id', controller.deleteCoupon);
router.patch('/admin/coupons/:id/status', controller.patchCouponStatus);

module.exports = router;
