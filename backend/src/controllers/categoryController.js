const path = require('path');
const fs = require('fs');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { uploadToCloudinary, deleteFromCloudinary } = require('../services/cloudinaryService');
const { storeLocalImage, removeLocalImage } = require('../services/localImageStorage');
const { createCategoryRecord } = require('../services/categoryAdmin');

// Helper to generate slug from name
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

// @desc    Get all active categories for public store (ordered by displayOrder)
// @route   GET /api/categories
exports.getCategories = async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, max-age=0');
    const categories = await Category.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    // Attach dynamic live product counts
    const counts = await Product.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const countMap = {};
    counts.forEach((c) => {
      countMap[c._id] = c.count;
    });

    const result = categories.map((cat) => ({
      ...cat,
      name: cat.name || cat.title,
      title: cat.name || cat.title,
      heroImage: cat.image?.url || cat.heroImage || '',
      itemCount: countMap[cat.slug] || 0,
      productCount: countMap[cat.slug] || 0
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

// @desc    Get all categories for admin (including inactive, with product counts)
// @route   GET /api/categories/admin
exports.getAdminCategories = async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, max-age=0');
    const categories = await Category.find()
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    // Attach dynamic live product counts
    const counts = await Product.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const countMap = {};
    counts.forEach((c) => {
      countMap[c._id] = c.count;
    });

    const result = categories.map((cat) => ({
      ...cat,
      name: cat.name || cat.title,
      title: cat.name || cat.title,
      heroImage: cat.image?.url || cat.heroImage || '',
      itemCount: countMap[cat.slug] ?? 0,
      productCount: countMap[cat.slug] ?? 0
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

// @desc    Get single category by ID or slug
// @route   GET /api/categories/:id
exports.getCategoryByIdOrSlug = async (req, res, next) => {
  try {
    const { id } = req.params;
    let category = null;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      category = await Category.findById(id).lean();
    }
    if (!category) {
      category = await Category.findOne({ slug: id.toLowerCase().trim() }).lean();
    }

    if (!category) {
      return res.status(404).json({
        success: false,
        error: `Category not found with identifier '${id}'`
      });
    }

    if (!category.isActive) {
      return res.status(404).json({ success: false, error: 'Active category not found.' });
    }

    const productCount = await Product.countDocuments({ category: category.slug, status: 'active' });

    res.status(200).json({
      success: true,
      data: {
        ...category,
        name: category.name || category.title,
        title: category.name || category.title,
        heroImage: category.image?.url || category.heroImage || '',
        itemCount: productCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new category with Cloudinary image upload
// @route   POST /api/categories
exports.createCategory = async (req, res, next) => {
  let uploadedCloudinary = null;
  let uploadedLocal = null;
  let tempFilePath = null;

  try {
    const { name, title, description, displayOrder, isActive } = req.body;
    let { slug } = req.body;

    const categoryName = (name || title || '').trim();
    if (!categoryName) {
      if (req.file?.path) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        error: 'Category name is required'
      });
    }

    // Auto-generate or sanitize slug
    slug = slug ? generateSlug(slug) : generateSlug(categoryName);
    if (!slug) {
      slug = generateSlug(categoryName);
    }

    // Check duplicate slug
    const existing = await Category.findOne({ slug });
    if (existing) {
      if (req.file?.path) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        error: `A category with slug '${slug}' already exists. Please choose a different name or slug.`
      });
    }

    if (req.file) {
      tempFilePath = req.file.path || null;
      const useCloudinary = false;
      if (useCloudinary) uploadedCloudinary = await uploadToCloudinary(tempFilePath, 'kyraastyle/categories');
      else uploadedLocal = await storeLocalImage(req.file, 'categories');
    }

    // Remove local temporary file
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      fs.unlinkSync(tempFilePath);
      tempFilePath = null;
    }

    // Construct Category Document
    const savedCategory = await createCategoryRecord(Category, {
      name: categoryName,
      title: categoryName,
      slug,
      description: (description || '').trim(),
      image: {
        url: uploadedCloudinary?.url || uploadedLocal?.url || '',
        publicId: uploadedCloudinary?.publicId || '',
        alt: `${categoryName} category image`
      },
      heroImage: uploadedCloudinary?.url || uploadedLocal?.url || '',
      displayOrder: displayOrder !== undefined && displayOrder !== '' ? Number(displayOrder) : undefined,
      isActive: isActive === 'true' || isActive === true || isActive === undefined
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: savedCategory
    });
  } catch (error) {
    // If saving in MongoDB fails after Cloudinary upload, remove orphaned Cloudinary file
    if (uploadedCloudinary && uploadedCloudinary.publicId) {
      try {
        await deleteFromCloudinary(uploadedCloudinary.publicId);
      } catch (cleanErr) {
        console.warn('Failed to clean up orphaned Cloudinary image:', cleanErr.message);
      }
    }
    if (uploadedLocal?.url) await removeLocalImage(uploadedLocal.url).catch(() => {});
    // Clean up local temp file if still on disk
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch (e) {}
    }

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'A category with this name or slug already exists'
      });
    }
    next(error);
  }
};

// @desc    Update category (with optional new image upload)
// @route   PUT /api/categories/:id
exports.updateCategory = async (req, res, next) => {
  let uploadedCloudinary = null;
  let uploadedLocal = null;
  let replacedLocalUrl = '';
  let tempFilePath = null;

  try {
    const { id } = req.params;
    let category = null;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      category = await Category.findById(id);
    }
    if (!category) {
      category = await Category.findOne({ slug: id.toLowerCase().trim() });
    }

    if (!category) {
      if (req.file?.path) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        error: `Category not found with identifier '${id}'`
      });
    }

    const { name, title, description, displayOrder, isActive } = req.body;
    let { slug } = req.body;
    const previousSlug = category.slug;

    const previousName = category.name || category.title;
    if (name || title) {
      const categoryName = (name || title).trim();
      category.name = categoryName;
      category.title = categoryName;
      if (!slug && categoryName !== previousName) {
        const generatedSlug = generateSlug(categoryName);
        const existing = await Category.findOne({ slug: generatedSlug, _id: { $ne: category._id } });
        if (existing) return res.status(400).json({ success: false, error: `Slug '${generatedSlug}' is already in use by another category.` });
        category.slug = generatedSlug;
      }
    }

    if (description !== undefined) {
      category.description = description.trim();
    }

    if (displayOrder !== undefined) {
      category.displayOrder = Number(displayOrder);
    }

    if (isActive !== undefined) {
      category.isActive = isActive === 'true' || isActive === true;
    }

    // Check slug change
    if (slug) {
      const cleanSlug = generateSlug(slug);
      if (cleanSlug !== category.slug) {
        const existing = await Category.findOne({ slug: cleanSlug, _id: { $ne: category._id } });
        if (existing) {
          if (req.file?.path) fs.unlinkSync(req.file.path);
          return res.status(400).json({
            success: false,
            error: `Slug '${cleanSlug}' is already in use by another category.`
          });
        }
        category.slug = cleanSlug;
      }
    }

    // If new image uploaded
    if (req.file) {
      tempFilePath = req.file.path || null;
      replacedLocalUrl = category.image?.url || category.heroImage || '';
      const useCloudinary = false;
      if (useCloudinary) uploadedCloudinary = await uploadToCloudinary(tempFilePath, 'kyraastyle/categories');
      else uploadedLocal = await storeLocalImage(req.file, 'categories');

      if (tempFilePath && fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
        tempFilePath = null;
      }

      // If old image had a Cloudinary publicId, delete old image from Cloudinary
      const oldPublicId = category.image?.publicId;
      if (uploadedCloudinary && oldPublicId && oldPublicId !== uploadedCloudinary.publicId) {
        try {
          await deleteFromCloudinary(oldPublicId);
        } catch (delErr) {
          console.warn('Could not delete old image from Cloudinary:', delErr.message);
        }
      }

      category.image = {
        url: uploadedCloudinary?.url || uploadedLocal.url,
        publicId: uploadedCloudinary?.publicId || '',
        alt: `${category.name} category image`,
        legacyImageUrl: category.image?.legacyImageUrl || replacedLocalUrl
      };
      category.heroImage = uploadedCloudinary?.url || uploadedLocal.url;
    }

    const updatedCategory = await category.save();
    if (category.slug !== previousSlug) {
      await Product.updateMany(
        { $or: [{ category: previousSlug }, { categoryId: category._id }] },
        { $set: { category: category.slug, categoryId: category._id, categoryTitle: category.name || category.title } }
      );
    }
    if (uploadedLocal?.url && replacedLocalUrl !== uploadedLocal.url) await removeLocalImage(replacedLocalUrl).catch(() => {});

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: updatedCategory
    });
  } catch (error) {
    if (uploadedCloudinary && uploadedCloudinary.publicId) {
      try {
        await deleteFromCloudinary(uploadedCloudinary.publicId);
      } catch (e) {}
    }
    if (uploadedLocal?.url) await removeLocalImage(uploadedLocal.url).catch(() => {});
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch (e) {}
    }
    next(error);
  }
};

// @desc    Toggle category active/inactive status
// @route   PATCH /api/categories/:id/status
exports.patchCategoryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    let category = null;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      category = await Category.findById(id);
    }
    if (!category) {
      category = await Category.findOne({ slug: id.toLowerCase().trim() });
    }

    if (!category) {
      return res.status(404).json({
        success: false,
        error: `Category not found with identifier '${id}'`
      });
    }

    let nextStatus;
    if (req.body.isActive !== undefined) {
      nextStatus = req.body.isActive === 'true' || req.body.isActive === true;
    } else {
      nextStatus = !category.isActive;
    }

    category.isActive = nextStatus;
    await category.save();

    res.status(200).json({
      success: true,
      message: `Category is now ${nextStatus ? 'Active' : 'Inactive'}`,
      data: category
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category (safely prevents deleting if products are associated)
// @route   DELETE /api/categories/:id
exports.deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    let category = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      category = await Category.findById(id);
    }
    if (!category) {
      category = await Category.findOne({ slug: id.toLowerCase().trim() });
    }

    if (!category) {
      return res.status(404).json({
        success: false,
        error: `Category not found with identifier '${id}'`
      });
    }

    // Check if products are associated with this category
    const associatedProductCount = await Product.countDocuments({ category: category.slug });

    if (associatedProductCount > 0) {
      return res.status(400).json({
        success: false,
        hasProducts: true,
        productCount: associatedProductCount,
        error: `Cannot delete category '${category.name}' because ${associatedProductCount} product(s) are currently associated with it. Please reassign or delete the associated products first, or deactivate this category instead.`
      });
    }

    // Delete image from Cloudinary if publicId exists
    if (category.image?.publicId) {
      try {
        await deleteFromCloudinary(category.image.publicId);
      } catch (cErr) {
        console.warn('Could not delete Cloudinary image on category delete:', cErr.message);
      }
    }
    await removeLocalImage(category.image?.url).catch(() => {});
    if (category.heroImage !== category.image?.url) await removeLocalImage(category.heroImage).catch(() => {});

    await Category.deleteOne({ _id: category._id });

    res.status(200).json({
      success: true,
      message: `Category '${category.name}' deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
};
