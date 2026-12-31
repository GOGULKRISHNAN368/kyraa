const express = require('express');
const router = express.Router();
const multer = require('multer');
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

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error('Only JPG, JPEG, PNG, and WEBP image files are allowed.'); error.statusCode = 415; cb(error, false);
  }
};

const upload = multer({
  storage: multer.memoryStorage(),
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
