const mongoose = require('mongoose');

const BagItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productId: { type: String, required: true, trim: true },
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1, max: 20 }
  },
  { timestamps: true, collection: 'bag_items' }
);

BagItemSchema.index({ user: 1, productId: 1, size: 1, color: 1 }, { unique: true });

module.exports = mongoose.model('BagItem', BagItemSchema);
