/**
 * Local smoke test for the Cloudflare Workers Static Assets CSP and asset paths.
 * Serves dist/ with the same global security headers used in public/_headers.
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { chromePath } from './chrome-path.mjs';

const dist = resolve('dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' mailto:",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  'upgrade-insecure-requests',
].join('; ');

async function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const candidate = join(dist, clean);
  try {
    const info = await stat(candidate);
    if (info.isFile()) return candidate;
    if (info.isDirectory()) {
      const index = join(candidate, 'index.html');
      if ((await stat(index)).isFile()) return index;
    }
  } catch {}
  const html = join(dist, `${clean}.html`);
  try {
    if ((await stat(html)).isFile()) return html;
  } catch {}
  return join(dist, '404.html');
}

const server = http.createServer(async (request, response) => {
  try {
    const file = await resolveFile(request.url || '/');
    const body = await readFile(file);
    response.writeHead(file.endsWith('404.html') ? 404 : 200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Content-Security-Policy': csp,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'Cross-Origin-Opener-Policy': 'same-origin',
    });
    response.end(body);
  } catch (error) {
    response.writeHead(500);
    response.end(String(error));
  }
});

await new Promise((ok) => server.listen(4322, '127.0.0.1', ok));
const browser = await chromium.launch({
  headless: true,
  executablePath: chromePath,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
const failed = [];
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});
page.on('requestfailed', (request) => failed.push(`${request.url()} ${request.failure()?.errorText}`));

await page.goto('http://127.0.0.1:4322/', { waitUntil: 'networkidle' });
const home = await page.evaluate(async () => {
  await document.fonts.ready;
  const body = getComputedStyle(document.body).fontFamily;
  const h1 = getComputedStyle(document.querySelector('h1')).fontFamily;
  return {
    bodyFont: body,
    h1Font: h1,
    sourceSansLoaded: document.fonts.check('16px "Source Sans 3 Variable"'),
    sourceSerifLoaded: document.fonts.check('16px "Source Serif 4 Variable"'),
  };
});

await page.goto('http://127.0.0.1:4322/products/', { waitUntil: 'networkidle' });
await page.locator('[data-catalog-search]').fill('semax');
await page.waitForTimeout(250);
const filtered = await page.locator('[data-product-card]:visible').count();

await page.goto('http://127.0.0.1:4322/products/retatrutide/', { waitUntil: 'networkidle' });
await page.locator('[data-sku="MJ-RT-011"]').click();
const price = await page.locator('[data-selected-price]').innerText();

console.log(JSON.stringify({ home, filtered, price, errors, failed }, null, 2));
await browser.close();
server.close();
if (errors.length || failed.length || filtered !== 1 || price.trim() !== '$595.50') process.exit(1);
