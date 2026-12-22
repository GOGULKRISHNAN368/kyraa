const express = require('express');
const router = express.Router();
const multer = require('multer');

const {
  getBanners,
  getAdminBanners,
  getBannerById,
  createBanner,
  updateBanner,
  patchBannerStatus,
  deleteBanner
} = require('../controllers/bannerController');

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
  .post(bannerUploadFields, createBanner);

// Admin route (all banners)
router.route('/admin')
  .get(getAdminBanners);

// Single banner operations
router.route('/:id')
  .get(getBannerById)
  .put(bannerUploadFields, updateBanner)
  .delete(deleteBanner);

// Status toggle
router.route('/:id/status')
  .patch(patchBannerStatus);

module.exports = router;

