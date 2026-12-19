const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { getPriceSummary } = require('../src/services/commerce');
const { verifyRazorpaySignature } = require('../src/services/razorpaySignature');

test('checkout pricing applies configured free shipping and a valid coupon', () => {
  const original = {
    threshold: process.env.FREE_SHIPPING_THRESHOLD,
    shippingFee: process.env.SHIPPING_FEE,
    coupon: process.env.ORDER_COUPON_CODE,
    percent: process.env.ORDER_COUPON_PERCENT
  };
  process.env.FREE_SHIPPING_THRESHOLD = '5000';
  process.env.SHIPPING_FEE = '199';
  process.env.ORDER_COUPON_CODE = 'KYRAA10';
  process.env.ORDER_COUPON_PERCENT = '10';

  try {
    assert.deepEqual(getPriceSummary(4000, 'kyraa10'), {
      subtotal: 4000,
      shipping: 199,
      discount: 400,
      total: 3799,
      couponCode: 'KYRAA10'
    });
    assert.equal(getPriceSummary(5000, 'INVALID').total, 5000);
    assert.equal(getPriceSummary(5000, 'INVALID').shipping, 0);
  } finally {
    if (original.threshold === undefined) delete process.env.FREE_SHIPPING_THRESHOLD;
    else process.env.FREE_SHIPPING_THRESHOLD = original.threshold;
    if (original.shippingFee === undefined) delete process.env.SHIPPING_FEE;
    else process.env.SHIPPING_FEE = original.shippingFee;
    if (original.coupon === undefined) delete process.env.ORDER_COUPON_CODE;
    else process.env.ORDER_COUPON_CODE = original.coupon;
    if (original.percent === undefined) delete process.env.ORDER_COUPON_PERCENT;
    else process.env.ORDER_COUPON_PERCENT = original.percent;
  }
});

test('Razorpay signature verification accepts only the matching HMAC', () => {
  const orderId = 'order_test_123';
  const paymentId = 'pay_test_456';
  const secret = 'test-secret';
  const signature = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  const incorrectSignature = crypto.createHmac('sha256', secret).update(`${orderId}|another-payment`).digest('hex');

  assert.equal(verifyRazorpaySignature(orderId, paymentId, signature, secret), true);
  assert.equal(verifyRazorpaySignature(orderId, paymentId, incorrectSignature, secret), false);
  assert.equal(verifyRazorpaySignature(orderId, paymentId, 'invalid', secret), false);
});
