const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');

const uploadRoot = path.resolve(process.env.UPLOADS_DIR || path.resolve(__dirname, '../../uploads'));
const extensions = { 'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
sharp.cache(false);

async function safeDelete(target) {
  if (!target) return false;
  const isUrl = typeof target === 'string' && target.startsWith('/uploads/');
  const resolved = isUrl ? path.resolve(uploadRoot, `.${target.slice('/uploads'.length)}`) : path.resolve(String(target));
  if (isUrl && !resolved.startsWith(`${uploadRoot}${path.sep}`)) return false;
  try {
    await fs.rm(resolved, { force: true, maxRetries: 5, retryDelay: 200 });
    return true;
  } catch (error) {
    console.warn(`[uploads] Could not remove file now (${error.code || error.name}); will retry in background.`);
    setTimeout(() => {
      fs.rm(resolved, { force: true, maxRetries: 5, retryDelay: 200 }).catch((retryError) => {
        console.warn(`[uploads] Background cleanup failed (${retryError.code || retryError.name}).`);
      });
    }, 1000).unref?.();
    return false;
  }
}

async function storeLocalImage(file, folder, maxDimension = 0) {
  if (!file || !extensions[file.mimetype]) throw new Error('Only JPG, PNG, and WEBP images are allowed.');
  const safeFolder = String(folder).replace(/[^a-z0-9_-]/gi, '').toLowerCase();
  if (!safeFolder) throw new Error('Invalid image folder.');
  const directory = path.join(uploadRoot, safeFolder);
  await fs.mkdir(directory, { recursive: true });
  const filename = `${crypto.randomUUID()}.webp`;
  const target = path.join(directory, filename);
  const input = file.buffer || (file.path ? await fs.readFile(file.path) : null);
  if (!input) throw new Error('Uploaded image data is missing.');
  const pipeline = sharp(input, { limitInputPixels: 40000000 }).rotate();
  if (maxDimension > 0) pipeline.resize({ width: maxDimension, height: maxDimension, fit: 'inside', withoutEnlargement: true });
  const output = await pipeline.webp({ quality: 86 }).toBuffer();
  await fs.writeFile(target, output, { flag: 'wx' });
  if (file.path) await safeDelete(file.path);
  return { url: `/uploads/${safeFolder}/${filename}`, publicId: '' };
}

async function removeLocalImage(url) {
  if (typeof url !== 'string' || !url.startsWith('/uploads/')) return false;
  return safeDelete(url);
}

module.exports = { storeLocalImage, removeLocalImage, safeDelete };
