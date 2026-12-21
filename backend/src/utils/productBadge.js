const PRODUCT_BADGES = require('../../../shared/productBadges.json');

const normalizeProductBadge = (value) => {
  if (value === undefined || value === null) return '';
  const input = String(value).trim();
  if (!input || input.toLowerCase() === 'none') return '';

  const badge = PRODUCT_BADGES.find((option) => option.toLowerCase() === input.toLowerCase());
  if (!badge) {
    const error = new Error(`Unknown product badge '${input}'. Choose None or a supported badge.`);
    error.statusCode = 400;
    throw error;
  }
  return badge;
};

module.exports = { PRODUCT_BADGES, normalizeProductBadge };
