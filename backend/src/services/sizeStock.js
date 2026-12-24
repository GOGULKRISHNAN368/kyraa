const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');
const StockMovement = require('../models/StockMovement');

const writeMovement = async (movement) => {
  if (mongoose.connection.readyState !== 1) return null;
  return StockMovement.create(movement);
};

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

const changeStock = async (item, direction, reason, orderId = null) => {
  const amount = Number(item.quantity) * direction;
  const product = await Product.findOne({ productId: item.productId }).select('sizeStock stock').lean();
  if (!product) return false;
  const sizeEntry = product.sizeStock?.find((entry) => entry.size === item.size);
  const before = Number(sizeEntry?.stock ?? product.stock ?? 0);
  let result;
  if (Array.isArray(product.sizeStock) && product.sizeStock.length) {
    result = await Product.updateOne({ productId: item.productId, sizeStock: { $elemMatch: { size: item.size } } }, { $inc: { 'sizeStock.$[variant].stock': amount, stock: amount } }, { arrayFilters: [{ 'variant.size': item.size }] });
  } else {
    result = await Product.updateOne({ productId: item.productId }, { $inc: { stock: amount } });
  }
  if (result.matchedCount !== 1) return false;
  const after = before + amount;
  try {
    await writeMovement({ product: product._id, productId: item.productId, size: item.size || '', quantityDelta: amount, before, after, reason: reason || (direction > 0 ? 'order-restored' : 'order-reserved'), order: orderId });
  } catch (error) {
    const rollback = product.sizeStock?.length
      ? { $inc: { 'sizeStock.$[variant].stock': -amount, stock: -amount } }
      : { $inc: { stock: -amount } };
    await Product.updateOne({ productId: item.productId }, rollback, product.sizeStock?.length ? { arrayFilters: [{ 'variant.size': item.size }] } : undefined);
    throw error;
  }
  return true;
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
      const before = hasSizeStock ? Number(product.sizeStock.find((entry) => entry.size === item.size)?.stock || 0) : Number(product.stock || 0);
      try {
        await writeMovement({ product: product._id, productId: item.productId, size: item.size || '', quantityDelta: -Number(item.quantity), before, after: before - Number(item.quantity), reason: 'order-reserved' });
      } catch (movementError) {
        const rollback = hasSizeStock
          ? { $inc: { 'sizeStock.$[variant].stock': Number(item.quantity), stock: Number(item.quantity) } }
          : { $inc: { stock: Number(item.quantity) } };
        await Product.updateOne({ productId: item.productId }, rollback, hasSizeStock ? { arrayFilters: [{ 'variant.size': item.size }] } : undefined);
        deducted.pop();
        throw movementError;
      }
    }
  } catch (error) {
    for (const previous of [...deducted].reverse()) await changeStock(previous, 1, 'order-restored');
    throw error;
  }
  return async () => { for (const item of [...deducted].reverse()) await changeStock(item, 1, 'order-restored'); };
};

const recordAdminStockEdit = async (previous, updated, reason) => {
  if (mongoose.connection.readyState !== 1 || !updated?._id) return;
  const oldEntries = new Map(deriveSizeStock(previous).map((entry) => [entry.size, Number(entry.stock || 0)]));
  const newEntries = new Map(deriveSizeStock(updated).map((entry) => [entry.size, Number(entry.stock || 0)]));
  for (const size of new Set([...oldEntries.keys(), ...newEntries.keys()])) {
    const before = oldEntries.get(size) || 0;
    const after = newEntries.get(size) || 0;
    if (before === after) continue;
    await writeMovement({ product: updated._id, productId: updated.productId, size, quantityDelta: after - before, before, after, reason });
  }
};

const restoreOrderStock = async (orderId, reason = 'order-cancelled') => {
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
      if (!await changeStock(item, 1, reason, orderId)) throw new Error(`Could not restore stock for ${item.productId} size ${item.size}.`);
      restored.push(item);
    }
  } catch (error) {
    for (const item of [...restored].reverse()) await changeStock(item, -1, 'order-reserved', orderId);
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
    await restoreOrderStock(order._id, 'reservation-expired');
    await Order.updateOne({ _id: order._id, status: 'pending' }, { $set: { status: 'failed', paymentStatus: 'failed' } });
  }
  return expired.length;
};

module.exports = { deriveSizeStock, validateSizeStock, recordAdminStockEdit, reserveOrderStock, restoreOrderStock, deductOrderStockAgain, expirePendingReservations };
