const mongoose = require('mongoose');

const StockMovementSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null, index: true },
  productId: { type: String, required: true, index: true, maxlength: 120 },
  size: { type: String, default: '', trim: true, maxlength: 24 },
  quantityDelta: { type: Number, required: true, validate: Number.isInteger },
  before: { type: Number, required: true, min: 0 },
  after: { type: Number, required: true, min: 0 },
  reason: { type: String, required: true, enum: ['admin-create', 'admin-edit', 'order-reserved', 'order-restored', 'order-cancelled', 'reservation-expired', 'order-reopened'] },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null, index: true }
}, { timestamps: true });

StockMovementSchema.index({ createdAt: -1 });

module.exports = mongoose.model('StockMovement', StockMovementSchema);
