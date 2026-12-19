import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const indexPath = path.join(distDir, 'index.html');
const ssrEntryPath = path.join(ssrDir, 'entry-server.js');

async function prerender() {
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Client build missing at ${indexPath}`);
  }
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error(`SSR bundle missing at ${ssrEntryPath}`);
  }

  const template = fs.readFileSync(indexPath, 'utf8');
  const { render } = await import(pathToFileURL(ssrEntryPath).href);
  const appHtml = render('/');

  const marker = '<div id="root"></div>';
  if (!template.includes(marker)) {
    throw new Error(`Could not find "${marker}" in dist/index.html`);
  }

  // Prevent flashing prerendered homepage markup when a non-"/" CSR route is hard-loaded.
  const routeGuard =
    '<script>if(location.pathname!=="/"){var r=document.getElementById("root");if(r){r.innerHTML="";delete r.dataset.prerendered;}}</script>';

  const html = template.replace(
    marker,
    `<div id="root" data-prerendered="true">${appHtml}</div>${routeGuard}`
  );

  fs.writeFileSync(indexPath, html, 'utf8');
  fs.rmSync(ssrDir, { recursive: true, force: true });

  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(2);
  console.log(`[prerender] Injected "/" HTML into dist/index.html (${kb} kB) and cleaned dist-ssr/`);
}

prerender().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
