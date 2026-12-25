const test = require('node:test');
const assert = require('node:assert/strict');
const { renderOrderEmail } = require('../src/services/orderEmail');

test('production order emails use an absolute public URL for local product images', () => {
  const original = {
    nodeEnv: process.env.NODE_ENV,
    publicApiUrl: process.env.PUBLIC_API_URL,
    backendPublicUrl: process.env.BACKEND_PUBLIC_URL,
    frontendUrl: process.env.FRONTEND_URL
  };
  try {
    process.env.NODE_ENV = 'production';
    process.env.PUBLIC_API_URL = 'http://localhost:5000';
    delete process.env.BACKEND_PUBLIC_URL;
    process.env.FRONTEND_URL = 'https://www.kyraastyle.com';
    const email = renderOrderEmail(
      { fullName: 'Test Customer' },
      {
        _id: 'test-order',
        status: 'confirmed',
        items: [
          { name: 'Test Kurta', image: '/uploads/products/test-kurta.webp', size: 'M', color: 'Wine', quantity: 1, unitPrice: 1000, lineTotal: 1000 },
          { name: 'Legacy Local URL', image: 'http://localhost:5000/uploads/products/legacy.webp', size: 'M', color: 'Wine', quantity: 1, unitPrice: 1000, lineTotal: 1000 }
        ]
      }
    );

    assert.match(email.html, /src="https:\/\/kyraa-backend\.onrender\.com\/uploads\/products\/test-kurta\.webp"/);
    assert.match(email.html, /src="https:\/\/kyraa-backend\.onrender\.com\/uploads\/products\/legacy\.webp"/);
    assert.doesNotMatch(email.html, /src="http:\/\/localhost:5000/);
  } finally {
    if (original.nodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = original.nodeEnv;
    if (original.publicApiUrl === undefined) delete process.env.PUBLIC_API_URL; else process.env.PUBLIC_API_URL = original.publicApiUrl;
    if (original.backendPublicUrl === undefined) delete process.env.BACKEND_PUBLIC_URL; else process.env.BACKEND_PUBLIC_URL = original.backendPublicUrl;
    if (original.frontendUrl === undefined) delete process.env.FRONTEND_URL; else process.env.FRONTEND_URL = original.frontendUrl;
  }
});
