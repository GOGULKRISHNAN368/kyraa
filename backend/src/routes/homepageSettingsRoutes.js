const express = require('express');
const { getHomepageSettings, updateHomepageSettings } = require('../controllers/homepageSettingsController');

const router = express.Router();
const { requireAdmin } = require('../middleware/requireAdmin');
router.get('/', getHomepageSettings);
router.put('/', requireAdmin, updateHomepageSettings);

module.exports = router;
