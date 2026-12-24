import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const command = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const server = spawn(command, ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '4178', '--strictPort', '--bypass-lock'], { cwd: process.cwd(), stdio: 'ignore', shell: process.platform === 'win32' });
let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try { const response = await fetch('http://127.0.0.1:4178'); if (response.ok) { ready = true; break; } } catch {}
    await delay(300);
  }
  if (!ready) throw new Error('Vite did not start on port 4178.');
  const systemBrowser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((path) => existsSync(path));
  browser = await chromium.launch({ headless: true, ...(systemBrowser ? { executablePath: systemBrowser } : {}) });
  for (const width of [320, 390, 768, 1024, 1440]) {
    for (const count of [1, 2, 3, 4, 5, 6, 7, 9]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const categories = Array.from({ length: count }, (_, index) => ({ slug: `category-${index + 1}`, name: `Category ${index + 1}`, title: `Category ${index + 1}`, displayOrder: index + 1, isActive: true, productCount: 0 }));
      await page.route('**/api/categories**', (route) => route.fulfill({ json: { success: true, data: categories } }));
      await page.route('**/api/products**', (route) => route.fulfill({ json: { success: true, data: [] } }));
      await page.route('**/api/banners**', (route) => route.fulfill({ json: { success: true, data: [] } }));
      await page.route('**/api/homepage-settings**', (route) => route.fulfill({ json: { success: true, data: {} } }));
      await page.route('**/api/diaries**', (route) => route.fulfill({ json: { success: true, data: [] } }));
      await page.goto('http://127.0.0.1:4178', { waitUntil: 'domcontentloaded' });
      await page.locator('.shop-category-card').first().waitFor({ timeout: 10000 });
      const result = await page.evaluate(() => {
        const cards = [...document.querySelectorAll('.shop-category-card')].map((element) => {
          const rect = element.getBoundingClientRect();
          return { left: rect.left, right: rect.right, top: rect.top, width: rect.width };
        });
        const grouped = new Map();
        for (const card of cards) { const key = Math.round(card.top); grouped.set(key, [...(grouped.get(key) || []), card]); }
        return { scrollWidth: document.documentElement.scrollWidth, width: innerWidth, cards, rows: [...grouped.values()].map((row) => ({ left: row[0].left, right: row.at(-1).right })) };
      });
      if (result.scrollWidth > width + 1) throw new Error(`Horizontal page scroll at ${width}px with ${count} categories.`);
      if (result.cards.length !== count) throw new Error(`Expected ${count} category cards, found ${result.cards.length}.`);
      if (result.cards.some((card) => card.left < -1 || card.right > width + 1)) throw new Error(`A category card is clipped at ${width}px with ${count} categories.`);
      for (const row of result.rows) if (Math.abs(row.left - (width - row.right)) > 2) throw new Error(`A category row is not centered at ${width}px with ${count} categories.`);
      for (const selector of ['.primary-category-navigation', '.mobile-category-navigation']) {
        const nav = page.locator(selector);
        if (await nav.count()) {
          const edgeCheck = await nav.evaluate((element) => {
            const scroller = element;
            scroller.scrollLeft = 0;
            const first = element.querySelector('li')?.getBoundingClientRect();
            scroller.scrollLeft = scroller.scrollWidth;
            const last = [...element.querySelectorAll('li')].at(-1)?.getBoundingClientRect();
            return { first: first ? first.left : 0, last: last ? last.right : 0, bounds: element.getBoundingClientRect() };
          });
          if (edgeCheck.first < edgeCheck.bounds.left - 1 || edgeCheck.last > edgeCheck.bounds.right + 1) throw new Error(`Header edge items clip at ${width}px.`);
        }
      }
      await page.close();
    }
  }
  console.log('Category layout checks passed at 320, 390, 768, 1024, 1440px for 1, 2, 3, 4, 5, 6, 7, 9 categories.');
} finally {
  if (browser) await browser.close();
  server.kill();
}
