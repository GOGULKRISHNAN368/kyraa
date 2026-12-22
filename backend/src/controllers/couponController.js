const mongoose = require('mongoose');
const Coupon = require('../models/Coupon');
const Product = require('../models/Product');
const { validateCoupon } = require('../services/couponService');

const publicCoupon = (coupon) => ({ _id: coupon._id, code: coupon.code, type: coupon.type, value: coupon.value, maxDiscount: coupon.maxDiscount, minPurchase: coupon.minPurchase, expiresAt: coupon.expiresAt, usageLimit: coupon.usageLimit, usedCount: coupon.usedCount, applicableProducts: coupon.applicableProducts, isActive: coupon.isActive, isFeatured: Boolean(coupon.isFeatured) });
const inputError = (res, message, field, status = 400) => res.status(status).json({ success: false, message, error: message, field });

async function saveCoupon(input, id) {
  if (input.isFeatured !== true) {
    if (id) return Coupon.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true });
    return Coupon.create({ ...input, usedCount: 0 });
  }
  const session = await mongoose.startSession();
  let saved;
  try {
    await session.withTransaction(async () => {
      if (input.isFeatured === true) await Coupon.updateMany({ ...(id ? { _id: { $ne: id } } : {}), isFeatured: true }, { $set: { isFeatured: false } }, { session });
      if (id) saved = await Coupon.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true, session });
      else [saved] = await Coupon.create([{ ...input, usedCount: 0 },], { session });
    });
  } finally { await session.endSession(); }
  return saved;
}

exports.listAdminCoupons = async (req, res, next) => {
  try { const coupons = await Coupon.find().sort({ createdAt: -1 }).populate('applicableProducts', 'name productId').lean(); res.set('Cache-Control', 'no-store'); return res.json({ success: true, data: coupons }); }
  catch (error) { return next(error); }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const input = req.body || {};
    const code = String(input.code || '').trim().toUpperCase();
    if (!/^[A-Z0-9_-]{2,40}$/.test(code)) return inputError(res, 'Coupon code must contain 2–40 letters, numbers, hyphens or underscores.', 'code');
    if (!['percentage', 'flat'].includes(input.type)) return inputError(res, 'Choose a valid discount type.', 'type');
    if (!Number.isFinite(Number(input.value)) || Number(input.value) <= 0 || (input.type === 'percentage' && Number(input.value) > 100)) return inputError(res, 'Discount value must be positive; percentage must be at most 100.', 'value');
    const expiresAt = new Date(input.expiresAt);
    if (Number.isNaN(expiresAt.getTime())) return inputError(res, 'Expiry date is invalid.', 'expiresAt');
    const ids = Array.isArray(input.applicableProducts) ? [...new Set(input.applicableProducts.map(String))] : [];
    const validCount = await Product.countDocuments({ _id: { $in: ids } });
    if (validCount !== ids.length) return inputError(res, 'One or more applicable products were not found.', 'applicableProducts');
    const coupon = await saveCoupon({ code, type: input.type, value: Number(input.value), maxDiscount: input.maxDiscount === '' || input.maxDiscount == null ? null : Number(input.maxDiscount), minPurchase: Math.max(0, Number(input.minPurchase) || 0), expiresAt, usageLimit: Math.max(0, Number(input.usageLimit) || 0), applicableProducts: ids, isActive: input.isActive !== false, isFeatured: input.isFeatured === true });
    return res.status(201).json({ success: true, data: coupon });
  } catch (error) { if (error.code === 11000) return inputError(res, error.keyPattern?.isFeatured ? 'Another coupon is currently featured. Refresh and try again.' : 'Coupon code already exists.', error.keyPattern?.isFeatured ? 'isFeatured' : 'code', 409); return next(error); }
};

exports.updateCoupon = async (req, res, next) => {
  try {
    const current = await Coupon.findById(req.params.id);
    if (!current) return inputError(res, 'Coupon not found.', 'id', 404);
    const input = {};
    for (const key of ['code','type','value','maxDiscount','minPurchase','expiresAt','usageLimit','applicableProducts','isActive','isFeatured']) if (req.body?.[key] !== undefined) input[key] = req.body[key];
    if (input.isActive === false && input.isFeatured === undefined) input.isFeatured = false;
    if (input.code !== undefined) { input.code = String(input.code).trim().toUpperCase(); if (!/^[A-Z0-9_-]{2,40}$/.test(input.code)) return inputError(res, 'Coupon code is invalid.', 'code'); }
    if (input.type !== undefined && !['percentage', 'flat'].includes(input.type)) return inputError(res, 'Discount type must be percentage or flat.', 'type');
    if (input.value !== undefined && (!Number.isFinite(Number(input.value)) || Number(input.value) <= 0 || ((input.type || current.type) === 'percentage' && Number(input.value) > 100))) return inputError(res, 'Discount value is invalid.', 'value');
    if (input.expiresAt !== undefined) { input.expiresAt = new Date(input.expiresAt); if (Number.isNaN(input.expiresAt.getTime())) return inputError(res, 'Expiry date is invalid.', 'expiresAt'); }
    if (input.applicableProducts !== undefined) { if (!Array.isArray(input.applicableProducts)) return inputError(res, 'Applicable products must be a list.', 'applicableProducts'); input.applicableProducts = [...new Set(input.applicableProducts.map(String))]; const count = await Product.countDocuments({ _id: { $in: input.applicableProducts } }); if (count !== input.applicableProducts.length) return inputError(res, 'One or more applicable products were not found.', 'applicableProducts'); }
    const coupon = await saveCoupon(input, req.params.id);
    return res.json({ success: true, data: coupon });
  } catch (error) { if (error.code === 11000) return inputError(res, error.keyPattern?.isFeatured ? 'Another coupon is currently featured. Refresh and try again.' : 'Coupon code already exists.', error.keyPattern?.isFeatured ? 'isFeatured' : 'code', 409); return next(error); }
};

exports.deleteCoupon = async (req, res, next) => {
  try { const coupon = await Coupon.findByIdAndUpdate(req.params.id, { $set: { isActive: false, isFeatured: false } }, { new: true }); if (!coupon) return inputError(res, 'Coupon not found.', 'id', 404); return res.json({ success: true, data: coupon, message: 'Coupon deactivated.' }); }
  catch (error) { return next(error); }
};

exports.patchCouponStatus = async (req, res, next) => {
  try {
    if (typeof req.body?.isActive !== 'boolean') return inputError(res, 'isActive must be true or false.', 'isActive');
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, { $set: { isActive: req.body.isActive, ...(req.body.isActive ? {} : { isFeatured: false }) } }, { new: true, runValidators: true });
    if (!coupon) return inputError(res, 'Coupon not found.', 'id', 404);
    return res.json({ success: true, data: coupon });
  } catch (error) { return next(error); }
};

exports.getAvailableCoupons = async (req, res, next) => {
  try {
    const total = Math.max(0, Number(req.query.cartTotal) || 0);
    const coupons = await Coupon.find({ isActive: true, expiresAt: { $gte: new Date() }, $or: [{ usageLimit: 0 }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] }).sort({ expiresAt: 1 }).lean();
    const productIds = String(req.query.productIds || '').split(',').filter(Boolean).slice(0, 50);
    const products = productIds.length ? await Product.find({ productId: { $in: productIds }, status: 'active' }).select('_id productId').lean() : [];
    const productMap = new Map(products.map((product) => [product.productId, product._id]));
    const eligible = coupons.filter((coupon) => total >= coupon.minPurchase && (!coupon.applicableProducts?.length || productIds.some((id) => coupon.applicableProducts.some((allowed) => String(allowed) === String(productMap.get(id))))));
    return res.json({ success: true, data: eligible.map(publicCoupon) });
  } catch (error) { return next(error); }
};

exports.getFeaturedCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findOne({ isFeatured: true, isActive: true, expiresAt: { $gte: new Date() }, $or: [{ usageLimit: 0 }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] }).lean();
    if (!coupon) return res.json({ success: true, data: null });
    const label = coupon.type === 'percentage' ? `${coupon.value}% OFF` : `Rs ${Number(coupon.value).toLocaleString('en-IN')} OFF`;
    return res.json({ success: true, data: { code: coupon.code, label, minPurchase: coupon.minPurchase, expiresAt: coupon.expiresAt } });
  } catch (error) { return next(error); }
};

exports.validateCoupon = async (req, res, next) => {
  try {
    if (!Array.isArray(req.body?.items) || req.body.items.length > 50) return inputError(res, 'Cart items are invalid.', 'items');
    const ids = [...new Set(req.body.items.map((item) => String(item.productId || '')))].filter(Boolean);
    const products = await Product.find({ productId: { $in: ids }, status: 'active' }).select('productId price').lean();
    const productMap = new Map(products.map((product) => [product.productId, product]));
    const items = req.body.items.map((item) => { const product = productMap.get(String(item.productId)); if (!product || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1 || Number(item.quantity) > 20) return null; return { productId: product.productId, unitPrice: Number(product.price), quantity: Number(item.quantity) }; });
    if (items.some((item) => !item)) return inputError(res, 'One or more products are unavailable.', 'items');
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const result = await validateCoupon(req.body?.code, items, subtotal);
    return res.json({ success: true, data: { coupon: result.coupon ? publicCoupon(result.coupon) : null, discount: result.discount, couponCode: result.couponCode, subtotal } });
  } catch (error) { return res.status(error.statusCode || 500).json({ success: false, message: error.message, error: error.message, field: error.code === 'INVALID_COUPON' ? 'code' : undefined }); }
};
