/**
 * Post-deployment smoke test against the live Worker.
 * Usage: node scripts/live-smoke.mjs https://guogroup.guojun-bdc.workers.dev
 */
import { chromium } from 'playwright-core';
import { chromePath } from './chrome-path.mjs';

const base = (process.argv[2] || 'https://guogroup.guojun-bdc.workers.dev').replace(/\/$/, '');
const browser = await chromium.launch({ headless: true, executablePath: chromePath });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
const failed = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', (err) => errors.push(`PAGEERROR: ${err.message}`));
page.on('requestfailed', (req) => failed.push(`${req.url()} ${req.failure()?.errorText}`));

async function load(path) {
  const response = await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  return response?.status();
}

const homeStatus = await load('/');
const home = await page.evaluate(async () => {
  await document.fonts.ready;
  return {
    title: document.title,
    h1: document.querySelector('h1')?.textContent?.trim(),
    bodyFont: getComputedStyle(document.body).fontFamily,
    sourceSansLoaded: document.fonts.check('16px "Source Sans 3 Variable"'),
    sourceSerifLoaded: document.fonts.check('16px "Source Serif 4 Variable"'),
    horizontalOverflow: document.documentElement.scrollWidth - window.innerWidth,
  };
});

await load('/products/');
await page.locator('[data-catalog-search]').fill('semax');
await page.waitForTimeout(300);
const catalogVisible = await page.locator('[data-product-card]:visible').count();

await load('/products/retatrutide/');
await page.locator('[data-sku="MJ-RT-011"]').click();
const selectedPrice = await page.locator('[data-selected-price]').innerText();
const waHref = await page.locator('[data-wa-link]').getAttribute('href');

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
await mobile.goto(`${base}/`, { waitUntil: 'networkidle' });
const mobileOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

const output = {
  base,
  homeStatus,
  home,
  catalogVisible,
  selectedPrice,
  waHasSku: waHref?.includes('MJ-RT-011'),
  mobileOverflow,
  errors,
  failed,
};
console.log(JSON.stringify(output, null, 2));
await browser.close();
if (
  errors.length ||
  failed.length ||
  homeStatus !== 200 ||
  home.horizontalOverflow > 1 ||
  mobileOverflow > 1 ||
  catalogVisible !== 1 ||
  selectedPrice.trim() !== '$595.50'
) {
  process.exit(1);
}
