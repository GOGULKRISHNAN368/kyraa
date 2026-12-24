const test = require('node:test');
const assert = require('node:assert/strict');
const { validateCouponRecord } = require('../src/services/couponService');
const { ORDER_STATUSES } = require('../src/services/orderStatus');

const baseCoupon = { code: 'TEST10', type: 'percentage', value: 10, maxDiscount: null, minPurchase: 0, expiresAt: new Date(Date.now() + 86400000), usageLimit: 0, usedCount: 0, applicableProducts: [], isActive: true };

test('coupon validation rejects expired coupons', () => assert.throws(() => validateCouponRecord({ ...baseCoupon, expiresAt: new Date(Date.now() - 1000) }, [], 1000), /expired/i));
test('coupon validation rejects minimum purchase shortfall', () => assert.throws(() => validateCouponRecord({ ...baseCoupon, minPurchase: 2000 }, [], 1000), /minimum purchase/i));
test('coupon validation rejects reached usage limit', () => assert.throws(() => validateCouponRecord({ ...baseCoupon, usageLimit: 1, usedCount: 1 }, [], 1000), /usage limit/i));
test('coupon validation rejects ineligible products', () => assert.throws(() => validateCouponRecord({ ...baseCoupon, applicableProducts: ['product-object-id'] }, [{ productId: 'p1', unitPrice: 1000, quantity: 1 }], 1000, ['p2']), /does not apply/i));
test('percentage coupon applies the maximum discount cap', () => assert.equal(validateCouponRecord({ ...baseCoupon, value: 25, maxDiscount: 100 }, [{ productId: 'p1', unitPrice: 1000, quantity: 1 }], 1000).discount, 100));
test('order statuses are validated against the full allowed status set without transition rules', () => { for (const status of ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled']) assert.equal(ORDER_STATUSES.has(status), true); });
