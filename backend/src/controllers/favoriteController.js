const Favorite = require('../models/Favorite');
const Product = require('../models/Product');
const Category = require('../models/Category');

exports.listFavorites = async (req, res, next) => {
  try { const activeCategories = await Category.find({ isActive: true }).distinct('slug'); const rows = await Favorite.find({ user: req.user._id }).populate({ path: 'product', match: { status: 'active', category: { $in: activeCategories } } }).lean(); return res.json({ success: true, data: rows.map((row) => row.product).filter(Boolean) }); }
  catch (error) { return next(error); }
};
exports.addFavorite = async (req, res, next) => {
  try { const product = await Product.findOne({ productId: String(req.body.productId || ''), status: 'active', category: { $in: await Category.find({ isActive: true }).distinct('slug') } }); if (!product) return res.status(404).json({ success: false, error: 'Active product not found.' }); await Favorite.updateOne({ user: req.user._id, product: product._id }, { $setOnInsert: { user: req.user._id, product: product._id } }, { upsert: true }); return res.status(201).json({ success: true, data: product }); }
  catch (error) { if (error.code === 11000) return res.status(200).json({ success: true }); return next(error); }
};
exports.removeFavorite = async (req, res, next) => {
  try { const product = await Product.findOne({ productId: String(req.params.productId || '') }).select('_id'); if (product) await Favorite.deleteOne({ user: req.user._id, product: product._id }); return res.json({ success: true }); }
  catch (error) { return next(error); }
};
