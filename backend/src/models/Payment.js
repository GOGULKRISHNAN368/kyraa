const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    method: { type: String, enum: ['razorpay', 'cod'], required: true },
    status: { type: String, enum: ['created', 'paid', 'failed', 'pending'], default: 'created' },
    amount: { type: Number, required: true, min: 0 },
    razorpayOrderId: { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', PaymentSchema);
