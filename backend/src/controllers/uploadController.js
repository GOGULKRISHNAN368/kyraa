const { uploadToCloudinary, deleteFromCloudinary } = require('../services/cloudinaryService');
const { storeLocalImage } = require('../services/localImageStorage');

// @desc    Upload single image to Cloudinary
// @route   POST /api/upload
exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please provide an image file to upload.'
      });
    }

    const categorySlug = req.body.categorySlug || 'general';
    const productSlug = req.body.productSlug || 'misc';
    const result = await storeLocalImage(req.file, 'products');

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload multiple images to Cloudinary
// @route   POST /api/upload/multiple
exports.uploadMultipleImages = async (req, res, next) => {
  try {
    const files = req.files || [];
    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please select one or more images to upload.'
      });
    }

    const categorySlug = req.body.categorySlug || 'general';
    const productSlug = req.body.productSlug || 'misc';
    const results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const uploaded = await storeLocalImage(file, 'products');
      results.push({
        url: uploaded.url,
        publicId: uploaded.publicId || '',
        position: i + 1,
        isPrimary: i === 0,
        alt: file.originalname.replace(/\.[^/.]+$/, '')
      });
    }

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete image from Cloudinary by publicId
// @route   DELETE /api/upload/:publicId
exports.deleteImage = async (req, res, next) => {
  try {
    const { publicId } = req.params;
    const result = await deleteFromCloudinary(publicId);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
