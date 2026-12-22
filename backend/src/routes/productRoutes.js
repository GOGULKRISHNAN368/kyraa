const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/requireAdmin');
const {
  getProducts,
  getAdminProducts,
  getProductById,
  getProductBySlug,
  getCategoryProducts,
  getBestSellers,
  getNewArrivals,
  getFeatured,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  patchProductStatus
} = require('../controllers/productController');

// Admin listing with full stats
router.get('/admin', requireAdmin, getAdminProducts);

// Collection endpoints
router.get('/collections/best-sellers', getBestSellers);
router.get('/collections/new-arrivals', getNewArrivals);
router.get('/collections/featured', getFeatured);

// Category products
router.get('/category/:categorySlug', getCategoryProducts);

// Slug endpoint
router.get('/slug/:slug', getProductBySlug);

// Root routes
router.route('/')
  .get(getProducts)
  .post(requireAdmin, createProduct);

// Single product routes
router.route('/:id')
  .get(requireAdmin, getProductById)
  .put(requireAdmin, updateProduct)
  .delete(requireAdmin, deleteProduct);

// Quick status toggle
router.patch('/:id/status', requireAdmin, patchProductStatus);

// Related products
router.get('/:id/related', getRelatedProducts);

module.exports = router;
