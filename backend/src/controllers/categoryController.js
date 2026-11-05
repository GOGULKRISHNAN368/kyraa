const Category = require('../models/Category');
const Product = require('../models/Product');

// @desc    Get all categories with item counts
// @route   GET /api/categories
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ title: 1 }).lean();

    // Dynamically attach live product counts if needed
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const countMap = {};
    counts.forEach((c) => {
      countMap[c._id] = c.count;
    });

    const result = categories.map((cat) => ({
      ...cat,
      itemCount: countMap[cat.slug] || cat.itemCount || 0
    }));

    res.status(200).json({
      success: true,
      count: result.length,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single category by slug
// @route   GET /api/categories/:slug
exports.getCategoryBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cleanSlug = slug.toLowerCase().trim();

    const category = await Category.findOne({ slug: cleanSlug }).lean();

    if (!category) {
      return res.status(404).json({
        success: false,
        error: `Category not found with slug '${slug}'`
      });
    }

    const count = await Product.countDocuments({ category: cleanSlug });

    res.status(200).json({
      success: true,
      data: {
        ...category,
        itemCount: count
      }
    });
  } catch (error) {
    next(error);
  }
};

