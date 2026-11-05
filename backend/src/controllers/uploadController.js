const { uploadToCloudinary, deleteFromCloudinary } = require('../services/cloudinaryService');
const fs = require('fs');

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

    const folder = req.body.folder || 'kyraastyle/products';
    const result = await uploadToCloudinary(req.file.path, folder);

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
    // Attempt cleanup if failed
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch { }
    }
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

