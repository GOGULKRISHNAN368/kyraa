const express = require('express');
const { requireAuth } = require('../middleware/requireAuth');
const controller = require('../controllers/favoriteController');
const router = express.Router();
router.get('/', requireAuth, controller.listFavorites);
router.post('/', requireAuth, controller.addFavorite);
router.delete('/:productId', requireAuth, controller.removeFavorite);
module.exports = router;
