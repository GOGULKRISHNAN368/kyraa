const Product = require('../models/Product');
const Order = require('../models/Order');

const deriveSizeStock = (product) => {
  const sizes = Array.isArray(product?.sizes) ? product.sizes : [];
  if (Array.isArray(product?.sizeStock) && product.sizeStock.length) return product.sizeStock.map((entry) => ({ size: entry.size, stock: Number(entry.stock), defaultStock: false }));
  return sizes.map((size) => ({ size, stock: Number(product?.stock || 0), defaultStock: true }));
};

const validateSizeStock = (sizes, entries) => {
  if (!Array.isArray(entries)) throw Object.assign(new Error('Stock is required for every selected size.'), { statusCode: 400 });
  const selected = new Set(sizes || []);
  if (entries.length !== selected.size || entries.some((entry) => !selected.has(entry.size) || !Number.isInteger(Number(entry.stock)) || Number(entry.stock) < 0)) {
    throw Object.assign(new Error('Each selected size needs an integer stock value of 0 or more.'), { statusCode: 400 });
  }
  return [...selected].map((size) => ({ size, stock: Number(entries.find((entry) => entry.size === size).stock) }));
};

const changeStock = async (item, direction) => {
  const amount = Number(item.quantity) * direction;
  const product = await Product.findOne({ productId: item.productId }).select('sizeStock').lean();
  if (!product) return false;
  let result;
  if (Array.isArray(product.sizeStock) && product.sizeStock.length) {
    result = await Product.updateOne({ productId: item.productId, sizeStock: { $elemMatch: { size: item.size } } }, { $inc: { 'sizeStock.$[variant].stock': amount, stock: amount } }, { arrayFilters: [{ 'variant.size': item.size }] });
  } else {
    result = await Product.updateOne({ productId: item.productId }, { $inc: { stock: amount } });
  }
  return result.matchedCount === 1;
};

const reserveOrderStock = async (items) => {
  const deducted = [];
  try {
    for (const item of items) {
      const product = await Product.findOne({ productId: item.productId, status: 'active', price: item.unitPrice }).select('sizeStock stock').lean();
      if (!product) throw Object.assign(new Error(`Product ${item.name} changed during checkout. Please retry.`), { statusCode: 409 });
      const hasSizeStock = Array.isArray(product.sizeStock) && product.sizeStock.length;
      const filter = hasSizeStock
        ? { productId: item.productId, status: 'active', price: item.unitPrice, sizeStock: { $elemMatch: { size: item.size, stock: { $gte: item.quantity } } } }
        : { productId: item.productId, status: 'active', price: item.unitPrice, stock: { $gte: item.quantity } };
      const update = hasSizeStock
        ? { $inc: { 'sizeStock.$.stock': -item.quantity, stock: -item.quantity } }
        : { $inc: { stock: -item.quantity } };
      const result = await Product.updateOne(filter, update);
      if (result.matchedCount !== 1) {
        const stillAvailable = hasSizeStock ? Number(product.sizeStock.find((entry) => entry.size === item.size)?.stock || 0) : Number(product.stock || 0);
        throw Object.assign(new Error(`Only ${stillAvailable} left in size ${item.size} for ${item.name}.`), { statusCode: 409, item: item.name, size: item.size, available: stillAvailable });
      }
      deducted.push(item);
    }
  } catch (error) {
    for (const previous of [...deducted].reverse()) await changeStock(previous, 1);
    throw error;
  }
  return async () => { for (const item of [...deducted].reverse()) await changeStock(item, 1); };
};

const restoreOrderStock = async (orderId) => {
  const restoredAt = new Date();
  const order = await Order.findOneAndUpdate(
    { _id: orderId, stockDeducted: true },
    { $set: { stockDeducted: false, stockRestoredAt: restoredAt } },
    { new: true }
  );
  if (!order) return false;
  const restored = [];
  try {
    for (const item of order.items) {
      if (!await changeStock(item, 1)) throw new Error(`Could not restore stock for ${item.productId} size ${item.size}.`);
      restored.push(item);
    }
  } catch (error) {
    for (const item of [...restored].reverse()) await changeStock(item, -1);
    await Order.updateOne({ _id: orderId, stockDeducted: false, stockRestoredAt: restoredAt }, { $set: { stockDeducted: true, stockRestoredAt: null } });
    throw error;
  }
  return true;
};

const deductOrderStockAgain = async (orderId, { allowCancelled = false } = {}) => {
  const query = { _id: orderId, stockDeducted: false, status: allowCancelled ? { $in: ['pending', 'cancelled'] } : 'pending' };
  if (!allowCancelled) query.paymentStatus = { $ne: 'failed' };
  const order = await Order.findOne(query).lean();
  if (!order) return false;
  const rollback = await reserveOrderStock(order.items);
  const updated = await Order.updateOne({ _id: orderId, stockDeducted: false }, { $set: { stockDeducted: true, stockRestoredAt: null } });
  if (!updated.modifiedCount) await rollback();
  return Boolean(updated.modifiedCount);
};

const expirePendingReservations = async () => {
  const expired = await Order.find({ stockDeducted: true, status: 'pending', paymentMethod: { $ne: 'cod' }, createdAt: { $lte: new Date(Date.now() - 30 * 60 * 1000) } }).select('_id').lean();
  for (const order of expired) {
    await restoreOrderStock(order._id);
    await Order.updateOne({ _id: order._id, status: 'pending' }, { $set: { status: 'failed', paymentStatus: 'failed' } });
  }
  return expired.length;
};

module.exports = { deriveSizeStock, validateSizeStock, reserveOrderStock, restoreOrderStock, deductOrderStockAgain, expirePendingReservations };
