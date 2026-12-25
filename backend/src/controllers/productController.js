const Product = require('../models/Product');
const Category = require('../models/Category');
const { deleteFromCloudinary } = require('../services/cloudinaryService');
const { normalizeProductBadge } = require('../utils/productBadge');
const { removeImage } = require('../services/gridFsStorage');
const { deriveSizeStock, validateSizeStock, recordAdminStockEdit } = require('../services/sizeStock');
const withSizeStock = (product) => {
  if (!product) return product;
  const sizeStock = deriveSizeStock(product);
  return { ...product, sizeStock, stock: sizeStock.some((entry) => !entry.defaultStock) ? sizeStock.reduce((sum, entry) => sum + entry.stock, 0) : Number(product.stock || 0) };
};
const withSizeStocks = (products) => (products || []).map(withSizeStock);

/**
 * Normalizes category slug variations (e.g., kurta-sets -> kurtas-sets)
 */
const normalizeCategorySlug = (slug) => {
  if (!slug) return '';
  const s = String(slug).toLowerCase().trim();
  if (s === 'kurta-sets' || s === 'kurtas' || s === 'kurta' || s === 'kurtas-sets' || s === 'kurtis') return 'kurtas-sets';
  if (s === 'lehenga' || s === 'lehengas') return 'lehengas';
  if (s === 'saree' || s === 'sarees') return 'sarees';
  if (s === 'gown' || s === 'gowns') return 'gowns';
  if (s === 'dress' || s === 'dresses') return 'dresses';
  if (s === 'sharara' || s === 'shararas' || s === 'sharara-sets' || s === 'shararas-sets' || s === 'salwars') return 'sharara-sets';
  if (s === 'anarkali' || s === 'anarkalis') return 'anarkalis';
  if (s === 'indo-western' || s === 'indowestern') return 'indo-western';
  return s;
};

const hasOnlyLocalProductImages = (data) => {
  const values = [
    ...(Array.isArray(data.images) ? data.images.map((image) => image?.url) : []),
    data.thumbnail, data.clothImage, data.hoverImage,
    ...(Array.isArray(data.colours) ? data.colours.map((colour) => colour?.image) : [])
  ].filter((value) => value !== undefined && value !== null && value !== '');
  return values.every((value) => typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.includes('..'));
};

// @desc    Get all products with query filters, sorting, and pagination
// @route   GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    const {
      category,
      collection,
      minPrice,
      maxPrice,
      size,
      colour,
      fabric,
      occasion,
      shopOccasion,
      availability,
      discount,
      search,
      sort,
      status,
      includeInactive,
      page = 1,
      limit = 50
    } = req.query;

    const query = {};

    // By default, public storefront gets only active products
    if (includeInactive === 'true' || status === 'all') {
      if (status && status !== 'all') {
        query.status = status;
      }
    } else {
      query.status = status || 'active';
    }

    // Category filter
    if (category && category !== 'all') {
      query.category = normalizeCategorySlug(category);
    }
    const activeCategorySlugs = await Category.find({ isActive: true }).distinct('slug');
    if (category && category !== 'all') {
      if (!activeCategorySlugs.includes(query.category)) query._id = { $exists: false };
    } else {
      query.category = { $in: activeCategorySlugs };
    }

    // Collection filter
    if (collection) {
      if (collection === 'best-sellers' || collection === 'bestseller') {
        query['collections.isBestSeller'] = true;
      } else if (collection === 'new-arrivals' || collection === 'newarrival') {
        query.$and = [{ $or: [
          { 'collections.isNewArrival': true },
          { badge: 'New Arrival' },
          { tag: 'NEW ARRIVAL' }
        ] }];
      } else if (collection === 'featured' || collection === 'featured-designs') {
        query['collections.isFeatured'] = true;
      }
    }

    // Price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Size filter
    if (size) {
      const sizesArray = Array.isArray(size) ? size : size.split(',').map((s) => s.trim().toUpperCase());
      query.sizes = { $in: sizesArray };
    }

    // Colour filter
    if (colour) {
      query['colours.name'] = { $regex: new RegExp(colour, 'i') };
    }

    // Fabric filter
    if (fabric) {
      query.fabric = { $regex: new RegExp(fabric, 'i') };
    }

    // Occasion filter
    if (occasion) {
      const occArray = Array.isArray(occasion) ? occasion : occasion.split(',').map((o) => o.trim());
      query.occasion = { $in: occArray };
    }
    if (shopOccasion) {
      const occasionArray = Array.isArray(shopOccasion) ? shopOccasion : shopOccasion.split(',').map((value) => value.trim());
      query.shopByOccasions = { $in: occasionArray };
    }

    // Availability
    if (availability) {
      query.availability = availability;
    }

    // Minimum Discount %
    if (discount) {
      query.discountPercent = { $gte: Number(discount) };
    }

    // Search query
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { designer: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { productId: { $regex: search, $options: 'i' } },
        { fabric: { $regex: search, $options: 'i' } }
      ];
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sort === 'price-low') {
      sortOption = { price: 1 };
    } else if (sort === 'price-high') {
      sortOption = { price: -1 };
    } else if (sort === 'bestselling') {
      sortOption = { reviewsCount: -1, rating: -1 };
    } else if (sort === 'newest') {
      sortOption = { createdAt: -1 };
    } else if (sort === 'recommended') {
      sortOption = { rating: -1, price: -1 };
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      data: withSizeStocks(products)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all products for Admin panel with detailed stats & filters
// @route   GET /api/products/admin
exports.getAdminProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      collection,
      status,
      sort,
      page = 1,
      limit = 50
    } = req.query;

    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (category && category !== 'all') {
      query.category = normalizeCategorySlug(category);
    }

    if (collection && collection !== 'all') {
      if (collection === 'best-sellers') query['collections.isBestSeller'] = true;
      if (collection === 'new-arrivals') {
        query.$and = [{ $or: [
          { 'collections.isNewArrival': true },
          { badge: 'New Arrival' },
          { tag: 'NEW ARRIVAL' }
        ] }];
      }
      if (collection === 'featured') query['collections.isFeatured'] = true;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { designer: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { productId: { $regex: search, $options: 'i' } }
      ];
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sort === 'name-asc') sortOption = { name: 1 };
    else if (sort === 'price-low') sortOption = { price: 1 };
    else if (sort === 'price-high') sortOption = { price: -1 };
    else if (sort === 'oldest') sortOption = { createdAt: 1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [total, products, activeCount, inactiveCount, bestSellerCount, newArrivalCount, featuredCount] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query).sort(sortOption).skip(skip).limit(limitNum).lean(),
      Product.countDocuments({ status: 'active' }),
      Product.countDocuments({ status: 'inactive' }),
      Product.countDocuments({ 'collections.isBestSeller': true }),
      Product.countDocuments({ 'collections.isNewArrival': true }),
      Product.countDocuments({ 'collections.isFeatured': true })
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      stats: {
        totalProducts: activeCount + inactiveCount,
        active: activeCount,
        inactive: inactiveCount,
        bestSellers: bestSellerCount,
        newArrivals: newArrivalCount,
        featured: featuredCount
      },
      data: withSizeStocks(products)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID or productId
// @route   GET /api/products/:id
exports.getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let product = await Product.findOne({
      status: 'active',
      category: { $in: await Category.find({ isActive: true }).distinct('slug') },
      $or: [
        { productId: id },
        { slug: id.toLowerCase() }
      ]
    }).lean();

    if (!product && id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findOne({
        _id: id,
        status: 'active',
        category: { $in: await Category.find({ isActive: true }).distinct('slug') }
      }).lean();
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product not found with identifier '${id}'`
      });
    }

    res.status(200).json({
      success: true,
      data: withSizeStock(product)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by slug
// @route   GET /api/products/slug/:slug
exports.getProductBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cleanSlug = slug.toLowerCase().trim();

    const product = await Product.findOne({
      status: 'active',
      category: { $in: await Category.find({ isActive: true }).distinct('slug') },
      $or: [
        { slug: cleanSlug },
        { productId: cleanSlug }
      ]
    }).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product not found with slug '${slug}'`
      });
    }

    res.status(200).json({
      success: true,
      data: withSizeStock(product)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category products
// @route   GET /api/products/category/:categorySlug
exports.getCategoryProducts = async (req, res, next) => {
  try {
    const { categorySlug } = req.params;
    const normalized = normalizeCategorySlug(categorySlug);
    const categoryIsActive = await Category.exists({ slug: normalized, isActive: true });
    if (!categoryIsActive) return res.status(200).json({ success: true, count: 0, category: normalized, data: [] });

    const products = await Product.find({
      category: normalized,
      status: 'active'
    })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      category: normalized,
      data: withSizeStocks(products)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Best Sellers (with optional category filter)
// @route   GET /api/products/collections/best-sellers
exports.getBestSellers = async (req, res, next) => {
  try {
    const { category, limit = 20 } = req.query;
    const activeCategorySlugs = await Category.find({ isActive: true }).distinct('slug');
    const query = {
      'collections.isBestSeller': true,
      status: 'active',
      category: { $in: activeCategorySlugs }
    };

    if (category && category !== 'all') {
      const normalized = normalizeCategorySlug(category);
      if (activeCategorySlugs.includes(normalized)) query.category = normalized;
      else query._id = { $exists: false };
    }

    const products = await Product.find(query)
      .sort({ reviewsCount: -1, rating: -1, createdAt: -1 })
      .limit(parseInt(limit, 10))
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      data: withSizeStocks(products)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get New Arrivals
// @route   GET /api/products/collections/new-arrivals
exports.getNewArrivals = async (req, res, next) => {
  try {
    const { limit = 20 } = req.query;
    const products = await Product.find({
      $or: [
        { 'collections.isNewArrival': true },
        { badge: 'New Arrival' },
        { tag: 'NEW ARRIVAL' }
      ],
      status: 'active',
      category: { $in: await Category.find({ isActive: true }).distinct('slug') }
    })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit, 10))
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      data: withSizeStocks(products)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Featured Designs
// @route   GET /api/products/collections/featured
exports.getFeatured = async (req, res, next) => {
  try {
    const { limit = 20 } = req.query;
    const products = await Product.find({
      'collections.isFeatured': true,
      status: 'active',
      category: { $in: await Category.find({ isActive: true }).distinct('slug') }
    })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit, 10))
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      data: withSizeStocks(products)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get related products
// @route   GET /api/products/:id/related
exports.getRelatedProducts = async (req, res, next) => {
  try {
    const { id } = req.params;
    const limit = parseInt(req.query.limit, 10) || 8;

    const currentProduct = await Product.findOne({
      status: 'active',
      category: { $in: await Category.find({ isActive: true }).distinct('slug') },
      $or: [{ productId: id }, { slug: id.toLowerCase() }]
    }).lean();

    if (!currentProduct) {
      return res.status(404).json({
        success: false,
        error: 'Current product not found'
      });
    }

    const related = await Product.find({
      category: currentProduct.category,
      productId: { $ne: currentProduct.productId },
      status: 'active'
    })
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      count: related.length,
      data: withSizeStocks(related)
    });
  } catch (error) {
    next(error);
  }
};

// Helper: Slugify text
const generateSlug = (text) => {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// @desc    Create new product
// @route   POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!hasOnlyLocalProductImages(data)) return res.status(400).json({ success: false, error: 'Product images must use local app paths. Upload image files through the admin form.' });
    data.badge = normalizeProductBadge(data.badge !== undefined ? data.badge : data.tag);
    data.tag = data.badge ? data.badge.toUpperCase() : '';

    // Validation
    if (!data.name || !data.name.trim()) {
      return res.status(400).json({ success: false, error: 'Product name is required.' });
    }
    if (!data.category || !data.category.trim()) {
      return res.status(400).json({ success: false, error: 'Category selection is required.' });
    }

    // Pricing validation
    const sellingPrice = Number(data.price || data.pricing?.sellingPrice);
    const originalPrice = Number(data.originalPrice || data.pricing?.originalPrice || sellingPrice);

    if (isNaN(sellingPrice) || sellingPrice <= 0) {
      return res.status(400).json({ success: false, error: 'Selling price must be a valid positive number.' });
    }
    if (isNaN(originalPrice) || originalPrice <= 0) {
      return res.status(400).json({ success: false, error: 'Original price must be a valid positive number.' });
    }
    if (sellingPrice > originalPrice) {
      return res.status(400).json({ success: false, error: 'Selling price cannot exceed original price.' });
    }

    data.price = sellingPrice;
    data.originalPrice = originalPrice;
    data.shippingAmount = data.shippingAmount === undefined ? 0 : Number(data.shippingAmount);
    if (!Number.isFinite(data.shippingAmount) || data.shippingAmount < 0) {
      return res.status(400).json({ success: false, error: 'Shipping amount must be zero or a positive number.' });
    }
    if (data.sizeStock !== undefined) data.sizeStock = validateSizeStock(data.sizes || [], data.sizeStock);
    else data.sizeStock = (data.sizes || []).map((size) => ({ size, stock: Number(data.stock || 0) }));
    data.stock = data.sizeStock.reduce((sum, entry) => sum + entry.stock, 0);

    // Normalize category slug
    data.category = normalizeCategorySlug(data.category);

    // Look up category for title and ID
    const catDoc = await Category.findOne({ slug: data.category });
    if (catDoc) {
      data.categoryId = catDoc._id;
      data.categoryTitle = catDoc.title || catDoc.name;
    }

    // Auto-generate slug if not provided
    if (!data.slug || !data.slug.trim()) {
      data.slug = generateSlug(data.name);
    } else {
      data.slug = generateSlug(data.slug);
    }

    // Check slug uniqueness
    const existingSlug = await Product.findOne({ slug: data.slug });
    if (existingSlug) {
      data.slug = `${data.slug}-${Date.now().toString().slice(-4)}`;
    }

    // Auto-generate unique productId and SKU if not provided
    if (!data.productId || !data.productId.trim()) {
      data.productId = `kyraa-${data.category.slice(0, 3)}-${Date.now().toString().slice(-6)}`;
    }
    if (!data.sku || !data.sku.trim()) {
      data.sku = data.productId.toUpperCase();
    }
    data.sku = String(data.sku).trim().toUpperCase();
    const escapedSku = data.sku.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existingSku = await Product.findOne({ sku: { $regex: `^${escapedSku}$`, $options: 'i' } });
    if (existingSku) {
      return res.status(400).json({ success: false, error: `A product with SKU "${data.sku}" already exists.` });
    }

    // Check productId uniqueness
    const existingId = await Product.findOne({ productId: data.productId });
    if (existingId) {
      data.productId = `${data.productId}-${Date.now().toString().slice(-3)}`;
    }

    // Brand/designer sync
    if (data.brand && !data.designer) data.designer = data.brand;
    if (data.designer && !data.brand) data.brand = data.designer;

    // Collections defaults
    if (!data.collections) {
      data.collections = {
        isBestSeller: false,
        isNewArrival: false,
        isFeatured: false
      };
    } else {
      data.collections.isBestSeller = Boolean(data.collections.isBestSeller);
      data.collections.isNewArrival = Boolean(data.collections.isNewArrival);
      data.collections.isFeatured = Boolean(data.collections.isFeatured);
    }

    const product = await Product.create(data);
    await recordAdminStockEdit(null, product, 'admin-create');

    res.status(201).json({
      success: true,
      message: `Product '${product.name}' created successfully.`,
      data: withSizeStock(product.toObject ? product.toObject() : product)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = { ...req.body };
    if (!hasOnlyLocalProductImages(data)) return res.status(400).json({ success: false, error: 'Product images must use local app paths. Upload image files through the admin form.' });
    data.badge = normalizeProductBadge(Object.prototype.hasOwnProperty.call(data, 'badge') ? data.badge : data.tag);
    data.tag = data.badge ? data.badge.toUpperCase() : '';

    const product = await Product.findOne({
      $or: [
        { productId: id },
        { slug: id.toLowerCase() },
        ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])
      ]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product not found with identifier '${id}'`
      });
    }

    if (data.sizes !== undefined || data.sizeStock !== undefined) {
      const sizes = data.sizes !== undefined ? data.sizes : product.sizes;
      const entries = data.sizeStock !== undefined ? data.sizeStock : deriveSizeStock(product);
      data.sizeStock = validateSizeStock(sizes, entries);
      data.stock = data.sizeStock.reduce((sum, entry) => sum + entry.stock, 0);
    }

    if (data.sku !== undefined && String(data.sku).trim()) {
      data.sku = String(data.sku).trim().toUpperCase();
      const escapedSku = data.sku.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const existingSku = await Product.findOne({ sku: { $regex: `^${escapedSku}$`, $options: 'i' }, _id: { $ne: product._id } });
      if (existingSku) return res.status(400).json({ success: false, error: `A product with SKU "${data.sku}" already exists.` });
    }

    const previousLocalImages = [
      ...(product.images || []).map((image) => image.url),
      product.thumbnail, product.clothImage, product.hoverImage,
      ...(product.colours || []).map((colour) => colour.image)
    ].filter((url) => typeof url === 'string' && url.startsWith('/uploads/'));

    // Pricing validation if provided
    if (data.shippingAmount !== undefined) {
      data.shippingAmount = Number(data.shippingAmount);
      if (!Number.isFinite(data.shippingAmount) || data.shippingAmount < 0) {
        return res.status(400).json({ success: false, error: 'Shipping amount must be zero or a positive number.' });
      }
    }
    if (data.price !== undefined || data.originalPrice !== undefined) {
      const sellingPrice = Number(data.price !== undefined ? data.price : product.price);
      const originalPrice = Number(data.originalPrice !== undefined ? data.originalPrice : product.originalPrice);

      if (isNaN(sellingPrice) || sellingPrice <= 0) {
        return res.status(400).json({ success: false, error: 'Selling price must be a valid positive number.' });
      }
      if (isNaN(originalPrice) || originalPrice <= 0) {
        return res.status(400).json({ success: false, error: 'Original price must be a valid positive number.' });
      }
      if (sellingPrice > originalPrice) {
        return res.status(400).json({ success: false, error: 'Selling price cannot exceed original price.' });
      }

      data.price = sellingPrice;
      data.originalPrice = originalPrice;
    }

    // Slug check if changed
    if (data.slug && data.slug.trim()) {
      data.slug = generateSlug(data.slug);
      if (data.slug !== product.slug) {
        const existingSlug = await Product.findOne({ slug: data.slug, _id: { $ne: product._id } });
        if (existingSlug) {
          return res.status(400).json({ success: false, error: `Product slug '${data.slug}' is already taken.` });
        }
      }
    }

    // Normalize category slug if changed
    if (data.category && data.category.trim()) {
      data.category = normalizeCategorySlug(data.category);
      const catDoc = await Category.findOne({ slug: data.category });
      if (catDoc) {
        data.categoryId = catDoc._id;
        data.categoryTitle = catDoc.title || catDoc.name;
      }
    }

    // Brand/designer sync
    if (data.brand && !data.designer) data.designer = data.brand;
    if (data.designer && !data.brand) data.brand = data.designer;

    // Collections flags
    if (data.collections) {
      data.collections.isBestSeller = Boolean(data.collections.isBestSeller);
      data.collections.isNewArrival = Boolean(data.collections.isNewArrival);
      data.collections.isFeatured = Boolean(data.collections.isFeatured);
    }

    const previousStock = { _id: product._id, productId: product.productId, sizes: product.sizes, sizeStock: product.sizeStock, stock: product.stock };
    // Assign updates and save to trigger pre-save discount hooks
    Object.assign(product, data);
    await product.save();
    await recordAdminStockEdit(previousStock, product, 'admin-edit');
    const currentLocalImages = new Set([
      ...(product.images || []).map((image) => image.url),
      product.thumbnail, product.clothImage, product.hoverImage,
      ...(product.colours || []).map((colour) => colour.image)
    ]);
    for (const url of new Set(previousLocalImages)) if (!currentLocalImages.has(url)) await removeImage(url).catch(() => {});

    res.status(200).json({
      success: true,
      message: `Product '${product.name}' updated successfully.`,
      data: withSizeStock(product.toObject ? product.toObject() : product)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Patch product status (active/inactive)
// @route   PATCH /api/products/:id/status
exports.patchProductStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const product = await Product.findOne({
      $or: [
        { productId: id },
        { slug: id.toLowerCase() },
        ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])
      ]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product not found with identifier '${id}'`
      });
    }

    // Toggle if status not explicitly provided
    if (status) {
      product.status = status === 'active' ? 'active' : 'inactive';
    } else {
      product.status = product.status === 'active' ? 'inactive' : 'active';
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: `Product '${product.name}' is now ${product.status}.`,
      data: withSizeStock(product.toObject ? product.toObject() : product)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findOne({
      $or: [
        { productId: id },
        { slug: id.toLowerCase() },
        ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])
      ]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product not found with identifier '${id}'`
      });
    }

    // Safely cleanup product-specific Cloudinary images if publicId exists and starts with kyraastyle/products
    if (Array.isArray(product.images)) {
      for (const img of product.images) {
        if (img.publicId && img.publicId.startsWith('kyraastyle/products/')) {
          try {
            await deleteFromCloudinary(img.publicId);
          } catch (cloudErr) {
            console.warn(`[Cloudinary Cleanup] Could not delete image ${img.publicId}:`, cloudErr.message);
          }
        }
      }
    }

    for (const url of [
      ...(product.images || []).map((image) => image.url), product.thumbnail, product.clothImage, product.hoverImage,
      ...(product.colours || []).map((colour) => colour.image)
    ]) await removeImage(url).catch(() => {});

    await Product.findByIdAndDelete(product._id);

    res.status(200).json({
      success: true,
      message: `Product '${product.name}' (${product.productId}) was permanently deleted.`
    });
  } catch (error) {
    next(error);
  }
};
