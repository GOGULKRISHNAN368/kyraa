const Coupon = require('../models/Coupon');
const Product = require('../models/Product');

const validateCouponRecord = (coupon, items = [], subtotal = 0, eligibleProductIds = []) => {
  const reject = (message) => { throw Object.assign(new Error(message), { statusCode: 400, code: 'INVALID_COUPON' }); };
  if (!coupon || !coupon.isActive) reject('This coupon is inactive or does not exist.');
  if (new Date(coupon.expiresAt).getTime() < Date.now()) reject('This coupon has expired.');
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) reject('This coupon has reached its usage limit.');
  if (Number(subtotal) < Number(coupon.minPurchase || 0)) reject(`Minimum purchase for this coupon is ₹${Number(coupon.minPurchase).toLocaleString('en-IN')}.`);
  let eligibleSubtotal = Number(subtotal);
  if (coupon.applicableProducts?.length) {
    const eligibleIds = new Set(eligibleProductIds.map(String));
    eligibleSubtotal = items.filter((item) => eligibleIds.has(String(item.productId))).reduce((sum, item) => sum + Number(item.unitPrice ?? item.product?.price ?? item.price ?? 0) * Number(item.quantity || 1), 0);
    if (!eligibleSubtotal) reject('This coupon does not apply to the products in your bag.');
  }
  let discount = coupon.type === 'percentage' ? eligibleSubtotal * Number(coupon.value) / 100 : Number(coupon.value);
  if (coupon.type === 'percentage' && Number.isFinite(coupon.maxDiscount) && coupon.maxDiscount !== null) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(eligibleSubtotal, Math.max(0, Math.round(discount * 100) / 100));
  return { coupon, discount, couponCode: coupon.code };
};

const validateCoupon = async (code, items, subtotal) => {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return { coupon: null, discount: 0, couponCode: '' };
  const coupon = await Coupon.findOne({ code: normalized }).lean();
  let eligibleProductIds = [];
  if (coupon?.applicableProducts?.length) {
    const products = await Product.find({ _id: { $in: coupon.applicableProducts }, status: 'active' }).select('_id productId').lean();
    eligibleProductIds = products.map((product) => product.productId);
  }
  return validateCouponRecord(coupon, items, subtotal, eligibleProductIds);
};

module.exports = { validateCoupon, validateCouponRecord };
