const express = require('express');
const { getHomepageSettings, updateHomepageSettings } = require('../controllers/homepageSettingsController');

const router = express.Router();
router.get('/', getHomepageSettings);
router.put('/', updateHomepageSettings);

module.exports = router;
