import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const command = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const server = spawn(command, ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '4179', '--strictPort', '--bypass-lock'], { cwd: process.cwd(), stdio: 'ignore', shell: process.platform === 'win32' });
const products = [
  { productId: 'quickview-one', slug: 'quickview-one', name: 'Test Kurta One', brand: 'KYRAA', category: 'kurta-sets', price: 1000, originalPrice: 1000, status: 'active', images: ['/one.jpg'], sizes: ['S'], stock: 2, collections: { isBestSeller: true }, badge: 'Bestseller' },
  { productId: 'quickview-two', slug: 'quickview-two', name: 'Test Kurta Two', brand: 'KYRAA', category: 'kurta-sets', price: 1200, originalPrice: 1200, status: 'active', images: ['/two.jpg'], sizes: ['M'], stock: 3, collections: { isBestSeller: true }, badge: 'Bestseller' }
];
let browser;

try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try { const response = await fetch('http://127.0.0.1:4179'); if (response.ok) { ready = true; break; } } catch {}
    await delay(300);
  }
  if (!ready) throw new Error('Vite did not start on port 4179.');
  const systemBrowser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((path) => existsSync(path));
  browser = await chromium.launch({ headless: true, ...(systemBrowser ? { executablePath: systemBrowser } : {}) });

  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 700, hasTouch: width < 700 });
    await page.route('**/api/**', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/products/slug/quickview-one' || url.pathname === '/api/products/quickview-one') {
        return route.fulfill({ json: { success: true, data: products[0] } });
      }
      if (url.pathname === '/api/products/slug/quickview-two' || url.pathname === '/api/products/quickview-two') {
        return route.fulfill({ json: { success: true, data: products[1] } });
      }
      if (url.pathname.includes('/products/collections/')) return route.fulfill({ json: { success: true, data: [] } });
      if (url.pathname === '/api/products') return route.fulfill({ json: { success: true, data: products } });
      if (url.pathname === '/api/categories') return route.fulfill({ json: { success: true, data: [{ slug: 'kurta-sets', name: 'Kurta Sets', isActive: true }] } });
      if (url.pathname === '/api/banners' || url.pathname === '/api/diaries') return route.fulfill({ json: { success: true, data: [] } });
      if (url.pathname === '/api/homepage-settings') return route.fulfill({ json: { success: true, data: {} } });
      return route.fulfill({ json: { success: true, data: [] } });
    });
    await page.goto('http://127.0.0.1:4179/', { waitUntil: 'domcontentloaded' });
    const quickViewLinks = page.locator('#best-sellers a').filter({ hasText: 'Quick View' });
    await quickViewLinks.first().waitFor({ timeout: 15000 });
    if (await quickViewLinks.count() !== products.length) throw new Error(`Expected ${products.length} Best Seller Quick View links at ${width}px.`);

    for (const product of products) {
      const link = page.locator('#best-sellers a').filter({ hasText: product.name });
      const href = await link.getAttribute('href');
      if (href !== `/product/${product.slug}`) throw new Error(`Wrong product link for ${product.name}: ${href}`);
      await link.locator('span').filter({ hasText: 'Quick View' }).click();
      await page.waitForURL(`**/product/${product.slug}`);
      await page.getByRole('heading', { level: 1, name: product.name }).waitFor({ timeout: 10000 });
      if (await page.getByRole('dialog').count()) throw new Error(`A Quick View modal appeared for ${product.name}.`);
      await page.goto('http://127.0.0.1:4179/', { waitUntil: 'domcontentloaded' });
      await page.locator('#best-sellers a').filter({ hasText: 'Quick View' }).first().waitFor({ timeout: 10000 });
    }
    await page.close();
  }
  console.log('Quick View checks passed at 390px and 1440px: each Best Seller opens its own product page without a modal.');
} finally {
  if (browser) await browser.close();
  server.kill();
}
