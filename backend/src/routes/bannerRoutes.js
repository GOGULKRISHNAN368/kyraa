const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAdmin } = require('../middleware/requireAdmin');

const {
  getBanners,
  getAdminBanners,
  getBannerById,
  createBanner,
  updateBanner,
  patchBannerStatus,
  deleteBanner
} = require('../controllers/bannerController');

// Ensure temporary uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer disk storage for temporary banner files before Cloudinary upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'banner-' + uniqueSuffix + ext);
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
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB max for high-res hero banners
  fileFilter
});

const bannerUploadFields = upload.fields([
  { name: 'desktopImage', maxCount: 1 },
  { name: 'mobileImage', maxCount: 1 }
]);

// Public route (active banners ordered by displayOrder)
router.route('/')
  .get(getBanners)
  .post(requireAdmin, bannerUploadFields, createBanner);

// Admin route (all banners)
router.route('/admin')
  .get(requireAdmin, getAdminBanners);

// Single banner operations
router.route('/:id')
  .get(requireAdmin, getBannerById)
  .put(requireAdmin, bannerUploadFields, updateBanner)
  .delete(requireAdmin, deleteBanner);

// Status toggle
router.route('/:id/status')
  .patch(requireAdmin, patchBannerStatus);

module.exports = router;

