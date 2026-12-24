const test = require('node:test');
const assert = require('node:assert/strict');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');
const categoryController = require('../src/controllers/categoryController');
const { createCategoryRecord } = require('../src/services/categoryAdmin');

const replace = (object, key, value) => { const original = object[key]; object[key] = value; return () => { object[key] = original; }; };
const call = (handler, req = {}) => new Promise((resolve) => handler(req, { statusCode: 200, set() {}, status(code) { this.statusCode = code; return this; }, json(body) { resolve({ status: this.statusCode, body }); } }, (error) => resolve({ status: error?.statusCode || 500, error: error?.message })));

test('category created through the admin category service appears on the public endpoint and disappears after deactivation', async (t) => {
  const rows = [];
  const MemoryCategory = {
    async findOne(query) { return rows.find((item) => item.slug === query?.slug) || null; },
    find() {
      const query = { sort() { return this; }, limit() { return this; }, select() { return this; }, async lean() { return [...rows].sort((a, b) => b.displayOrder - a.displayOrder).slice(0, 1); } };
      return query;
    },
    async create(data) { const row = { ...data, _id: String(rows.length + 1) }; rows.push(row); return row; }
  };
  const restoreFind = replace(Category, 'find', () => ({ sort() { return this; }, async lean() { return rows.filter((item) => item.isActive); } }));
  const restoreAggregate = replace(Product, 'aggregate', async () => []);
  t.after(() => { restoreFind(); restoreAggregate(); });

  const created = await createCategoryRecord(MemoryCategory, { name: 'Evening Wear', title: 'Evening Wear', slug: 'evening-wear', isActive: true });
  assert.equal(created.displayOrder, 1);
  assert.equal((await call(categoryController.getCategories)).body.data[0].slug, 'evening-wear');
  created.isActive = false;
  assert.equal((await call(categoryController.getCategories)).body.count, 0);
});

test('category admin service generates the next display order and rejects duplicate slugs', async () => {
  const rows = [{ slug: 'kurta-sets', displayOrder: 4, isActive: true }];
  const Model = {
    async findOne({ slug } = {}) { return rows.find((row) => row.slug === slug) || null; },
    find() { return { sort() { return this; }, limit() { return this; }, select() { return this; }, async lean() { return [...rows].sort((a, b) => b.displayOrder - a.displayOrder).slice(0, 1); } }; },
    async create(data) { rows.push(data); return data; }
  };
  const created = await createCategoryRecord(Model, { slug: 'short-tops', isActive: true });
  assert.equal(created.displayOrder, 5);
  await assert.rejects(() => createCategoryRecord(Model, { slug: 'short-tops' }), /already exists/);
});
