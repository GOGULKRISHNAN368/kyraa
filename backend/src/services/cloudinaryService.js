const cloudinary = require('../config/cloudinary');
const fs = require('fs');

/**
 * Upload a local file path or buffer to Cloudinary
 * @param {string} filePath - Absolute path to file or remote URL
 * @param {string} folder - Destination folder on Cloudinary
 * @param {string} publicId - Optional explicit public ID
 */
const uploadToCloudinary = async (filePath, folder = 'kyraastyle/products', publicId = null) => {
  const options = {
    folder,
    use_filename: true,
    unique_filename: true,
    resource_type: 'image',
    quality: 'auto:good',
    fetch_format: 'auto'
  };

  if (publicId) {
    options.public_id = publicId;
  }

  const result = await cloudinary.uploader.upload(filePath, options);
  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format
  };
};

/**
 * Delete an image by its publicId
 * @param {string} publicId
 */
const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return null;
  return await cloudinary.uploader.destroy(publicId);
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary
};

