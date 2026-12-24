const test = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../src/models/Product');
const { deriveSizeStock, validateSizeStock, reserveOrderStock, restoreOrderStock } = require('../src/services/sizeStock');

const restore = (object, key, value) => { const original = object[key]; object[key] = value; return () => { object[key] = original; }; };

test('legacy size stock derives defaults without changing the product', () => {
  const product = { sizes: ['S', 'M'], stock: 8 };
  assert.deepEqual(deriveSizeStock(product), [{ size: 'S', stock: 8, defaultStock: true }, { size: 'M', stock: 8, defaultStock: true }]);
  assert.equal(product.sizeStock, undefined);
});

test('size stock validation rejects missing sizes, decimals and negatives', () => {
  assert.deepEqual(validateSizeStock(['S'], [{ size: 'S', stock: 2 }]), [{ size: 'S', stock: 2 }]);
  for (const invalid of [[{ size: 'M', stock: 2 }], [{ size: 'S', stock: 1.5 }], [{ size: 'S', stock: -1 }]]) assert.throws(() => validateSizeStock(['S'], invalid), /integer stock/);
});

test('concurrent reservations cannot both take the last size unit', async (t) => {
  const products = new Map([['sku-1', { productId: 'sku-1', status: 'active', price: 100, stock: 1, sizeStock: [{ size: 'M', stock: 1 }] }]]);
  const findOne = restore(Product, 'findOne', (query) => ({ select() { return this; }, async lean() { const value = products.get(query.productId); return value && (query.status === undefined || value.status === query.status) && (query.price === undefined || value.price === query.price) ? structuredClone(value) : null; } }));
  const updateOne = restore(Product, 'updateOne', async (query, update, options) => {
    const product = products.get(query.productId);
    const required = query.sizeStock?.$elemMatch;
    if (!product || (query.price !== undefined && product.price !== query.price)) return { matchedCount: 0 };
    if (required) {
      const variant = product.sizeStock?.find((entry) => entry.size === required.size);
      if (!variant || variant.stock < required.stock.$gte) return { matchedCount: 0 };
      variant.stock += update.$inc['sizeStock.$.stock'];
    } else if (update.$inc['sizeStock.$[variant].stock'] !== undefined) {
      product.sizeStock.find((entry) => entry.size === options.arrayFilters[0]['variant.size']).stock += update.$inc['sizeStock.$[variant].stock'];
    }
    product.stock += update.$inc.stock;
    return { matchedCount: 1 };
  });
  t.after(() => { findOne(); updateOne(); });
  const item = { productId: 'sku-1', name: 'Kurta', size: 'M', quantity: 1, unitPrice: 100 };
  const results = await Promise.allSettled([reserveOrderStock([item]), reserveOrderStock([item])]);
  assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1);
  assert.equal(products.get('sku-1').sizeStock[0].stock, 0);
  assert.equal(products.get('sku-1').stock, 0);
});

test('multi-item reservation rolls back earlier items when a later item fails', async (t) => {
  const products = new Map([
    ['sku-1', { productId: 'sku-1', status: 'active', price: 100, stock: 2, sizeStock: [{ size: 'M', stock: 2 }] }],
    ['sku-2', { productId: 'sku-2', status: 'active', price: 200, stock: 0, sizeStock: [{ size: 'M', stock: 0 }] }]
  ]);
  const findOne = restore(Product, 'findOne', (query) => ({ select() { return this; }, async lean() { return structuredClone(products.get(query.productId)); } }));
  const updateOne = restore(Product, 'updateOne', async (query, update, options) => {
    const product = products.get(query.productId);
    if (options?.arrayFilters) { const size = options.arrayFilters[0]['variant.size']; const row = product.sizeStock.find((entry) => entry.size === size); row.stock += update.$inc['sizeStock.$[variant].stock']; }
    else { const required = query.sizeStock.$elemMatch; const row = product.sizeStock.find((entry) => entry.size === required.size); if (!row || row.stock < required.stock.$gte) return { matchedCount: 0 }; row.stock += update.$inc['sizeStock.$.stock']; }
    product.stock += update.$inc.stock; return { matchedCount: 1 };
  });
  t.after(() => { findOne(); updateOne(); });
  await assert.rejects(() => reserveOrderStock([
    { productId: 'sku-1', name: 'One', size: 'M', quantity: 1, unitPrice: 100 },
    { productId: 'sku-2', name: 'Two', size: 'M', quantity: 1, unitPrice: 200 }
  ]), /Only 0 left in size M/);
  assert.equal(products.get('sku-1').sizeStock[0].stock, 2);
  assert.equal(products.get('sku-1').stock, 2);
});

test('restoring a reservation is idempotent', async (t) => {
  let deducted = true;
  const product = { productId: 'sku-1', stock: 0, sizeStock: [{ size: 'M', stock: 0 }] };
  const findOrder = restore(require('../src/models/Order'), 'findOneAndUpdate', async (_filter, update) => {
    if (!deducted) return null;
    deducted = false;
    return { items: [{ productId: 'sku-1', size: 'M', quantity: 2 }], stockDeducted: update.$set.stockDeducted };
  });
  const findProduct = restore(Product, 'findOne', (query) => ({ select() { return this; }, async lean() { return query.productId === product.productId ? structuredClone(product) : null; } }));
  const updateProduct = restore(Product, 'updateOne', async (_query, update, options) => {
    const size = options.arrayFilters[0]['variant.size'];
    product.sizeStock.find((entry) => entry.size === size).stock += update.$inc['sizeStock.$[variant].stock'];
    product.stock += update.$inc.stock;
    return { matchedCount: 1 };
  });
  t.after(() => { findOrder(); findProduct(); updateProduct(); });
  assert.equal(await restoreOrderStock('order-1'), true);
  assert.equal(await restoreOrderStock('order-1'), false);
  assert.equal(product.sizeStock[0].stock, 2);
  assert.equal(product.stock, 2);
});
