const path = require('node:path');
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Diary = require('../models/Diary');
const Product = require('../models/Product');
const Category = require('../models/Category');

const posts = [
  { key: 'seed-priya-dharshini', name: 'Priya Dharshini', initials: 'PD', followers: 3645, extraCount: 31, likes: 1812, captionTitle: 'Chic Tops | Casual Wear', caption: 'Fresh, easy tops for brunch, college and city days.', commentsCount: 64, timeAgo: '3 DAYS AGO' },
  { key: 'seed-kavya-lakshmi', name: 'Kavya Lakshmi', initials: 'KL', followers: 3084, extraCount: 27, likes: 1248, captionTitle: 'Festive Glow | Ethnic Wear', caption: 'Comfortable for festive evenings and family functions.', commentsCount: 48, timeAgo: '2 HOURS AGO' },
  { key: 'seed-meenakshi-sundaram', name: 'Meenakshi Sundaram', initials: 'MS', followers: 2716, extraCount: 24, likes: 986, captionTitle: 'Everyday Chic | Kurta Sets', caption: 'Light, easy outfits for office and casual days.', commentsCount: 31, timeAgo: '5 HOURS AGO' },
  { key: 'seed-thenmozhi-rajan', name: 'Thenmozhi Rajan', initials: 'TR', followers: 4152, extraCount: 25, likes: 2031, captionTitle: 'Evening Elegance | Salwar Suits', caption: 'Statement sets for receptions and festive nights.', commentsCount: 72, timeAgo: '1 DAY AGO' },
  { key: 'seed-aarthi-karthik', name: 'Aarthi Karthik', initials: 'AK', followers: 1978, extraCount: 27, likes: 1574, captionTitle: 'Sparkle in Style | Saree', caption: 'Rich drapes for weddings, cocktails and evening receptions.', commentsCount: 56, timeAgo: '2 DAYS AGO' }
];

function interleave(products, categories, limit) {
  const queues = categories.map(category => products.filter(product => product.category === category.slug));
  const result = [];
  for (let index = 0; result.length < limit; index += 1) {
    let found = false;
    for (const queue of queues) { if (queue[index]) { result.push(queue[index]); found = true; if (result.length === limit) break; } }
    if (!found) break;
  }
  return result;
}

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000, autoIndex: false });
  const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1, _id: 1 }).lean();
  const activeSlugs = new Set(categories.map(category => category.slug));
  const products = await Product.find({ status: 'active', category: { $in: [...activeSlugs] } }).sort({ createdAt: -1, _id: 1 }).lean();
  const chosen = interleave(products, categories, posts.length * 4);
  const existing = await Diary.find({ seedKey: { $in: posts.map(post => post.key) } }).select('seedKey').lean();
  const existingKeys = new Set(existing.map(row => row.seedKey));
  const imageSlots = chosen.map(product => product.images?.find(image => image.isPrimary)?.url || product.images?.[0]?.url || '');
  const missing = imageSlots.map((url, index) => ({ index, url: url || '(empty)' })).filter(item => !item.url.startsWith('/uploads/'));
  const report = { mode: process.argv.includes('--apply') ? 'apply' : 'dry-run', activeCategories: categories.length, activeProducts: products.length, selectedProductImages: imageSlots.length, posts: posts.map((post, index) => ({ seedKey: post.key, author: post.name, order: index, status: existingKeys.has(post.key) ? 'already exists; skip' : 'would create' })), missingLocalImageSlots: missing.length };
  console.log(JSON.stringify(report, null, 2));
  if (!process.argv.includes('--apply')) return;
  if (chosen.length < posts.length * 4 || missing.length) throw new Error(`Seed stopped; ${missing.length} source images are missing or non-local.`);

  const before = await Diary.find({}).lean();
  const backupDir = path.resolve(__dirname, '../../../backups');
  await fs.mkdir(backupDir, { recursive: true });
  const backupName = `diaries-before-seed-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  const backupPath = path.join(backupDir, backupName);
  await fs.writeFile(backupPath, JSON.stringify(before, null, 2), { flag: 'wx' });
  const backedUpCount = await Diary.countDocuments({});
  if (backedUpCount !== before.length) throw new Error(`Backup count check failed (${before.length} exported; ${backedUpCount} in database). No diary records were added.`);

  const uploadRoot = path.resolve(__dirname, '../../uploads');
  const directory = path.join(uploadRoot, 'diaries');
  await fs.mkdir(directory, { recursive: true });
  const results = [];
  for (let index = 0; index < posts.length; index += 1) {
    const post = posts[index];
    if (existingKeys.has(post.key)) { results.push({ seedKey: post.key, result: 'skipped-existing' }); continue; }
    const slots = [];
    for (let slotIndex = 0; slotIndex < 4; slotIndex += 1) {
      const sourceUrl = imageSlots[index * 4 + slotIndex];
      const sourcePath = path.resolve(uploadRoot, `.${sourceUrl.slice('/uploads'.length)}`);
      if (!sourcePath.startsWith(`${uploadRoot}${path.sep}`)) throw new Error('A product image path escaped the upload directory.');
      const extension = path.extname(sourcePath).toLowerCase() || '.jpg';
      const filename = `${crypto.randomUUID()}${extension}`;
      const target = path.join(directory, filename);
      await fs.copyFile(sourcePath, target, require('node:fs').constants.COPYFILE_EXCL);
      const stat = await fs.stat(target);
      if (stat.size === 0) throw new Error(`Copied image verification failed for ${post.key}, slot ${slotIndex + 1}.`);
      slots.push({ position: slotIndex + 1, image: `/uploads/diaries/${filename}`, alt: post.name });
    }
    await Diary.create({ slots, isPublished: true, isDeleted: false, order: index, seedKey: post.key, authorName: post.name, authorInitials: post.initials, verified: true, followers: post.followers, likes: post.likes, captionTitle: post.captionTitle, caption: post.caption, commentsCount: post.commentsCount, timeAgo: post.timeAgo, extraCount: post.extraCount });
    results.push({ seedKey: post.key, result: 'created' });
  }
  console.log(JSON.stringify({ backupFile: backupName, backedUpDiaryCount: before.length, results, finalDiaryCount: await Diary.countDocuments({}) }, null, 2));
}

run().catch(error => { console.error(`[Diary seed] ${error.name || 'Error'}: ${error.message}`); process.exitCode = 1; }).finally(async () => { await mongoose.disconnect(); });
