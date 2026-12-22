const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    method: { type: String, enum: ['razorpay', 'cashfree', 'cod'], required: true },
    status: { type: String, enum: ['created', 'paid', 'failed', 'pending'], default: 'created' },
    amount: { type: Number, required: true, min: 0 },
    razorpayOrderId: { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' },
    cashfreeOrderId: { type: String, default: '' },
    cashfreePaymentId: { type: String, default: '' },
    cashfreeWebhookEventId: { type: String, default: '' },
    cashfreeIdempotencyKey: { type: String, default: '' },
    cashfreeCreatePayload: { type: mongoose.Schema.Types.Mixed, default: null },
    cashfreeCreationStatus: { type: String, enum: ['not_started', 'created', 'ambiguous', 'failed'], default: 'not_started' },
    cashfreeActiveOrder: { type: String, unique: true, sparse: true },
    cashfreeDuplicatePaymentIds: { type: [String], default: [] },
    cashfreeReconciliationRequired: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', PaymentSchema);
