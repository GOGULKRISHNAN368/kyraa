const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAdmin } = require('../middleware/requireAdmin');

const {
  getCategories,
  getAdminCategories,
  getCategoryByIdOrSlug,
  createCategory,
  updateCategory,
  patchCategoryStatus,
  deleteCategory
} = require('../controllers/categoryController');

// Ensure temporary uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer disk storage for temporary category image upload before Cloudinary
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'cat-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, JPEG, PNG, and WEBP image files are allowed!'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter
});

// Public store categories (active only, sorted by displayOrder)
router.route('/')
  .get(getCategories)
  .post(requireAdmin, upload.single('image'), createCategory);

// Admin route (all categories including inactive)
router.route('/admin')
  .get(requireAdmin, getAdminCategories);

// Single category operations
router.route('/:id')
  .get(getCategoryByIdOrSlug)
  .put(requireAdmin, upload.single('image'), updateCategory)
  .delete(requireAdmin, deleteCategory);

// Status toggle
router.route('/:id/status')
  .patch(requireAdmin, patchCategoryStatus);

module.exports = router;
