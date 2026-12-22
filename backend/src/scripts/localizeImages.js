const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');

const root = path.resolve(__dirname, '../../..');
const uploads = path.join(root, 'backend', 'uploads');
const collections = ['categories', 'products', 'banners', 'homepagesettings'];
const isRemote = (value) => typeof value === 'string' && /^https?:\/\//i.test(value);
const isCloudinary = (value) => isRemote(value) && /(^|\.)res\.cloudinary\.com\//i.test(value);
const extFor = (mime) => ({ 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[mime] || '');

function readImageDimensions(buffer, mime) {
  if (mime === 'image/png' && buffer.length >= 24) return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  if (mime === 'image/webp' && buffer.length >= 30) {
    const kind = buffer.toString('ascii', 12, 16);
    if (kind === 'VP8X') return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    if (kind === 'VP8L' && buffer[20] === 0x2f) return { width: 1 + (((buffer[22] & 0x3f) << 8) | buffer[21]), height: 1 + (((buffer[24] & 0x0f) << 10) | (buffer[23] << 2) | ((buffer[22] & 0xc0) >> 6)) };
    if (kind === 'VP8 ' && buffer.length >= 30) return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
  }
  if (mime === 'image/jpeg' && buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) { offset += 1; continue; }
      const marker = buffer[offset + 1]; const length = buffer.readUInt16BE(offset + 2);
      if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
      if (length < 2) break;
      offset += length + 2;
    }
  }
  return null;
}

async function fetchVerified(url) {
  const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const mime = String(response.headers.get('content-type') || '').split(';')[0].toLowerCase();
  const extension = extFor(mime);
  if (!extension) throw new Error(`Unsupported image type: ${mime || 'unknown'}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (!buffer.length) throw new Error('Downloaded file is empty');
  const validMagic = mime === 'image/jpeg' ? buffer[0] === 0xff && buffer[1] === 0xd8
    : mime === 'image/png' ? buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
      : buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (!validMagic) throw new Error('Image content does not match its file type');
  const dimensions = readImageDimensions(buffer, mime);
  if (!dimensions?.width || !dimensions?.height) throw new Error('Image dimensions could not be read');
  return { buffer, extension, dimensions, bytes: buffer.length };
}

const remote = (value) => isRemote(value) && !String(value).startsWith('/uploads/');

async function main() {
  const apply = process.argv.includes('--apply');
  const backupOnly = process.argv.includes('--backup');
  const backupArgIndex = process.argv.indexOf('--backup-dir');
  const backupDirArg = backupArgIndex >= 0 ? process.argv[backupArgIndex + 1] : '';
  if (apply && !backupDirArg) throw new Error('--apply requires --backup-dir pointing to a verified backup folder.');
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;

  if (backupOnly) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const dir = path.resolve(root, 'backups', stamp);
    await fs.mkdir(dir, { recursive: true });
    const counts = {};
    for (const name of collections) {
      const collection = db.collection(name);
      const before = await collection.countDocuments({});
      const docs = await collection.find({}).toArray();
      if (docs.length !== before) throw new Error(`Backup count mismatch for ${name}: expected ${before}, exported ${docs.length}`);
      await fs.writeFile(path.join(dir, `${name}.json`), JSON.stringify(docs, null, 2), 'utf8');
      const after = await collection.countDocuments({});
      if (after !== before) throw new Error(`Database count changed while backing up ${name}.`);
      counts[name] = before;
    }
    await fs.writeFile(path.join(dir, 'manifest.json'), JSON.stringify({ createdAt: new Date().toISOString(), counts }, null, 2));
    console.log(JSON.stringify({ backup: path.relative(root, dir), counts }));
    return;
  }

  const backupDir = backupDirArg ? path.resolve(backupDirArg) : '';
  if (apply) {
    const manifest = JSON.parse(await fs.readFile(path.join(backupDir, 'manifest.json'), 'utf8'));
    for (const name of collections) {
      const current = await db.collection(name).countDocuments({});
      if (current !== manifest.counts?.[name]) throw new Error(`Backup verification failed for ${name}; expected ${manifest.counts?.[name]}, found ${current}. No changes applied.`);
      const saved = JSON.parse(await fs.readFile(path.join(backupDir, `${name}.json`), 'utf8'));
      if (saved.length !== current) throw new Error(`Backup file count mismatch for ${name}. No changes applied.`);
    }
  }

  const plans = []; const errors = []; const matched = new Map();
  const add = (collection, doc, field, url, folder, legacyField) => { if (remote(url)) plans.push({ collection, id: doc._id, label: doc.name || doc.title || String(doc._id), field, url, folder, legacyField }); };
  const categoryDocs = await db.collection('categories').find({}).toArray();
  const productDocs = await db.collection('products').find({}).toArray();
  const bannerDocs = await db.collection('banners').find({}).toArray();
  const settingsDocs = await db.collection('homepagesettings').find({}).toArray();
  for (const doc of categoryDocs) { add('categories', doc, 'image.url', doc.image?.url || '', 'categories', 'image.legacyImageUrl'); add('categories', doc, 'heroImage', doc.heroImage || '', 'categories', 'legacyImageUrl'); }
  for (const doc of productDocs) {
    (doc.images || []).forEach((image, index) => add('products', doc, `images.${index}.url`, image?.url || '', 'products', `images.${index}.legacyImageUrl`));
    for (const field of ['thumbnail','clothImage','hoverImage']) add('products', doc, field, doc[field] || '', 'products', `legacyImageUrls.${field}`);
    (doc.colours || []).forEach((colour, index) => add('products', doc, `colours.${index}.image`, colour?.image || '', 'products', `legacyImageUrls.colours.${index}`));
  }
  for (const doc of bannerDocs) { add('banners', doc, 'desktopImage.url', doc.desktopImage?.url || '', 'banners', 'desktopImage.legacyImageUrl'); add('banners', doc, 'mobileImage.url', doc.mobileImage?.url || '', 'banners', 'mobileImage.legacyImageUrl'); }
  for (const doc of settingsDocs) for (const [key, value] of Object.entries(doc.occasionImages || {})) add('homepagesettings', doc, `occasionImages.${key}`, value, 'categories', `legacyOccasionImages.${key}`);

  const results = await Promise.all(plans.map(async (item) => {
    try {
      if (!matched.has(item.url)) matched.set(item.url, await fetchVerified(item.url));
      return { ...item, verified: true, bytes: matched.get(item.url).bytes };
    } catch (error) {
      const failure = { collection: item.collection, id: String(item.id), name: item.label, url: item.url, reason: error.message };
      errors.push(failure); return { ...item, verified: false, reason: error.message };
    }
  }));
  const verified = results.filter((item) => item.verified);
  console.log(JSON.stringify({ mode: apply ? 'apply' : 'dry-run', remoteImages: plans.length, verified: verified.length, failed: errors.length, backup: backupDir ? path.relative(root, backupDir) : null }, null, 2));
  if (!apply) return;

  const savedPaths = new Map();
  const updates = new Map();
  for (const item of verified) {
    const cacheKey = `${item.folder}:${item.url}`;
    if (!savedPaths.has(cacheKey)) {
      const data = matched.get(item.url); const filename = `${crypto.randomUUID()}${data.extension}`;
      const dir = path.join(uploads, item.folder); await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, filename), data.buffer, { flag: 'wx' });
      savedPaths.set(cacheKey, `/uploads/${item.folder}/${filename}`);
    }
    const key = `${item.collection}:${item.id}`;
    if (!updates.has(key)) updates.set(key, { collection: item.collection, id: item.id, set: {} });
    const update = updates.get(key); const localPath = savedPaths.get(cacheKey);
    update.set[item.field] = localPath;
    update.set[item.legacyField] = item.url;
    if (item.collection === 'categories' && item.field === 'image.url') update.set.heroImage = localPath;
  }
  for (const update of updates.values()) {
    await db.collection(update.collection).updateOne({ _id: update.id }, { $set: update.set });
  }
  await fs.writeFile(path.join(backupDir, 'image-migration-report.json'), JSON.stringify({ migrated: verified.map((item) => ({ collection: item.collection, id: String(item.id), name: item.label, field: item.field, localPath: savedPaths.get(`${item.folder}:${item.url}`) })), failed: errors }, null, 2));
  console.log(`Updated image fields on ${updates.size} documents; ${errors.length} images remain unchanged and are listed in the backup report.`);
}

main().catch((error) => { console.error(`[image-migration] ${error.name || 'Error'}: ${String(error.message || 'Operation failed').replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, 'mongodb://[redacted]')}`); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });
