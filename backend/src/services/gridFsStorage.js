const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const sharp = require('sharp');
const { storeLocalImage } = require('./localImageStorage');

const allowedTypes = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const bucket = () => {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) throw new Error('MongoDB is not connected; image uploads are unavailable.');
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });
};

async function storeImage(file, folder, maxDimension = 0) {
  if (process.env.NODE_ENV === 'test') return storeLocalImage(file, folder, maxDimension);
  if (!file || !allowedTypes.has(file.mimetype)) throw new Error('Only JPG, PNG and WEBP images are allowed.');
  const safeFolder = String(folder).replace(/[^a-z0-9_-]/gi, '').toLowerCase();
  if (!safeFolder) throw new Error('Invalid image folder.');
  const input = file.buffer || (file.path ? await fs.readFile(file.path) : null);
  if (!input) throw new Error('Uploaded image data is missing.');
  const pipeline = sharp(input, { limitInputPixels: 40000000 }).rotate();
  if (maxDimension > 0) pipeline.resize({ width: maxDimension, height: maxDimension, fit: 'inside', withoutEnlargement: true });
  const data = await pipeline.webp({ quality: 86 }).toBuffer();
  const filename = `${safeFolder}/${crypto.randomUUID()}.webp`;
  const upload = bucket().openUploadStream(filename, { contentType: 'image/webp', metadata: { folder: safeFolder, sourceName: String(file.originalname || '').slice(0, 180) } });
  await new Promise((resolve, reject) => {
    upload.once('finish', resolve);
    upload.once('error', reject);
    upload.end(data);
  });
  return { url: `/uploads/${filename}`, publicId: '' };
}

async function streamImage(req, res, next) {
  try {
    const filename = `${req.params.folder}/${req.params.filename}`;
    const allowedWidths = new Set([240, 360, 480, 720, 1080, 1440]);
    const width = req.query.w === undefined ? null : Number(req.query.w);
    if (width !== null && !allowedWidths.has(width)) return res.status(400).json({ success: false, error: 'Unsupported image width.' });

    let file = null;
    let gridfs = null;
    if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
      gridfs = bucket();
      file = await gridfs.find({ filename }).sort({ uploadDate: -1 }).limit(1).next();
    }

    if (width === null) {
      if (!file || !gridfs) return next();
      res.set('Content-Type', file.contentType || 'application/octet-stream');
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
      if (file.md5) res.set('ETag', `\"${file.md5}\"`);
      return gridfs.openDownloadStream(file._id).on('error', next).pipe(res);
    }

    let source;
    if (file && gridfs) {
      const chunks = [];
      await new Promise((resolve, reject) => {
        const stream = gridfs.openDownloadStream(file._id);
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.once('error', reject);
        stream.once('end', resolve);
      });
      source = Buffer.concat(chunks);
    } else {
      const root = path.resolve(process.env.UPLOADS_DIR || path.resolve(__dirname, '../../uploads'));
      const localPath = path.resolve(root, req.params.folder, req.params.filename);
      if (localPath !== root && !localPath.startsWith(`${root}${path.sep}`)) return res.sendStatus(404);
      try { source = await fs.readFile(localPath); }
      catch (error) { if (error.code === 'ENOENT') return next(); throw error; }
    }

    const output = await sharp(source, { limitInputPixels: 40000000 }).rotate()
      .resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    const etag = `\"${crypto.createHash('sha256').update(output).digest('hex')}\"`;
    res.set('Content-Type', 'image/webp');
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.set('ETag', etag);
    if (req.get('if-none-match') === etag) return res.status(304).end();
    return res.status(200).send(output);
  } catch (error) { return next(error); }
}

async function migrateLocalUploads({ apply = false } = {}) {
  const root = path.resolve(process.env.UPLOADS_DIR || path.resolve(__dirname, '../../uploads'));
  const gridfs = bucket();
  const copied = [];
  const walk = async (dir) => {
    let entries = [];
    try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile()) {
        const relative = path.relative(root, full).split(path.sep).join('/');
        if (!/\.(?:jpe?g|png|webp)$/i.test(relative)) continue;
        const filename = relative;
        if (await gridfs.find({ filename }).hasNext()) { copied.push({ filename, status: 'already-present' }); continue; }
        if (apply) {
          const input = await fs.readFile(full);
          const contentType = /\.png$/i.test(filename) ? 'image/png' : /\.jpe?g$/i.test(filename) ? 'image/jpeg' : 'image/webp';
          const stream = gridfs.openUploadStream(filename, { contentType, metadata: { migratedFromLocal: true } });
          await new Promise((resolve, reject) => { stream.once('finish', resolve); stream.once('error', reject); stream.end(input); });
          copied.push({ filename, status: 'copied' });
        } else copied.push({ filename, status: 'would-copy' });
      }
    }
  };
  await walk(root);
  return copied;
}

const removeImage = async () => false;

module.exports = { storeImage, streamImage, migrateLocalUploads, removeImage };
