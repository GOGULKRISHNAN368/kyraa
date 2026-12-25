const Order = require('../models/Order');
const User = require('../models/User');
const { sendOrderConfirmation, logEmailProviderFailure } = require('./orderEmail');
const { sanitizeProviderMessage } = require('./resendClient');

const RETRY_DELAYS_MS = [60_000, 5 * 60_000, 15 * 60_000];
const ATTEMPT_LOCK_MS = 2 * 60_000;

const createOrderEmailDelivery = ({
  OrderModel = Order,
  UserModel = User,
  sendConfirmation = sendOrderConfirmation,
  now = () => Date.now(),
  logger = console
} = {}) => {
  const inFlight = new Set();

  const deliver = async (orderId, { manual = false, dueOnly = false } = {}) => {
    const id = String(orderId || '');
    if (!id || inFlight.has(id)) return { sent: false, emailStatus: 'failed', emailError: 'Email delivery is already in progress.', emailAttempts: 0 };
    inFlight.add(id);
    const attemptTime = new Date(now());
    const filter = {
      _id: orderId,
      emailStatus: { $ne: 'sent' },
      confirmationEmailSent: { $ne: true },
      $or: [{ emailSendingUntil: null }, { emailSendingUntil: { $lte: attemptTime } }]
    };
    if (!manual) {
      filter.$and = [
        { emailAttempts: { $lt: 4 } },
        { $or: [{ emailStatus: { $ne: 'failed' } }, { emailNextAttemptAt: null }, { emailNextAttemptAt: { $lte: attemptTime } }] }
      ];
    }

    try {
      const order = await OrderModel.findOneAndUpdate(
        filter,
        { $inc: { emailAttempts: 1 }, $set: { emailLastAttemptAt: attemptTime, emailSendingUntil: new Date(attemptTime.getTime() + ATTEMPT_LOCK_MS), emailError: '' } },
        { returnDocument: 'after', runValidators: true }
      ).lean();
      if (!order) {
        const existing = await OrderModel.findById(orderId).lean();
        return { sent: Boolean(existing?.emailStatus === 'sent' || existing?.confirmationEmailSent), emailStatus: existing?.emailStatus || 'not_sent', emailError: existing?.emailError || '', emailAttempts: existing?.emailAttempts || 0 };
      }

      const user = order.user && typeof order.user === 'object' && order.user.email
        ? order.user
        : await UserModel.findById(order.user).lean();
      if (!user?.email) {
        const missingEmail = Object.assign(new Error('Customer email is missing.'), { providerStatus: 'invalid_recipient', providerMessage: 'Customer email is missing.' });
        throw missingEmail;
      }

      await sendConfirmation(user, order);
      const sentAt = new Date(now());
      await OrderModel.updateOne(
        { _id: orderId, emailLastAttemptAt: attemptTime },
        { $set: { confirmationEmailSent: true, emailStatus: 'sent', emailError: '', emailSentAt: sentAt, emailNextAttemptAt: null, emailSendingUntil: null } }
      );
      return { sent: true, emailStatus: 'sent', emailError: '', emailAttempts: order.emailAttempts, emailSentAt: sentAt };
    } catch (error) {
      const safeError = sanitizeProviderMessage(error?.providerMessage || error?.message || 'Email delivery failed.');
      const status = error?.providerStatus || error?.statusCode || 'network_error';
      const current = await OrderModel.findById(orderId).select('emailAttempts').lean().catch(() => null);
      const attempts = Number(current?.emailAttempts || 1);
      const retryDelay = RETRY_DELAYS_MS[attempts - 1];
      const nextAttemptAt = retryDelay ? new Date(now() + retryDelay) : null;
      try {
        await OrderModel.updateOne(
          { _id: orderId },
          { $set: { confirmationEmailSent: false, emailStatus: 'failed', emailError: safeError, emailNextAttemptAt: nextAttemptAt, emailSendingUntil: null } }
        );
      } catch (saveError) {
        logger.error(`[Order email] order=${id} provider=resend status=${status} message=${safeError}; status_save=${sanitizeProviderMessage(saveError.message)}`);
        return { sent: false, emailStatus: 'failed', emailError: safeError, emailAttempts: attempts, emailNextAttemptAt: nextAttemptAt };
      }
      logger.error(`[Order email] order=${id} provider=resend status=${status} message=${safeError}`);
      return { sent: false, emailStatus: 'failed', emailError: safeError, emailAttempts: attempts, emailNextAttemptAt: nextAttemptAt };
    } finally {
      inFlight.delete(id);
    }
  };

  const retryFailed = async () => {
    const due = await OrderModel.find({ emailStatus: 'failed', emailAttempts: { $lt: 4 }, emailNextAttemptAt: { $lte: new Date(now()) } }).select('_id').lean();
    for (const order of due) await deliver(order._id, { dueOnly: true });
    return due.length;
  };

  return { deliver, retryFailed };
};

const defaultDelivery = createOrderEmailDelivery();
let retryTimer;
let nextDueTimer;
let retryRunning = false;

const startOrderEmailRetryWorker = () => {
  if (retryTimer) return () => clearInterval(retryTimer);
  const run = async () => {
    if (retryRunning) return;
    retryRunning = true;
    try {
      await defaultDelivery.retryFailed();
      const next = await Order.findOne({ emailStatus: 'failed', emailAttempts: { $lt: 4 }, emailNextAttemptAt: { $gt: new Date() } }).sort({ emailNextAttemptAt: 1 }).select('emailNextAttemptAt').lean();
      if (next?.emailNextAttemptAt) {
        clearTimeout(nextDueTimer);
        nextDueTimer = setTimeout(() => { nextDueTimer = null; void run(); }, Math.max(1000, new Date(next.emailNextAttemptAt).getTime() - Date.now()));
        nextDueTimer.unref?.();
      }
    }
    catch (error) { logEmailProviderFailure('retry scan failed', error); }
    finally { retryRunning = false; }
  };
  setTimeout(() => void run(), 1000).unref?.();
  retryTimer = setInterval(() => void run(), 10 * 60_000);
  retryTimer.unref?.();
  return () => { clearInterval(retryTimer); clearTimeout(nextDueTimer); retryTimer = null; nextDueTimer = null; };
};

module.exports = { ...defaultDelivery, createOrderEmailDelivery, startOrderEmailRetryWorker, RETRY_DELAYS_MS };
