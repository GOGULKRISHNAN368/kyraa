const HomepageSettings = require('../models/HomepageSettings');

const getHomepageSettings = async (req, res, next) => {
  try {
    const settings = await HomepageSettings.findOne({ key: 'homepage' }).lean();
    res.json({ success: true, data: { occasionImages: settings?.occasionImages || {} } });
  } catch (error) { next(error); }
};

const updateHomepageSettings = async (req, res, next) => {
  try {
    const allowed = ['celebrationSuits', 'bridesmaidCollective', 'shadesOfCelebration', 'wedding', 'reception', 'sangeet'];
    const source = req.body?.occasionImages || {};
    const occasionImages = Object.fromEntries(allowed.map((key) => {
      const image = typeof source[key] === 'string' ? source[key].trim() : '';
      return [key, image.startsWith('/') && !image.startsWith('//') && !image.includes('..') ? image : ''];
    }));
    const settings = await HomepageSettings.findOneAndUpdate(
      { key: 'homepage' }, { $set: { occasionImages } }, { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
    res.json({ success: true, data: { occasionImages: settings.occasionImages || {} } });
  } catch (error) { next(error); }
};

module.exports = { getHomepageSettings, updateHomepageSettings };
