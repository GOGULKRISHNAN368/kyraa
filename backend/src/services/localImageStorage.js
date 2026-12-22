const fs = require('node:fs/promises');
const { constants } = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const uploadRoot = path.resolve(__dirname, '../../uploads');
const extensions = { 'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

async function storeLocalImage(file, folder) {
  if (!file || !extensions[file.mimetype]) throw new Error('Only JPG, PNG, and WEBP images are allowed.');
  const safeFolder = String(folder).replace(/[^a-z0-9_-]/gi, '').toLowerCase();
  if (!safeFolder) throw new Error('Invalid image folder.');
  const directory = path.join(uploadRoot, safeFolder);
  await fs.mkdir(directory, { recursive: true });
  const filename = `${crypto.randomUUID()}${extensions[file.mimetype]}`;
  const target = path.join(directory, filename);
  try { await fs.rename(file.path, target); }
  catch (error) {
    if (error.code !== 'EXDEV') throw error;
    await fs.copyFile(file.path, target, constants.COPYFILE_EXCL);
    await fs.unlink(file.path);
  }
  return { url: `/uploads/${safeFolder}/${filename}`, publicId: '' };
}

async function removeLocalImage(url) {
  if (typeof url !== 'string' || !url.startsWith('/uploads/')) return false;
  const resolved = path.resolve(uploadRoot, `.${url.slice('/uploads'.length)}`);
  if (!resolved.startsWith(`${uploadRoot}${path.sep}`)) return false;
  await fs.rm(resolved, { force: true });
  return true;
}

module.exports = { storeLocalImage, removeLocalImage };
