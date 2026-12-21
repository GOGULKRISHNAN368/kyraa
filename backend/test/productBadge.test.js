const test = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../src/models/Product');
const { normalizeProductBadge } = require('../src/utils/productBadge');

test('product badge normalization maps New Arrival and no-badge values', () => {
  assert.equal(normalizeProductBadge('New Arrival'), 'New Arrival');
  assert.equal(normalizeProductBadge('new arrival'), 'New Arrival');
  assert.equal(normalizeProductBadge('None'), '');
  assert.equal(normalizeProductBadge('none'), '');
  assert.equal(normalizeProductBadge(''), '');
  assert.equal(normalizeProductBadge(undefined), '');
});

test('product badge normalization rejects unknown values with a clear 400 error', () => {
  assert.throws(
    () => normalizeProductBadge('Staff Pick'),
    (error) => error.statusCode === 400 && error.message.includes('Unknown product badge')
  );
});

test('product schema accepts New Arrival and rejects unknown badge values', async () => {
  const valid = new Product({ productId: 'badge-test', name: 'Badge Test', slug: 'badge-test', badge: 'New Arrival' });
  const validError = await valid.validate().then(() => null, (error) => error);
  assert.equal(validError?.errors?.badge, undefined);

  const invalid = new Product({ productId: 'badge-test-invalid', name: 'Badge Test', slug: 'badge-test-invalid', badge: 'Staff Pick' });
  const invalidError = await invalid.validate().then(() => null, (error) => error);
  assert.ok(invalidError?.errors?.badge);
});
