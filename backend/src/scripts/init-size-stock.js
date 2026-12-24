require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const apply = process.argv.includes('--apply');

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
  await mongoose.connect(process.env.MONGODB_URI);
  const cursor = Product.find({ $or: [{ sizeStock: { $exists: false } }, { sizeStock: { $size: 0 } }] }).select('productId name sizes stock').lean().cursor();
  let count = 0;
  for await (const product of cursor) {
    const sizeStock = (product.sizes || []).map((size) => ({ size, stock: Number(product.stock || 0) }));
    count += 1;
    if (apply) await Product.updateOne({ _id: product._id, $or: [{ sizeStock: { $exists: false } }, { sizeStock: { $size: 0 } }] }, { $set: { sizeStock } });
  }
  console.log(`${apply ? 'Applied' : 'Dry run:'} ${count} product(s) ${apply ? 'updated' : 'would receive derived per-size defaults'}.`);
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });
