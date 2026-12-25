const BagItem = require('../models/BagItem');
const { getProduct, getPriceSummary } = require('../services/commerce');
const { validateCoupon } = require('../services/couponService');

const validateVariant = async (input) => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw Object.assign(new Error('Bag item details are invalid.'), { statusCode: 400 });
  }
  const product = await getProduct(String(input.productId || ''));
  if (!product) throw Object.assign(new Error('This product is no longer available.'), { statusCode: 404 });

  const size = String(input.size || '').trim().toUpperCase();
  if (!product.sizes.includes(size)) {
    throw Object.assign(new Error('Select a valid size for this product.'), { statusCode: 400 });
  }

  const requestedColor = String(input.color || '').trim().toLowerCase();
  const color = (product.colours || []).find((entry) => entry.name.toLowerCase() === requestedColor);
  if (!color) throw Object.assign(new Error('Select a valid colour for this product.'), { statusCode: 400 });

  const quantity = Number(input.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    throw Object.assign(new Error('Quantity must be between 1 and 20.'), { statusCode: 400 });
  }
  const sizeEntry = Array.isArray(product.sizeStock) ? product.sizeStock.find((entry) => entry.size === size) : null;
  const available = sizeEntry ? Number(sizeEntry.stock || 0) : Number(product.stock || 0);
  if (available < quantity) {
    throw Object.assign(new Error(`Only ${available} left in size ${size}.`), { statusCode: 409 });
  }

  return { product, size, color: color.name, quantity };
};

const serializeBag = async (userId, couponCode = '') => {
  const bagItems = await BagItem.find({ user: userId }).sort({ createdAt: 1 }).lean();
  const productIds = [...new Set(bagItems.map((item) => item.productId))];
  const products = await require('../models/Product').find({ productId: { $in: productIds }, status: 'active' }).lean();
  const productsById = new Map(products.map((product) => [product.productId, product]));
  const unavailableItems = bagItems.filter((item) => !productsById.has(item.productId));
  if (unavailableItems.length) {
    await BagItem.deleteMany({ _id: { $in: unavailableItems.map((item) => item._id) }, user: userId });
  }

  const items = bagItems.filter((item) => productsById.has(item.productId)).map((item) => {
    const product = productsById.get(item.productId);
    return {
      id: String(item._id),
      productId: item.productId,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      product: {
        ...product,
        id: product.productId,
        price: Number(product.price),
        images: (product.images || []).map((image) => typeof image === 'string' ? image : image.url).filter(Boolean)
      }
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingItems = items.map((item) => ({ shippingAmount: item.product.shippingAmount, quantity: item.quantity }));
  const base = getPriceSummary(subtotal, '', shippingItems);
  const coupon = couponCode ? await validateCoupon(couponCode, items.map((item) => ({ productId: item.productId, unitPrice: item.product.price, quantity: item.quantity })), subtotal) : { couponCode: '', discount: 0 };
  return { items, ...base, discount: coupon.discount, couponCode: coupon.couponCode, total: Math.max(0, base.subtotal + base.shipping - coupon.discount) };
};

exports.getBag = async (req, res, next) => {
  try {
    const bag = await serializeBag(req.user._id, req.query.couponCode);
    res.status(200).json({ success: true, data: bag });
  } catch (error) {
    next(error);
  }
};

exports.quoteBag = async (req, res, next) => {
  try {
    const guestItems = req.body.items;
    if (!Array.isArray(guestItems) || !guestItems.length || guestItems.length > 50) {
      return res.status(400).json({ success: false, error: 'Your bag is empty or invalid.' });
    }

    const quantities = new Map();
    let subtotal = 0;
    const pricedItems = [];
    for (const input of guestItems) {
      const { product, size, color, quantity } = await validateVariant(input);
      const key = `${product.productId}|${size}|${color}`;
      const totalQuantity = (quantities.get(key) || 0) + quantity;
      const available = Array.isArray(product.sizeStock) ? Number(product.sizeStock.find((entry) => entry.size === size)?.stock || 0) : Number(product.stock || 0);
      if (totalQuantity > available) {
        return res.status(409).json({ success: false, error: `Only ${available} left in size ${size} for ${product.name}.` });
      }
      quantities.set(key, totalQuantity);
      subtotal += Number(product.price) * quantity;
      pricedItems.push({ productId: product.productId, unitPrice: Number(product.price), shippingAmount: Number(product.shippingAmount ?? 0), quantity });
    }

    const base = getPriceSummary(subtotal, '', pricedItems);
    const coupon = req.body.couponCode ? await validateCoupon(req.body.couponCode, pricedItems, subtotal) : { couponCode: '', discount: 0 };
    res.status(200).json({ success: true, data: { ...base, discount: coupon.discount, couponCode: coupon.couponCode, total: Math.max(0, base.subtotal + base.shipping - coupon.discount) } });
  } catch (error) {
    if (error.code === 'INVALID_COUPON') return res.status(400).json({ success: false, error: error.message });
    next(error);
  }
};

exports.addBagItem = async (req, res, next) => {
  try {
    const { product, size, color, quantity } = await validateVariant(req.body);
    const existing = await BagItem.findOne({
      user: req.user._id,
      productId: product.productId,
      size,
      color
    });
    if ((existing?.quantity || 0) + quantity > 20) {
      return res.status(400).json({ success: false, error: 'A maximum of 20 of each item can be added.' });
    }
    if ((existing?.quantity || 0) + quantity > Number(product.stock || 0)) {
      return res.status(409).json({ success: false, error: 'The requested quantity exceeds available stock.' });
    }

    await BagItem.findOneAndUpdate(
      { user: req.user._id, productId: product.productId, size, color },
      { $inc: { quantity }, $setOnInsert: { user: req.user._id, productId: product.productId, size, color } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.status(200).json({ success: true, data: await serializeBag(req.user._id) });
  } catch (error) {
    next(error);
  }
};

exports.updateBagItem = async (req, res, next) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ success: false, error: 'Quantity must be between 1 and 20.' });
    }
    const item = await BagItem.findOne({ _id: req.params.itemId, user: req.user._id });
    if (!item) return res.status(404).json({ success: false, error: 'Bag item not found.' });

    const product = await getProduct(item.productId);
    if (!product) return res.status(404).json({ success: false, error: 'This product is no longer available.' });
    const available = Array.isArray(product.sizeStock) ? Number(product.sizeStock.find((entry) => entry.size === item.size)?.stock || 0) : Number(product.stock || 0);
    if (quantity > available) {
      return res.status(409).json({ success: false, error: `Only ${available} left in size ${item.size}.` });
    }
    item.quantity = quantity;
    await item.save();
    res.status(200).json({ success: true, data: await serializeBag(req.user._id) });
  } catch (error) {
    next(error);
  }
};

exports.removeBagItem = async (req, res, next) => {
  try {
    const result = await BagItem.deleteOne({ _id: req.params.itemId, user: req.user._id });
    if (!result.deletedCount) return res.status(404).json({ success: false, error: 'Bag item not found.' });
    res.status(200).json({ success: true, data: await serializeBag(req.user._id) });
  } catch (error) {
    next(error);
  }
};

exports.clearBag = async (req, res, next) => {
  try {
    await BagItem.deleteMany({ user: req.user._id });
    res.status(200).json({ success: true, data: await serializeBag(req.user._id) });
  } catch (error) {
    next(error);
  }
};

exports.mergeBag = async (req, res, next) => {
  try {
    const guestItems = req.body.items;
    if (!Array.isArray(guestItems) || guestItems.length > 50) {
      return res.status(400).json({ success: false, error: 'The guest bag is invalid.' });
    }

    const mergedItems = [];
    for (const input of guestItems) {
      const variant = await validateVariant(input);
      const current = mergedItems.find((item) =>
        item.productId === variant.product.productId && item.size === variant.size && item.color === variant.color
      );
      if (current) current.quantity += variant.quantity;
      else mergedItems.push({
        productId: variant.product.productId,
        size: variant.size,
        color: variant.color,
        quantity: variant.quantity,
        stock: Number(variant.product.stock || 0)
      });
    }

    for (const item of mergedItems) {
      if (item.quantity > 20) {
        return res.status(400).json({ success: false, error: 'A maximum of 20 of each item can be added.' });
      }
      const existing = await BagItem.findOne({
        user: req.user._id,
        productId: item.productId,
        size: item.size,
        color: item.color
      }).lean();
      if ((existing?.quantity || 0) + item.quantity > item.stock) {
        return res.status(409).json({ success: false, error: 'Your saved bag exceeds available stock. Update the quantity and try again.' });
      }
    }

    if (mergedItems.length) {
      await BagItem.bulkWrite(mergedItems.map((item) => ({
        updateOne: {
          filter: { user: req.user._id, productId: item.productId, size: item.size, color: item.color },
          update: {
            $inc: { quantity: item.quantity },
            $setOnInsert: { user: req.user._id, productId: item.productId, size: item.size, color: item.color }
          },
          upsert: true
        }
      })));
    }

    res.status(200).json({ success: true, data: await serializeBag(req.user._id) });
  } catch (error) {
    next(error);
  }
};
