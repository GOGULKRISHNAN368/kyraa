const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Order = require('../src/models/Order');
const User = require('../src/models/User');
const { createOrderEmailDelivery } = require('../src/services/orderEmailDelivery');
const { sendResendEmail } = require('../src/services/resendClient');

let memoryServer;

test.before(async () => {
  memoryServer = await MongoMemoryServer.create({ instance: { dbName: 'kyraa_order_email_test' } });
  await mongoose.connect(memoryServer.getUri());
  await Promise.all([Order.init(), User.init()]);
});

test.after(async () => {
  await mongoose.disconnect();
  await memoryServer?.stop();
});

test.beforeEach(async () => {
  await Promise.all([Order.deleteMany({}), User.deleteMany({})]);
});

const createOrderFixture = async () => {
  const user = await User.create({ fullName: 'Test Customer', email: 'customer@example.test' });
  const order = await Order.create({
    user: user._id,
    address: new mongoose.Types.ObjectId(),
    addressSnapshot: { fullName: 'Test Customer', city: 'Coimbatore' },
    items: [{ productId: 'product-1', name: 'Test Kurta Set', size: 'M', color: 'Wine', quantity: 1, unitPrice: 1000, lineTotal: 1000 }],
    subtotal: 1000,
    shipping: 0,
    total: 1000,
    status: 'confirmed',
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    estimatedDelivery: new Date('2027-01-10T00:00:00.000Z')
  });
  return { user, order };
};

test('confirmation delivery records a successful Resend attempt in the in-memory database', async () => {
  const { order } = await createOrderFixture();
  const delivery = createOrderEmailDelivery({ sendConfirmation: async () => true, logger: { error() {} } });
  const result = await delivery.deliver(order._id);
  const saved = await Order.findById(order._id).lean();

  assert.equal(result.sent, true);
  assert.equal(saved.emailStatus, 'sent');
  assert.equal(saved.confirmationEmailSent, true);
  assert.equal(saved.emailAttempts, 1);
  assert.ok(saved.emailSentAt instanceof Date);
  assert.equal(saved.emailNextAttemptAt, null);
});

test('failed delivery retries after 1, 5, and 15 minutes and stops after four attempts', async () => {
  const { order } = await createOrderFixture();
  let clock = Date.parse('2026-12-25T00:00:00.000Z');
  let calls = 0;
  const logs = [];
  const delivery = createOrderEmailDelivery({
    now: () => clock,
    logger: { error: (line) => logs.push(line) },
    sendConfirmation: async () => {
      calls += 1;
      if (calls < 4) throw Object.assign(new Error('provider returned an error'), { providerStatus: '422', providerMessage: 'Address blocked customer@example.test' });
    }
  });

  await delivery.deliver(order._id);
  let saved = await Order.findById(order._id).lean();
  assert.equal(saved.emailStatus, 'failed');
  assert.equal(saved.emailAttempts, 1);
  assert.equal(saved.emailNextAttemptAt.getTime(), clock + 60_000);
  assert.equal(await delivery.retryFailed(), 0);

  clock += 60_000;
  await delivery.retryFailed();
  saved = await Order.findById(order._id).lean();
  assert.equal(saved.emailAttempts, 2);
  assert.equal(saved.emailNextAttemptAt.getTime(), clock + 5 * 60_000);

  clock += 5 * 60_000;
  await delivery.retryFailed();
  saved = await Order.findById(order._id).lean();
  assert.equal(saved.emailAttempts, 3);
  assert.equal(saved.emailNextAttemptAt.getTime(), clock + 15 * 60_000);

  clock += 15 * 60_000;
  await delivery.retryFailed();
  saved = await Order.findById(order._id).lean();
  assert.equal(calls, 4);
  assert.equal(saved.emailAttempts, 4);
  assert.equal(saved.emailStatus, 'sent');
  assert.equal(saved.emailNextAttemptAt, null);
  assert.equal(logs.length, 3);
  assert.ok(logs.every((line) => line.includes('status=422') && !line.includes('customer@example.test')));
});

test('admin resend performs a new attempt immediately, independent of the retry timer', async () => {
  const { order } = await createOrderFixture();
  let calls = 0;
  const delivery = createOrderEmailDelivery({
    sendConfirmation: async () => {
      calls += 1;
      if (calls === 1) throw Object.assign(new Error('rejected'), { providerStatus: 422, providerMessage: 'Rejected' });
    },
    logger: { error() {} }
  });

  const failed = await delivery.deliver(order._id);
  const resent = await delivery.deliver(order._id, { manual: true });
  const saved = await Order.findById(order._id).lean();
  assert.equal(failed.emailStatus, 'failed');
  assert.equal(resent.sent, true);
  assert.equal(calls, 2);
  assert.equal(saved.emailAttempts, 2);
  assert.equal(saved.emailStatus, 'sent');
});

test('Resend API provider failures keep the real status and sanitize addresses', async () => {
  const previousKey = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = 're_test_key_not_real';
  try {
    await assert.rejects(
      sendResendEmail({ from: 'Kyraa <orders@example.test>', to: 'customer@example.test', subject: 'Test', text: 'Test', html: '<p>Test</p>' }, async (url, options) => {
        assert.equal(url, 'https://api.resend.com/emails');
        assert.equal(options.method, 'POST');
        return { ok: false, status: 422, json: async () => ({ message: 'Address customer@example.test was rejected.' }) };
      }),
      (error) => error.providerStatus === '422' && !error.providerMessage.includes('customer@example.test')
    );
  } finally {
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
  }
});

test('a legacy SMTP_PASSWORD beginning with re_ is used as an API key for the Resend HTTPS request', async () => {
  const previousApiKey = process.env.RESEND_API_KEY;
  const previousLegacyKey = process.env.SMTP_PASSWORD;
  delete process.env.RESEND_API_KEY;
  process.env.SMTP_PASSWORD = 're_test_key_not_real';
  try {
    await sendResendEmail({ from: 'Kyraa <orders@example.test>', to: 'customer@example.test', subject: 'Test', text: 'Test', html: '<p>Test</p>' }, async (_url, options) => {
      assert.equal(options.headers.Authorization, 'Bearer re_test_key_not_real');
      return { ok: true, status: 200, json: async () => ({ id: 'email-test-id' }) };
    });
  } finally {
    if (previousApiKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousApiKey;
    if (previousLegacyKey === undefined) delete process.env.SMTP_PASSWORD;
    else process.env.SMTP_PASSWORD = previousLegacyKey;
  }
});
