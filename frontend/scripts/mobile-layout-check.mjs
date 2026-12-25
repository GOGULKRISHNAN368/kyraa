import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const command = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const server = spawn(command, ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '4179', '--strictPort'], {
  cwd: process.cwd(),
  stdio: 'ignore',
  shell: process.platform === 'win32'
});
let browser;

try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch('http://127.0.0.1:4179');
      if (response.ok) { ready = true; break; }
    } catch {}
    await delay(300);
  }
  if (!ready) throw new Error('Vite did not start on port 4179.');

  const systemBrowser = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  ].find((path) => existsSync(path));
  browser = await chromium.launch({ headless: true, ...(systemBrowser ? { executablePath: systemBrowser } : {}) });

  const categories = ['Kurta Sets', 'Co-ord Sets', 'Short Tops', 'Sarees', 'Gowns'].map((name, index) => ({
    slug: `category-${index + 1}`,
    name,
    title: name,
    displayOrder: index + 1,
    isActive: true,
    productCount: 1,
    heroImage: '/mock/category.svg'
  }));
  const products = Array.from({ length: 8 }, (_, index) => ({
    _id: `product-${index + 1}`,
    productId: `product-${index + 1}`,
    slug: `product-${index + 1}`,
    name: `Kyraa test product ${index + 1}`,
    designer: 'KYRAA STYLE',
    category: categories[index % categories.length].slug,
    status: 'active',
    price: 11490,
    originalPrice: 14200,
    discountPercent: 19,
    badge: index < 4 ? 'New Arrival' : 'Bestseller',
    images: ['/mock/product.svg', '/mock/product-alt.svg'],
    createdAt: new Date(Date.now() - index * 1000).toISOString(),
    colours: [{ name: 'Wine', hex: '#6b1b2e' }],
    sizes: ['S', 'M']
  }));

  for (const width of [320, 360, 390, 414]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    await page.route('**/api/**', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/categories')) return route.fulfill({ json: { success: true, data: categories } });
      if (url.pathname.includes('/products/collections/featured')) return route.fulfill({ json: { success: true, data: [] } });
      if (url.pathname.endsWith('/products')) return route.fulfill({ json: { success: true, data: products } });
      if (url.pathname.endsWith('/diaries')) return route.fulfill({ json: { success: true, data: [] } });
      if (url.pathname.endsWith('/banners')) return route.fulfill({ json: { success: true, data: [] } });
      if (url.pathname.endsWith('/homepage-settings')) return route.fulfill({ json: { success: true, data: {} } });
      return route.fulfill({ json: { success: true, data: [] } });
    });
    await page.route('**/mock/*.svg', (route) => route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="400" height="500" fill="#eadbd2"/></svg>'
    }));

    await page.goto('http://127.0.0.1:4179', { waitUntil: 'domcontentloaded' });
    await page.locator('.shop-category-card').first().waitFor({ timeout: 10000 });
    await page.locator('.mobile-new-arrival-card-image').first().waitFor({ timeout: 10000 });

    const result = await page.evaluate(() => {
      const rect = (element) => {
        const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
        return { left, right, top, bottom, width, height };
      };
      const categoryCards = [...document.querySelectorAll('.shop-category-card')];
      const firstCategory = categoryCards[0];
      const firstCategoryImage = firstCategory?.querySelector('.shop-category-image');
      const firstCategoryLabel = firstCategory?.querySelector('span');
      const newArrivalCard = [...document.querySelectorAll('.mobile-new-arrivals-track > .mobile-touch-product-slide')]
        .find((card) => {
          const cardBounds = card.getBoundingClientRect();
          const visibleWidth = Math.max(0, Math.min(cardBounds.right, innerWidth - 15) - Math.max(cardBounds.left, 15));
          return visibleWidth > innerWidth / 2;
        });
      const newArrivalImage = newArrivalCard?.querySelector('.mobile-new-arrival-card-image');
      const newArrivalDetails = newArrivalCard?.querySelector('.mobile-new-arrival-card-details');
      const featuredCards = [...document.querySelectorAll('.featured-designs-section .store-product-grid > a')];
      const bounds = [firstCategory, firstCategoryImage, firstCategoryLabel, newArrivalCard, newArrivalImage, newArrivalDetails, ...featuredCards]
        .filter(Boolean).map(rect);
      const labelsVisible = categoryCards.every((card) => {
        const label = card.querySelector('span')?.getBoundingClientRect();
        const section = card.closest('.shop-category-section')?.getBoundingClientRect();
        return label && section && label.bottom <= section.bottom + 1 && label.top >= section.top - 1;
      });
      const noNewArrivalOverlap = newArrivalImage && newArrivalDetails && newArrivalDetails.getBoundingClientRect().top >= newArrivalImage.getBoundingClientRect().bottom - 1;
      return {
        viewport: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        cards: categoryCards.length,
        labelsVisible,
        noNewArrivalOverlap,
        newArrivalGeometry: newArrivalImage && newArrivalDetails ? { image: rect(newArrivalImage), details: rect(newArrivalDetails) } : null,
        bounds
      };
    });

    if (result.scrollWidth > width + 1) throw new Error(`Horizontal page scroll at ${width}px: document is ${result.scrollWidth}px wide.`);
    if (!result.labelsVisible) throw new Error(`A category label is clipped at ${width}px.`);
    if (!result.noNewArrivalOverlap) throw new Error(`New Arrivals image overlaps its details at ${width}px: ${JSON.stringify(result.newArrivalGeometry)}.`);
    const outOfGutter = result.bounds.filter((item) => item.width > 0 && (item.left < 15 || item.right > width - 15));
    if (outOfGutter.length) throw new Error(`A card or category item leaves the 16px page gutter at ${width}px: ${JSON.stringify(outOfGutter.slice(0, 4))}.`);
    console.log(`PASS ${width}px: no horizontal scroll, category labels visible, cards inside viewport.`);
    await page.close();
  }
} finally {
  if (browser) await browser.close();
  server.kill();
}
