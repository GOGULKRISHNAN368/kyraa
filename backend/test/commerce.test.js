const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { getPriceSummary } = require('../src/services/commerce');
const { verifyRazorpaySignature } = require('../src/services/razorpaySignature');
const Payment = require('../src/models/Payment');
const { __testPaymentHelpers } = require('../src/controllers/paymentController');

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

test('Cashfree creates unique idempotency keys for separate order attempts', () => {
  const first = __testPaymentHelpers.createCashfreeIdempotencyKey();
  const second = __testPaymentHelpers.createCashfreeIdempotencyKey();

  assert.match(first, /^kyraa_/);
  assert.match(second, /^kyraa_/);
  assert.notEqual(first, second);
});

test('Cashfree timeout retry reuses the exact persisted order ID, payload, and idempotency key', async () => {
  const attempt = {
    cashfreeOrderId: 'kyraa_attempt_1',
    cashfreeIdempotencyKey: 'kyraa_key_1',
    cashfreeCreatePayload: { order_id: 'kyraa_attempt_1', order_amount: 1000, order_currency: 'INR' }
  };
  const calls = [];
  const cashfree = {
    PGFetchOrder: async (...args) => {
      calls.push(['fetch', ...args]);
      throw { code: 'ETIMEDOUT' };
    },
    PGCreateOrder: async (...args) => {
      calls.push(['create', ...args]);
      return { data: { order_id: attempt.cashfreeOrderId, payment_session_id: 'session_1', order_amount: 1000, order_currency: 'INR' } };
    }
  };

  const retried = await __testPaymentHelpers.retryPersistedCashfreeCreate(cashfree, attempt);
  assert.equal(retried.action, 'created');
  assert.deepEqual(calls[0], ['fetch', 'kyraa_attempt_1', 'kyraa_attempt_1', 'kyraa_key_1']);
  assert.deepEqual(calls[1], ['create', attempt.cashfreeCreatePayload, 'kyraa_attempt_1', 'kyraa_key_1']);
});

test('Confirmed Cashfree 404 follows the safe persisted retry path', async () => {
  const attempt = {
    cashfreeOrderId: 'kyraa_attempt_404',
    cashfreeIdempotencyKey: 'kyraa_key_404',
    cashfreeCreatePayload: { order_id: 'kyraa_attempt_404', order_amount: 750, order_currency: 'INR' }
  };
  let createCalls = 0;
  const cashfree = {
    PGFetchOrder: async () => {
      throw { response: { status: 404, data: { code: 'order_not_found', message: 'Order not found' } } };
    },
    PGCreateOrder: async (payload, orderId, key) => {
      createCalls++;
      assert.equal(payload, attempt.cashfreeCreatePayload);
      assert.equal(orderId, attempt.cashfreeOrderId);
      assert.equal(key, attempt.cashfreeIdempotencyKey);
      return { data: { order_id: orderId, payment_session_id: 'session_404' } };
    }
  };

  assert.equal(__testPaymentHelpers.isConfirmedCashfreeOrderNotFound({
    response: { status: 404, data: { code: 'order_not_found' } }
  }), true);
  const retried = await __testPaymentHelpers.retryPersistedCashfreeCreate(cashfree, attempt);
  assert.equal(retried.action, 'created');
  assert.equal(createCalls, 1);
});

test('Other Cashfree HTTP errors do not trigger create retry', async () => {
  const attempt = {
    cashfreeOrderId: 'kyraa_attempt_401',
    cashfreeIdempotencyKey: 'kyraa_key_401',
    cashfreeCreatePayload: { order_id: 'kyraa_attempt_401', order_amount: 500, order_currency: 'INR' }
  };
  let createCalls = 0;
  const cashfree = {
    PGFetchOrder: async () => {
      throw { response: { status: 401, data: { code: 'authentication_failed', message: 'Authentication failed' } } };
    },
    PGCreateOrder: async () => {
      createCalls++;
    }
  };

  await assert.rejects(
    __testPaymentHelpers.retryPersistedCashfreeCreate(cashfree, attempt),
    (error) => error.response.status === 401
  );
  assert.equal(createCalls, 0);
});

test('Cashfree reconciliation helper is callable and flags cross-attempt IDs', () => {
  assert.equal(typeof __testPaymentHelpers.recordCashfreeReconciliation, 'function');
  const ids = __testPaymentHelpers.getCrossAttemptSuccessfulPaymentIds([
    { cashfreePaymentId: 'cf_pay_1' },
    { cashfreePaymentId: 'cf_pay_2' },
    { cashfreeDuplicatePaymentIds: ['cf_pay_1', 'cf_pay_3'] }
  ]);
  assert.deepEqual(ids, ['cf_pay_1', 'cf_pay_2', 'cf_pay_3']);
});

test('Cashfree duplicate successful payments are detected for reconciliation', () => {
  const ids = __testPaymentHelpers.getUniqueSuccessfulPaymentIds([
    { cf_payment_id: 'cf_pay_1', payment_status: 'SUCCESS' },
    { cf_payment_id: 'cf_pay_2', payment_status: 'SUCCESS' },
    { cf_payment_id: 'cf_pay_1', payment_status: 'SUCCESS' }
  ]);

  assert.deepEqual(ids, ['cf_pay_1', 'cf_pay_2']);
  assert.equal(ids.length > 1, true);
});

test('Cashfree active reservation has a sparse unique database index', () => {
  const indexes = Payment.schema.indexes();
  const activeIndex = indexes.find(([fields]) => fields.cashfreeActiveOrder === 1);

  assert.ok(activeIndex);
  assert.equal(activeIndex[1].unique, true);
  assert.equal(activeIndex[1].sparse, true);
});

test('COD availability behavior remains configurable', () => {
  const original = process.env.ENABLE_COD;
  try {
    process.env.ENABLE_COD = 'false';
    assert.equal(__testPaymentHelpers.codEnabled(), false);
    process.env.ENABLE_COD = 'true';
    assert.equal(__testPaymentHelpers.codEnabled(), true);
  } finally {
    if (original === undefined) delete process.env.ENABLE_COD;
    else process.env.ENABLE_COD = original;
  }
});
