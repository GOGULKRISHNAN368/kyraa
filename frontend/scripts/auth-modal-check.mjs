import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(here, '..');
const outputDir = process.env.AUTH_CHECK_OUTPUT_DIR || path.join(frontendRoot, 'auth-check-screenshots');
const origin = process.env.AUTH_CHECK_URL || 'http://localhost:3000';
const viewports = [
  { width: 1920, height: 1080 },
  { width: 1366, height: 650 },
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 390, height: 844 },
  { width: 320, height: 640 }
];

await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.AUTH_CHROME_PATH ? { executablePath: process.env.AUTH_CHROME_PATH } : {})
});
const failures = [];

const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

async function openModal(page) {
  // Keep the homepage's unrelated 3D scene out of this focused modal check.
  // The protected checkout route opens the same auth modal without mounting it.
  await page.goto(`${origin}/checkout/address`, { waitUntil: 'domcontentloaded' });
  await page.locator('.kyraa-auth-card').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(250);
}

async function assertNoHorizontalScroll(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    scroll: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)
  }));
  assert(dimensions.scroll <= dimensions.viewport + 1, `${label}: horizontal overflow ${dimensions.scroll}px > ${dimensions.viewport}px`);
  const title = await page.locator('#kyraa-auth-title').isVisible().catch(() => false);
  assert(title, `${label}: Kyraa Style heading is not visible`);
}

async function assertDesktopGeometry(page, label, exactDesktopSize) {
  const geometry = await page.evaluate(() => {
    const card = document.querySelector('.kyraa-auth-card')?.getBoundingClientRect();
    const photo = document.querySelector('.kyraa-auth-photo')?.getBoundingClientRect();
    const content = document.querySelector('.kyraa-auth-content')?.getBoundingClientRect();
    if (!card || !photo || !content) return { missing: true };
    return {
      card: { width: card.width, height: card.height },
      photo: { left: photo.left, right: photo.right, top: photo.top, bottom: photo.bottom, width: photo.width },
      content: { left: content.left, right: content.right, top: content.top, bottom: content.bottom, width: content.width },
      photoClip: getComputedStyle(document.querySelector('.kyraa-auth-photo')).clipPath,
      rings: document.querySelectorAll('.kyraa-auth-ring,.kyraa-auth-ring-art,.kyraa-auth-mobile-rings').length,
      photoDots: document.querySelectorAll('.kyraa-auth-photo-dots').length,
      cardScrolls: document.querySelector('.kyraa-auth-card').scrollHeight > document.querySelector('.kyraa-auth-card').clientHeight + 1
    };
  });

  assert(!geometry.missing, `${label}: geometry nodes are missing`);
  if (geometry.missing) return;
  if (exactDesktopSize) {
    assert(Math.abs(geometry.card.width - 860) < 2, `${label}: desktop popup width is ${geometry.card.width}px, expected 860px`);
    assert(Math.abs(geometry.card.height - 540) < 2, `${label}: desktop popup height is ${geometry.card.height}px, expected 540px`);
    assert(Math.abs(geometry.photo.width - 340) < 2, `${label}: photo panel is ${geometry.photo.width}px wide, expected 340px`);
    assert(Math.abs(geometry.content.width - 360) < 2, `${label}: form column is ${geometry.content.width}px wide, expected 360px`);
    assert(!geometry.cardScrolls, `${label}: popup content has a scrollbar`);
  } else {
    assert(geometry.photo.right < geometry.content.left, `${label}: tablet photo and form columns overlap`);
  }
  assert(geometry.photoClip === 'none', `${label}: photo panel has a slanted clip`);
  assert(geometry.rings === 0, `${label}: decorative rings are still rendered`);
  assert(geometry.photoDots === 0, `${label}: photo slider dots are still rendered`);
}

async function assertMobileStack(page, label) {
  const geometry = await page.evaluate(() => {
    const photo = document.querySelector('.kyraa-auth-photo').getBoundingClientRect();
    const photoStyle = getComputedStyle(document.querySelector('.kyraa-auth-photo'));
    const content = document.querySelector('.kyraa-auth-content').getBoundingClientRect();
    const card = document.querySelector('.kyraa-auth-card').getBoundingClientRect();
    return { photoBottom: photo.bottom, photoHeight: photo.height, photoDisplay: photoStyle.display, contentTop: content.top, cardRight: card.right, cardWidth: card.width, viewport: document.documentElement.clientWidth, photoDots: document.querySelectorAll('.kyraa-auth-photo-dots').length };
  });
  assert(geometry.photoDisplay === 'none', `${label}: mobile photo panel should be hidden`);
  assert(geometry.cardRight <= geometry.viewport + 1, `${label}: popup exceeds viewport width`);
  assert(geometry.cardWidth <= Math.min(360, geometry.viewport * 0.92) + 1, `${label}: popup exceeds mobile width limit`);
  assert(geometry.photoDots === 0, `${label}: photo slider dots are still rendered`);
}

for (const viewport of viewports) {
  const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' });
  page.on('console', (message) => {
    if (message.text().includes('[Kyraa Google sign-in]')) console.log(message.text());
  });
  await page.addInitScript(() => {
    window.google = {
      accounts: {
        id: {
          initialize() {},
          renderButton(element) {
            const frame = document.createElement('iframe');
            frame.title = 'Continue with Google';
            frame.tabIndex = -1;
            frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0';
            element.replaceChildren(frame);
          }
        }
      }
    };
  });
  // Keep every API call in this UI test mocked so it cannot use a real database.
  await page.route('**/api/**', (route) => route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ success: false, error: 'Mocked auth check' }) }));
  await page.route('**/auth/email/start*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ success: true, data: { message: 'A sign-in code has been sent if this email can receive mail.' } })
  }));
  await page.route('**/auth/google/status*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ configured: true, clientId: 'auth-check-client-id', matchesClientId: true, code: 'configured' })
  }));

  await openModal(page);
  const suffix = `${viewport.width}x${viewport.height}`;
  await page.locator('.kyraa-auth-google-gis iframe').waitFor({ state: 'attached', timeout: 5000 }).catch(() => {});
  await page.screenshot({ path: path.join(outputDir, `${suffix}-login.png`) });
  await assertNoHorizontalScroll(page, `${suffix} Login`);
  assert(await page.locator('input[type="password"]').count() === 0, `${suffix}: password field must not render`);
  assert(await page.locator('.kyraa-auth-photo-image').count() === 3, `${suffix}: expected three local model photos`);
  assert(await page.locator('.kyraa-auth-google-gis iframe').count() === 1, `${suffix}: Google Identity Services button did not render with mocked config`);
  if (viewport.width >= 901) await assertDesktopGeometry(page, `${suffix} Login`, viewport.width >= 1100);
  else await assertMobileStack(page, `${suffix} Login`);

  if (viewport.width === 1440) {
    const initialPhoto = await page.locator('.kyraa-auth-photo-image.is-active').getAttribute('src');
    await page.waitForTimeout(5200);
    const nextPhoto = await page.locator('.kyraa-auth-photo-image.is-active').getAttribute('src');
    assert(initialPhoto !== nextPhoto, `${suffix}: photo slideshow did not advance after five seconds`);
  }

  await page.locator('.kyraa-auth-switch button').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outputDir, `${suffix}-signup.png`) });
  await assertNoHorizontalScroll(page, `${suffix} Sign up`);
  if (viewport.width >= 901) await assertDesktopGeometry(page, `${suffix} Sign up`, viewport.width >= 1100);
  else await assertMobileStack(page, `${suffix} Sign up`);
  await page.locator('input[aria-label="Email address"]').fill('auth-check@example.test');
  const terms = page.locator('.kyraa-auth-terms input[type="checkbox"]');
  if (await terms.count()) await terms.check();
  await page.locator('.kyraa-auth-form button[type="submit"]').click();
  await page.locator('.kyraa-auth-code-boxes').waitFor({ state: 'visible' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outputDir, `${suffix}-code.png`) });
  await assertNoHorizontalScroll(page, `${suffix} Code`);
  if (viewport.width >= 901) await assertDesktopGeometry(page, `${suffix} Code`, viewport.width >= 1100);
  else await assertMobileStack(page, `${suffix} Code`);
  await page.close();
}

const statusFallbackPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
await statusFallbackPage.addInitScript(() => {
  window.google = {
    accounts: {
      id: {
        initialize() {},
        renderButton(element) {
          const frame = document.createElement('iframe');
          frame.title = 'Continue with Google';
          element.replaceChildren(frame);
        }
      }
    }
  };
});
await statusFallbackPage.route('**/api/**', (route) => route.fulfill({ status: 401, contentType: 'application/json', body: '{"success":false}' }));
await statusFallbackPage.route('**/auth/google/status*', (route) => route.fulfill({ status: 503, contentType: 'application/json', body: '{"configured":false}' }));
await openModal(statusFallbackPage);
await statusFallbackPage.locator('.kyraa-auth-google-gis iframe').waitFor({ state: 'attached', timeout: 5000 }).catch(() => {});
assert(await statusFallbackPage.locator('.kyraa-auth-google-gis iframe').count() === 1, 'Google button should still initialize when status endpoint fails and VITE client ID is configured');
await statusFallbackPage.close();

await browser.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Auth modal checks passed for ${viewports.map(({ width, height }) => `${width}x${height}`).join(', ')}. Screenshots: ${outputDir}`);
}
