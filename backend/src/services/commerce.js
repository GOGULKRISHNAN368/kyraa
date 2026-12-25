const mongoose = require('mongoose');
const Product = require('../models/Product');

const getProduct = async (productId) => {
  if (typeof productId !== 'string' || !productId.trim()) return null;
  const selectors = [{ productId: productId.trim() }];
  if (mongoose.isValidObjectId(productId)) selectors.push({ _id: productId });
  return Product.findOne({ $or: selectors, status: 'active' }).lean();
};

const getPriceSummary = (subtotal, couponCode = '', items = []) => {
  const configuredThreshold = Number(process.env.FREE_SHIPPING_THRESHOLD);
  const threshold = Number.isFinite(configuredThreshold) ? Math.max(0, configuredThreshold) : 5000;
  const itemShipping = (Array.isArray(items) ? items : []).reduce((total, item) => {
    const amount = item.shippingAmount === undefined || item.shippingAmount === null || item.shippingAmount === ''
      ? 0
      : Number(item.shippingAmount);
    const quantity = Math.max(0, Number(item.quantity) || 0);
    return total + (Number.isFinite(amount) ? Math.max(0, amount) : 0) * quantity;
  }, 0);
  const shipping = subtotal >= threshold ? 0 : (Array.isArray(items) && items.length ? itemShipping : 0);
  const configuredCode = (process.env.ORDER_COUPON_CODE || '').trim().toUpperCase();
  const configuredPercent = Math.min(100, Math.max(0, Number(process.env.ORDER_COUPON_PERCENT) || 0));
  const normalizedCode = String(couponCode || '').trim().toUpperCase();
  const discount = configuredCode && normalizedCode === configuredCode
    ? Math.round((subtotal * configuredPercent) / 100)
    : 0;

  return {
    subtotal,
    shipping,
    discount,
    total: Math.max(0, subtotal + shipping - discount),
    couponCode: discount ? configuredCode : ''
  };
};

const getOrderSnapshot = (address) => ({
  fullName: address.fullName,
  mobile: address.mobile,
  pincode: address.pincode,
  addressLine1: address.addressLine1,
  addressLine2: address.addressLine2,
  landmark: address.landmark,
  city: address.city,
  state: address.state,
  type: address.type
});

module.exports = { getProduct, getPriceSummary, getOrderSnapshot };
