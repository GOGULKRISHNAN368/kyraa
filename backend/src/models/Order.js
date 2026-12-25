const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, default: '' },
    size: { type: String, required: true },
    color: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    shippingAmount: { type: Number, default: 0, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, sparse: true, trim: true, maxlength: 40 },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    address: { type: mongoose.Schema.Types.ObjectId, ref: 'Address', required: true },
    addressSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    couponCode: { type: String, default: '' },
    discountAmount: { type: Number, min: 0, default: 0 },
    expectedDelivery: { type: Date, default: null },
    trackingId: { type: String, trim: true, default: '' },
    milestones: {
      placed: { type: Date, default: null },
      paymentVerified: { type: Date, default: null },
      packed: { type: Date, default: null },
      shipped: { type: Date, default: null },
      outForDelivery: { type: Date, default: null },
      delivered: { type: Date, default: null }
    },
    cancelledAt: { type: Date, default: null },
    cancelledBy: { type: String, enum: ['customer', 'admin', ''], default: '' },
    cancelReason: { type: String, trim: true, maxlength: 500, default: '' },
    stockRestoredAt: { type: Date, default: null },
    stockDeducted: { type: Boolean, default: false, index: true },
    couponUsageCounted: { type: Boolean, default: false },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'paid', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'out for delivery', 'delivered', 'cancelled', 'failed'],
      default: 'pending',
      index: true
    },
    statusHistory: { type: [{ status: { type: String, required: true }, time: { type: Date, required: true }, admin: { type: String, trim: true, maxlength: 160, default: 'admin' } }], default: [] },
    paymentMethod: { type: String, enum: ['razorpay', 'cashfree', 'cod'], default: 'cashfree' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    estimatedDelivery: { type: Date, required: true },
    confirmationEmailSent: { type: Boolean, default: false },
    emailStatus: { type: String, enum: ['not_sent', 'sent', 'failed'], default: 'not_sent', index: true },
    emailError: { type: String, trim: true, maxlength: 300, default: '' },
    emailAttempts: { type: Number, min: 0, max: 100, default: 0 },
    emailSentAt: { type: Date, default: null },
    emailLastAttemptAt: { type: Date, default: null },
    emailNextAttemptAt: { type: Date, default: null, index: true },
    emailSendingUntil: { type: Date, default: null }
  },
  { timestamps: true }
);

OrderSchema.pre('validate', function () {
  if (!this.orderNumber) this.orderNumber = `KY-${new mongoose.Types.ObjectId().toString().toUpperCase()}`;
});

module.exports = mongoose.model('Order', OrderSchema);
