const { uploadToCloudinary, deleteFromCloudinary } = require('../services/cloudinaryService');
const fs = require('fs');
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
    const folder = req.body.folder || `kyraastyle/products/${categorySlug}/${productSlug}`;

    const result = process.env.USE_CLOUDINARY_UPLOADS === 'true'
      ? await uploadToCloudinary(req.file.path, folder)
      : await storeLocalImage(req.file, 'products');

    // Clean up temporary local file
    try {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    } catch (cleanupErr) {
      console.warn('Temp upload file cleanup warning:', cleanupErr.message);
    }

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch { }
    }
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
    const folder = req.body.folder || `kyraastyle/products/${categorySlug}/${productSlug}`;

    const results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const uploaded = process.env.USE_CLOUDINARY_UPLOADS === 'true'
          ? await uploadToCloudinary(file.path, folder)
          : await storeLocalImage(file, 'products');
        results.push({
          url: uploaded.url,
          publicId: uploaded.publicId || '',
          position: i + 1,
          isPrimary: i === 0,
          alt: file.originalname.replace(/\.[^/.]+$/, '')
        });
      } finally {
        if (fs.existsSync(file.path)) {
          try {
            fs.unlinkSync(file.path);
          } catch { }
        }
      }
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
