const test = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../src/models/Product');
const Category = require('../src/models/Category');
const productController = require('../src/controllers/productController');

const callController = (handler, req) => new Promise((resolve) => {
  const res = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { resolve({ status: this.statusCode, body }); }
  };
  handler(req, res, (error) => resolve({ status: error?.statusCode || 500, error: error?.message }));
});

const replaceMethod = (object, key, value) => {
  const original = object[key];
  object[key] = value;
  return () => { object[key] = original; };
};

test('create product saves New Arrival as the badge and storefront tag', async (t) => {
  const restoreCategory = replaceMethod(Category, 'findOne', async () => null);
  const restoreFind = replaceMethod(Product, 'findOne', async () => null);
  const restoreCreate = replaceMethod(Product, 'create', async (data) => ({ ...data }));
  t.after(() => { restoreCategory(); restoreFind(); restoreCreate(); });

  const result = await callController(productController.createProduct, { body: {
    name: 'Badge Test', category: 'anarkalis', price: 100, originalPrice: 120,
    slug: 'badge-test', productId: 'badge-test', badge: 'New Arrival', tag: 'NEW ARRIVAL'
  } });

  assert.equal(result.status, 201);
  assert.equal(result.body.data.badge, 'New Arrival');
  assert.equal(result.body.data.tag, 'NEW ARRIVAL');
});

test('update product with None clears both badge and tag', async (t) => {
  const product = {
    _id: 'test-product-id',
    productId: 'badge-test',
    slug: 'badge-test',
    name: 'Badge Test',
    badge: 'New Arrival',
    tag: 'NEW ARRIVAL',
    async save() {}
  };
  const restoreFind = replaceMethod(Product, 'findOne', async () => product);
  t.after(restoreFind);

  const result = await callController(productController.updateProduct, {
    params: { id: 'badge-test' }, body: { badge: 'None', tag: 'NONE' }
  });

  assert.equal(result.status, 200);
  assert.equal(result.body.data.badge, '');
  assert.equal(result.body.data.tag, '');
});

test('create product rejects an unknown badge before database access', async () => {
  const result = await callController(productController.createProduct, { body: { badge: 'Staff Pick' } });
  assert.equal(result.status, 400);
  assert.match(result.error, /Unknown product badge/);
});

test('create product rejects a SKU that already exists', async (t) => {
  const restoreCategory = replaceMethod(Category, 'findOne', async () => null);
  const restoreFind = replaceMethod(Product, 'findOne', async (query) => query?.sku ? { productId: 'existing' } : null);
  let createCalled = false;
  const restoreCreate = replaceMethod(Product, 'create', async () => { createCalled = true; return {}; });
  t.after(() => { restoreCategory(); restoreFind(); restoreCreate(); });

  const result = await callController(productController.createProduct, { body: {
    name: 'Duplicate SKU Test', category: 'anarkalis', price: 100, originalPrice: 120,
    slug: 'duplicate-sku-test', productId: 'duplicate-sku-test', sku: 'KYRAA-KS-108'
  } });

  assert.equal(result.status, 400);
  assert.match(result.body.error, /SKU.*already exists/i);
  assert.equal(createCalled, false);
});
