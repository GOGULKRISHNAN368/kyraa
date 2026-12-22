const mongoose = require('mongoose');

const HomepageSettingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'homepage' },
  occasionImages: { type: Map, of: String, default: {} },
  legacyOccasionImages: { type: Map, of: String, default: {} }
}, { timestamps: true });

module.exports = mongoose.model('HomepageSettings', HomepageSettingsSchema);
