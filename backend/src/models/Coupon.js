const mongoose = require('mongoose');

const CouponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, minlength: 2, maxlength: 40, match: /^[A-Z0-9_-]+$/ },
  type: { type: String, enum: ['percentage', 'flat'], required: true },
  value: { type: Number, required: true, min: 0.01 },
  maxDiscount: { type: Number, min: 0, default: null },
  minPurchase: { type: Number, min: 0, default: 0 },
  expiresAt: { type: Date, required: true },
  usageLimit: { type: Number, min: 0, default: 0 },
  usedCount: { type: Number, min: 0, default: 0 },
  applicableProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

CouponSchema.index({ isFeatured: 1 }, { unique: true, partialFilterExpression: { isFeatured: true }, name: 'one_featured_coupon' });

module.exports = mongoose.model('Coupon', CouponSchema);
