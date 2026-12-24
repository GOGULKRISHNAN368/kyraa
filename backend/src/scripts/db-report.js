const path = require('node:path');
const fs = require('node:fs/promises');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const database = mongoose.connection.db;
  const names = ['categories', 'products', 'users', 'orders', 'banners', 'coupons', 'diaries', 'bag_items', 'favorites', 'payments', 'auditlogs', 'stockmovements'];
  const collections = await database.listCollections({}, { nameOnly: true }).toArray();
  const existing = new Set(collections.map((collection) => collection.name));
  const counts = {};
  for (const name of names) counts[name] = existing.has(name) ? await database.collection(name).countDocuments({}) : 0;
  const root = path.resolve(process.env.UPLOADS_DIR || path.resolve(__dirname, '../../uploads'));
  const missingImages = [];
  for (const name of ['products', 'categories', 'banners', 'diaries']) {
    if (!existing.has(name)) continue;
    const cursor = database.collection(name).find({}, { projection: { _id: 1, name: 1, slug: 1, images: 1, image: 1, heroImage: 1, slots: 1, desktopImage: 1, mobileImage: 1 } });
    for await (const item of cursor) {
      const urls = [];
      const add = (value) => { if (typeof value === 'string' && value.startsWith('/uploads/')) urls.push(value); };
      add(item.heroImage); add(item.image?.url); add(item.desktopImage?.url); add(item.mobileImage?.url);
      for (const image of item.images || []) add(typeof image === 'string' ? image : image?.url);
      for (const slot of item.slots || []) add(slot.image);
      for (const url of urls) {
        const local = path.resolve(root, `.${url.slice('/uploads'.length)}`);
        if (!local.startsWith(`${root}${path.sep}`)) continue;
        try { await fs.access(local); } catch {
          const inGridFs = await database.collection('uploads.files').findOne({ filename: url.slice('/uploads/'.length) }, { projection: { _id: 1 } });
          if (!inGridFs) missingImages.push({ collection: name, id: String(item._id), label: item.name || item.slug || '', url });
        }
      }
    }
  }
  console.log(JSON.stringify({ database: mongoose.connection.name, counts, missingLocalImages: missingImages }, null, 2));
}

main().catch((error) => { console.error(`[DB report] ${error.name}: ${error.message}`); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });
