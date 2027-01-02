const express = require('express');
const { getHomepageSettings, updateHomepageSettings } = require('../controllers/homepageSettingsController');
const { requireAdmin } = require('../middleware/requireAdmin');

const router = express.Router();
router.get('/', getHomepageSettings);
router.put('/', requireAdmin, updateHomepageSettings);

module.exports = router;
