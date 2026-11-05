const express = require('express');
const router = express.Router();
const {
  getCategories,
  getCategoryBySlug
} = require('../controllers/categoryController');

router.route('/')
  .get(getCategories);

router.route('/:slug')
  .get(getCategoryBySlug);

module.exports = router;

