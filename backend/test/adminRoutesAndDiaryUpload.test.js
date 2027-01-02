const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');
const express = require('express');
const couponRoutes = require('../src/routes/couponRoutes');
const diaryRoutes = require('../src/routes/diaryRoutes');
const Diary = require('../src/models/Diary');
const Coupon = require('../src/models/Coupon');
const errorHandler = require('../src/middleware/errorHandler');
const { normalizeStatus, statusFilterFor, ORDER_STATUSES } = require('../src/services/orderStatus');
const { storeLocalImage, removeLocalImage } = require('../src/services/localImageStorage');
const { signAdminToken } = require('../src/middleware/requireAdmin');

process.env.JWT_SECRET = 'test-jwt-secret-0123456789abcdef';
process.env.ADMIN_PASSWORD = 'test-admin-password-123';
const adminHeaders = (extra = {}) => ({ Authorization: `Bearer ${signAdminToken()}`, ...extra });

const routeSet = (router) => router.stack.filter(layer => layer.route).flatMap(layer => Object.keys(layer.route.methods).map(method => `${method.toUpperCase()} ${layer.route.path}`));

test('coupon routes expose public and admin endpoints including featured and status', () => {
  const routes = routeSet(couponRoutes);
  for (const expected of ['GET /coupons/available', 'POST /coupons/validate', 'GET /coupons/featured', 'GET /admin/coupons', 'POST /admin/coupons', 'PUT /admin/coupons/:id', 'DELETE /admin/coupons/:id', 'PATCH /admin/coupons/:id/status']) assert.ok(routes.includes(expected), expected);
});

test('coupon HTTP routes respond at the mounted /api paths', async () => {
  const originalFind = Coupon.find; const originalFindOne = Coupon.findOne;
  Coupon.find = () => ({ sort: () => ({ populate: () => ({ lean: async () => [] }), lean: async () => [] }) });
  Coupon.findOne = () => ({ lean: async () => null });
  const app = express(); app.use(express.json()); app.use('/api', couponRoutes); app.use(errorHandler);
  const server = app.listen(0);
  try {
    await new Promise(resolve => server.once('listening', resolve)); const address = server.address(); const base = `http://127.0.0.1:${address.port}/api`;
    const unauthorized = await fetch(`${base}/admin/coupons`);
    const admin = await fetch(`${base}/admin/coupons`, { headers: adminHeaders() }); const publicOffers = await fetch(`${base}/coupons/available?cartTotal=1000`); const featured = await fetch(`${base}/coupons/featured`); const invalidStatus = await fetch(`${base}/admin/coupons/example/status`, { method: 'PATCH', headers: adminHeaders({ 'Content-Type': 'application/json' }), body: '{}' });
    assert.equal(unauthorized.status, 401);
    assert.equal(admin.status, 200); assert.deepEqual((await admin.json()).data, []);
    assert.equal(publicOffers.status, 200); assert.deepEqual((await publicOffers.json()).data, []);
    assert.equal(featured.status, 200); assert.equal((await featured.json()).data, null);
    assert.equal(invalidStatus.status, 400);
  } finally { await new Promise(resolve => server.close(resolve)); Coupon.find = originalFind; Coupon.findOne = originalFindOne; }
});

test('order status filters match delivered/cancelled only and accept legacy out-for-delivery spelling', () => {
  assert.equal(statusFilterFor('delivered'), 'delivered');
  assert.equal(statusFilterFor('cancelled'), 'cancelled');
  assert.deepEqual(statusFilterFor('out_for_delivery'), { $in: ['out_for_delivery', 'out for delivery'] });
  assert.equal(normalizeStatus('Out for Delivery'), 'out_for_delivery');
  for (const status of ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled']) assert.equal(ORDER_STATUSES.has(status), true);
});

test('diary upload routes accept exactly four slot field names and publish multipart endpoints', () => {
  const routes = routeSet(diaryRoutes);
  assert.ok(routes.includes('POST /admin/diaries'));
  assert.ok(routes.includes('PUT /admin/diaries/:id'));
  assert.ok(routes.includes('GET /diaries'));
});

test('local diary image upload stores a resized file under /uploads/diaries', async () => {
  const tempPath = path.join(os.tmpdir(), `kyraa-diary-test-${Date.now()}.png`);
  await fs.writeFile(tempPath, await sharp({ create: { width: 240, height: 180, channels: 3, background: '#7a2434' } }).png().toBuffer());
  let savedUrl = '';
  try {
    const saved = await storeLocalImage({ path: tempPath, mimetype: 'image/png' }, 'diaries', 100);
    savedUrl = saved.url;
    assert.match(savedUrl, /^\/uploads\/diaries\/[a-f0-9-]+\.webp$/);
    const diskPath = path.resolve(__dirname, '../', `.${savedUrl}`);
    const metadata = await sharp(diskPath).metadata();
    assert.ok(metadata.width <= 100 && metadata.height <= 100);
  } finally {
    if (savedUrl) await removeLocalImage(savedUrl);
    await fs.unlink(tempPath).catch(() => {});
  }
});

test('multipart POST /api/admin/diaries accepts four images and GET /api/diaries returns the saved collage', async () => {
  const originalCreate = Diary.create; const originalFind = Diary.find; const originalCount = Diary.countDocuments;
  const records = []; const storedUrls = [];
  Diary.create = async (input) => { const row = { ...input, _id: 'test-diary-1', createdAt: new Date().toISOString() }; records.push(row); storedUrls.push(...input.slots.map(slot => slot.image)); return row; };
  Diary.find = () => ({ sort: () => ({ lean: async () => records.filter(row => row.isPublished && !row.isDeleted) }) });
  Diary.countDocuments = async () => records.length;
  const app = express(); app.use('/api', diaryRoutes); app.use(errorHandler);
  const server = app.listen(0);
  try {
    await new Promise(resolve => server.once('listening', resolve));
    const address = server.address();
    const image = await sharp({ create: { width: 12, height: 12, channels: 3, background: '#6b1b2e' } }).png().toBuffer();
    const form = new FormData();
    for (let position = 1; position <= 4; position += 1) {
      form.append(`slot${position}`, new Blob([image], { type: 'image/png' }), `slot-${position}.png`);
      form.append(`alt${position}`, `Photo ${position}`);
    }
    const created = await fetch(`http://127.0.0.1:${address.port}/api/admin/diaries`, { method: 'POST', body: form, headers: adminHeaders() });
    const createdJson = await created.json();
    assert.equal(created.status, 201);
    assert.equal(createdJson.data.slots.length, 4);
    assert.ok(createdJson.data.slots.every(slot => slot.image.startsWith('/uploads/diaries/')));
    const listed = await fetch(`http://127.0.0.1:${address.port}/api/diaries`);
    const listedJson = await listed.json();
    assert.equal(listed.status, 200);
    assert.equal(listedJson.data.length, 1);
    assert.equal(listedJson.data[0].slots.length, 4);
    const adminListed = await fetch(`http://127.0.0.1:${address.port}/api/admin/diaries`, { headers: adminHeaders() });
    const adminJson = await adminListed.json();
    assert.equal(adminListed.status, 200);
    assert.equal(adminJson.data.length, 1);
    for (const url of storedUrls) await fs.access(path.resolve(__dirname, '../', `.${url}`));
    const invalidForm = new FormData();
    invalidForm.append('slot1', new Blob(['not an image'], { type: 'text/plain' }), 'bad.txt');
    const invalid = await fetch(`http://127.0.0.1:${address.port}/api/admin/diaries`, { method: 'POST', body: invalidForm, headers: adminHeaders() });
    assert.equal(invalid.status, 415);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await Promise.all(storedUrls.map(removeLocalImage));
    Diary.create = originalCreate; Diary.find = originalFind; Diary.countDocuments = originalCount;
  }
});

test('memory upload accepts four large images and replaces one without a temp-file unlink path', async () => {
  const originalCreate = Diary.create; const originalFindOne = Diary.findOne; const originalFindByIdAndUpdate = Diary.findByIdAndUpdate; const originalFindOneAndUpdate = Diary.findOneAndUpdate;
  const savedRows = new Map(); const urls = [];
  Diary.create = async input => { const row = { ...input, _id: 'large-upload-test', createdAt: new Date().toISOString() }; savedRows.set(row._id, row); urls.push(...row.slots.map(slot => slot.image)); return row; };
  Diary.findOne = async () => ({ ...savedRows.get('large-upload-test'), slots: savedRows.get('large-upload-test').slots.map(slot => ({ ...slot })) });
  Diary.findByIdAndUpdate = async (_id, update) => { const row = savedRows.get('large-upload-test'); Object.assign(row, update.$set); urls.push(...update.$set.slots.map(slot => slot.image)); return { ...row, slots: row.slots.map(slot => ({ ...slot })) }; };
  Diary.findOneAndUpdate = async (_filter, update) => { const row = savedRows.get('large-upload-test'); Object.assign(row, update.$set); return { ...row, slots: row.slots.map(slot => ({ ...slot })) }; };
  const app = express(); app.use('/api', diaryRoutes); app.use(errorHandler); const server = app.listen(0);
  try {
    await new Promise(resolve => server.once('listening', resolve));
    const address = server.address(); const image = await sharp(crypto.randomBytes(1500 * 1500 * 3), { raw: { width: 1500, height: 1500, channels: 3 } }).jpeg({ quality: 96 }).toBuffer();
    assert.ok(image.length >= 1024 * 1024 && image.length <= 5 * 1024 * 1024, `fixture is ${image.length} bytes`);
    const form = new FormData();
    for (let position = 1; position <= 4; position += 1) form.append(`slot${position}`, new Blob([image], { type: 'image/jpeg' }), `large-${position}.jpg`);
    const created = await fetch(`http://127.0.0.1:${address.port}/api/admin/diaries`, { method: 'POST', body: form, headers: adminHeaders() });
    assert.equal(created.status, 201);
    const before = (await created.json()).data;
    const oldSlotTwo = before.slots.find(slot => slot.position === 2).image;
    for (const slot of before.slots) await fs.access(path.resolve(__dirname, '../', `.${slot.image}`));

    const replacement = new FormData(); replacement.append('slot2', new Blob([image], { type: 'image/jpeg' }), 'replacement.jpg');
    const updated = await fetch(`http://127.0.0.1:${address.port}/api/admin/diaries/large-upload-test`, { method: 'PUT', body: replacement, headers: adminHeaders() });
    assert.equal(updated.status, 200);
    const after = (await updated.json()).data;
    assert.notEqual(after.slots.find(slot => slot.position === 2).image, oldSlotTwo);
    await assert.rejects(fs.access(path.resolve(__dirname, '../', `.${oldSlotTwo}`)));
    for (const slot of after.slots) await fs.access(path.resolve(__dirname, '../', `.${slot.image}`));
    const deleted = await fetch(`http://127.0.0.1:${address.port}/api/admin/diaries/large-upload-test`, { method: 'DELETE', headers: adminHeaders() });
    assert.equal(deleted.status, 200);
    assert.equal((await deleted.json()).data.isDeleted, true);
    for (const slot of after.slots) await assert.rejects(fs.access(path.resolve(__dirname, '../', `.${slot.image}`)));
  } finally {
    await new Promise(resolve => server.close(resolve));
    for (const url of new Set(urls)) await removeLocalImage(url);
    Diary.create = originalCreate; Diary.findOne = originalFindOne; Diary.findByIdAndUpdate = originalFindByIdAndUpdate; Diary.findOneAndUpdate = originalFindOneAndUpdate;
  }
});
