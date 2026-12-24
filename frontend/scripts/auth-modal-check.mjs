import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(here, '..');
const outputDir = path.join(frontendRoot, 'auth-check-screenshots');
const origin = process.env.AUTH_CHECK_URL || 'http://localhost:3000';
const viewports = [
  { width: 1920, height: 1080 },
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 390, height: 844 },
  { width: 320, height: 640 }
];

await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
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

async function assertDesktopGeometry(page, label) {
  const geometry = await page.evaluate(() => {
    const pane = document.querySelector('.kyraa-auth-pane')?.getBoundingClientRect();
    const outer = document.querySelector('.kyraa-auth-ring.ring-three')?.getBoundingClientRect();
    const inner = document.querySelector('.kyraa-auth-ring.ring-one')?.getBoundingClientRect();
    const photo = document.querySelector('.kyraa-auth-photo');
    const divider = document.querySelector('.kyraa-auth-divider-mark path');
    if (!pane || !outer || !inner || !photo || !divider) return { missing: true };
    const center = { x: inner.left + inner.width / 2, y: inner.top + inner.height / 2 };
    const allowedRadius = inner.width / 2 - 10;
    const selectors = [
      '#kyraa-auth-title', '.kyraa-auth-eyebrow', '.kyraa-auth-field input', '.kyraa-auth-terms',
      '.kyraa-auth-submit', '.kyraa-auth-divider', '.kyraa-auth-google-shell', '.kyraa-auth-google-message',
      '.kyraa-auth-google-diagnostic', '.kyraa-auth-switch', '.kyraa-auth-code-caption',
      '.kyraa-auth-code-fieldset legend', '.kyraa-auth-code-boxes input', '.kyraa-auth-code-actions button'
    ];
    const elements = [...document.querySelectorAll(selectors.join(','))].filter((element) => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden';
    });
    const cornerDistances = elements.flatMap((element) => {
      const box = element.getBoundingClientRect();
      return [
        [box.left, box.top], [box.right, box.top], [box.left, box.bottom], [box.right, box.bottom]
      ].map(([x, y]) => Math.hypot(x - center.x, y - center.y));
    });
    return {
      pane: { left: pane.left, right: pane.right, top: pane.top, bottom: pane.bottom },
      outer: { left: outer.left, right: outer.right, top: outer.top, bottom: outer.bottom },
      outerMargins: {
        left: outer.left - pane.left,
        right: pane.right - outer.right,
        top: outer.top - pane.top,
        bottom: pane.bottom - outer.bottom
      },
      maxCornerDistance: Math.max(...cornerDistances),
      allowedRadius,
      photoClip: getComputedStyle(photo).clipPath,
      imageClip: getComputedStyle(photo.querySelector('img')).clipPath,
      dividerPath: divider.getAttribute('d')
    };
  });

  assert(!geometry.missing, `${label}: geometry nodes are missing`);
  if (geometry.missing) return;
  for (const [edge, margin] of Object.entries(geometry.outerMargins)) {
    assert(margin >= 12, `${label}: outer ring margin at ${edge} is ${margin.toFixed(1)}px, expected at least 12px`);
  }
  assert(geometry.maxCornerDistance <= geometry.allowedRadius + 1, `${label}: form corner distance ${geometry.maxCornerDistance.toFixed(1)}px exceeds ${geometry.allowedRadius.toFixed(1)}px`);
  assert(geometry.imageClip.includes('polygon'), `${label}: photo image is not clipped to its diagonal`);
  assert(geometry.dividerPath === 'M100 0 L90 100', `${label}: diagonal stripe does not match photo clip`);
}

for (const viewport of viewports) {
  const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' });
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
  await page.route('**/auth/email/start*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ success: true, data: { message: 'A sign-in code has been sent if this email can receive mail.' } })
  }));
  await page.route('**/auth/google/status*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ configured: true, matchesClientId: true, code: 'configured' })
  }));

  await openModal(page);
  const suffix = `${viewport.width}x${viewport.height}`;
  await page.screenshot({ path: path.join(outputDir, `${suffix}-login.png`) });
  await assertNoHorizontalScroll(page, `${suffix} Login`);
  if (viewport.width >= 900) await assertDesktopGeometry(page, `${suffix} Login`);

  await page.locator('.kyraa-auth-switch button').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outputDir, `${suffix}-signup.png`) });
  await assertNoHorizontalScroll(page, `${suffix} Sign up`);
  if (viewport.width >= 900) await assertDesktopGeometry(page, `${suffix} Sign up`);
  await page.locator('input[aria-label="Email address"]').fill('auth-check@example.test');
  const terms = page.locator('.kyraa-auth-terms input[type="checkbox"]');
  if (await terms.count()) await terms.check();
  await page.locator('.kyraa-auth-form button[type="submit"]').click();
  await page.locator('.kyraa-auth-code-boxes').waitFor({ state: 'visible' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outputDir, `${suffix}-code.png`) });
  await assertNoHorizontalScroll(page, `${suffix} Code`);
  if (viewport.width >= 900) await assertDesktopGeometry(page, `${suffix} Code`);
  await page.close();
}

await browser.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Auth modal checks passed for ${viewports.map(({ width, height }) => `${width}x${height}`).join(', ')}. Screenshots: ${outputDir}`);
}
