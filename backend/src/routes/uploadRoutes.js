const express = require('express');
const router = express.Router();
const multer = require('multer');
const { requireAdmin } = require('../middleware/requireAdmin');
const { uploadImage, uploadMultipleImages, deleteImage } = require('../controllers/uploadController');

// File filter (images only, max 10MB)
const fileFilter = (req, file, cb) => {
  if (['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error('Only JPG, PNG and WEBP images are allowed.'); error.statusCode = 415; cb(error, false);
  }
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter
});

router.post('/', requireAdmin, upload.single('image'), uploadImage);
router.post('/multiple', requireAdmin, upload.array('images', 12), uploadMultipleImages);
router.delete('/:publicId', requireAdmin, deleteImage);

module.exports = router;
