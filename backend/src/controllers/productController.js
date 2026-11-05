const Product = require('../models/Product');

/**
 * Normalizes category slug variations (e.g., kurta-sets -> kurtas-sets)
 */
const normalizeCategorySlug = (slug) => {
  if (!slug) return '';
  const s = String(slug).toLowerCase().trim();
  if (s === 'kurta-sets' || s === 'kurtas' || s === 'kurta' || s === 'kurtas-sets') return 'kurtas-sets';
  if (s === 'lehenga' || s === 'lehengas') return 'lehengas';
  if (s === 'saree' || s === 'sarees') return 'sarees';
  if (s === 'gown' || s === 'gowns') return 'gowns';
  if (s === 'dress' || s === 'dresses') return 'dresses';
  if (s === 'sharara' || s === 'shararas' || s === 'sharara-sets' || s === 'shararas-sets') return 'sharara-sets';
  if (s === 'anarkali' || s === 'anarkalis') return 'anarkalis';
  if (s === 'indo-western' || s === 'indowestern') return 'indo-western';
  return s;
};

// @desc    Get all products with query filters, sorting, and pagination
// @route   GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      size,
      colour,
      fabric,
      occasion,
      availability,
      discount,
      search,
      sort,
      page = 1,
      limit = 50
    } = req.query;

    const query = {};

    // Category filter
    if (category) {
      query.category = normalizeCategorySlug(category);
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
        { designer: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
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
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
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
      data: products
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
      $or: [
        { productId: id },
        { slug: id.toLowerCase() }
      ]
    }).lean();

    if (!product && id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id).lean();
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product not found with identifier '${id}'`
      });
    }

    res.status(200).json({
      success: true,
      data: product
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
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get related products (same category, excluding current product)
// @route   GET /api/products/:id/related
exports.getRelatedProducts = async (req, res, next) => {
  try {
    const { id } = req.params;
    const limit = parseInt(req.query.limit, 10) || 8;

    const currentProduct = await Product.findOne({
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
      productId: { $ne: currentProduct.productId }
    })
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      count: related.length,
      data: related
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new product
// @route   POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({
      success: true,
      data: product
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
    const product = await Product.findOneAndUpdate(
      { $or: [{ productId: id }, { slug: id.toLowerCase() }] },
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product not found with identifier '${id}'`
      });
    }

    res.status(200).json({
      success: true,
      data: product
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
    const product = await Product.findOneAndDelete({
      $or: [{ productId: id }, { slug: id.toLowerCase() }]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product not found with identifier '${id}'`
      });
    }

    res.status(200).json({
      success: true,
      message: `Product '${product.name}' (${product.productId}) deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
};

