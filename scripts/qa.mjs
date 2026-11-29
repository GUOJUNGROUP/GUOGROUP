import { chromium } from 'playwright-core';
import axe from 'axe-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromePath } from './chrome-path.mjs';

const base = 'http://127.0.0.1:4321';
const browser = await chromium.launch({
  headless: true,
  executablePath: chromePath,
});
mkdirSync(resolve('shots'), { recursive: true });

const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
  permissions: ['clipboard-read', 'clipboard-write'],
});
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', (error) => errors.push(`PAGEERROR: ${error.message}`));

const results = { errors, pages: {}, axe: {}, links: {}, interactions: {} };

const auditPages = [
  '/',
  '/products/',
  '/products/retatrutide/',
  '/products/matrixyl/',
  '/products/vitamin-d2/',
  '/categories/',
  '/categories/metabolic-incretin/',
  '/categories/lab-supplies/',
  '/coa-and-qc/',
  '/bulk-b2b/',
  '/faq/',
  '/compare/',
  '/compare/retatrutide-vs-tirzepatide/',
  '/about/',
  '/contact/',
  '/shipping/',
  '/research-use-policy/',
  '/privacy/',
  '/terms/',
  '/404/',
];

for (const path of auditPages) {
  const response = await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const pageInfo = await page.evaluate(() => {
    const parse = (selector) => [...document.querySelectorAll(selector)];
    const jsonLd = parse('script[type="application/ld+json"]').map((el) => {
      try {
        return JSON.parse(el.textContent || '{}');
      } catch (error) {
        return { parseError: String(error) };
      }
    });
    return {
      statusText: document.readyState,
      title: document.title,
      titleLength: document.title.length,
      descriptionLength: document.querySelector('meta[name="description"]')?.getAttribute('content')?.length || 0,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      h1Count: document.querySelectorAll('h1').length,
      h1: [...document.querySelectorAll('h1')].map((el) => el.textContent?.trim()),
      jsonLdCount: jsonLd.length,
      jsonLdTypes: jsonLd.map((item) => item['@type'] || 'invalid'),
      jsonLdErrors: jsonLd.filter((item) => item.parseError).length,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      imagesMissingAlt: [...document.images].filter((img) => !img.alt).length,
      internalLinks: [...new Set([...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')))],
    };
  });
  pageInfo.httpStatus = response?.status();
  results.pages[path] = pageInfo;

  if (pageInfo.overflowX > 1) errors.push(`Horizontal overflow ${path}: ${pageInfo.overflowX}px`);
  if (pageInfo.h1Count !== 1) errors.push(`H1 count ${path}: ${pageInfo.h1Count}`);
  if (pageInfo.jsonLdErrors) errors.push(`JSON-LD parse error ${path}`);

  for (const link of pageInfo.internalLinks) {
    if (!link || link.startsWith('//')) continue;
    results.links[link] = results.links[link] || { from: [], status: null };
    if (results.links[link].from.length < 4) results.links[link].from.push(path);
  }

  if (!['/404/'].includes(path)) {
    await page.addScriptTag({ content: axe.source });
    const axeResult = await page.evaluate(async () => {
      return await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
      });
    });
    results.axe[path] = axeResult.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })),
    }));
    if (axeResult.violations.length) {
      errors.push(`Axe ${path}: ${axeResult.violations.map((v) => `${v.id}(${v.nodes.length})`).join(', ')}`);
    }
  }
}

// Interaction: product spec selector and prefilled links.
await page.goto(`${base}/products/retatrutide/`, { waitUntil: 'networkidle' });
await page.locator('[data-sku="MJ-RT-011"]').click();
const selected = await page.locator('[data-selected-price]').innerText();
const waHref = await page.locator('[data-wa-link]').getAttribute('href');
results.interactions.productSelector = {
  selected,
  waHasSku: waHref?.includes('MJ-RT-011'),
  waHasPack: waHref?.includes('100%20mg'),
};
if (selected.trim() !== '$595.50') errors.push(`Spec selector price wrong: ${selected}`);

// Interaction: copy quote summary.
await page.locator('[data-copy-quote]').click();
await page.waitForTimeout(100);
const copyStatus = await page.locator('[data-copy-status]').innerText();
results.interactions.copyQuote = copyStatus;
if (!copyStatus.includes('copied')) errors.push(`Copy quote did not confirm: ${copyStatus}`);

// Interaction: catalog search + category filter + reset.
await page.goto(`${base}/products/`, { waitUntil: 'networkidle' });
await page.locator('[data-catalog-search]').fill('semax');
await page.waitForTimeout(250);
const semaxVisible = await page.locator('[data-product-card]:visible').count();
const semaxCount = await page.locator('[data-catalog-visible]').innerText();
await page.locator('[data-catalog-reset]').first().click();
await page.waitForTimeout(100);
await page.locator('[data-category-filter="skin-hair-aesthetic"]').click();
const skinVisible = await page.locator('[data-product-card]:visible').count();
await page.locator('[data-catalog-reset]').first().click();
await page.waitForTimeout(100);
const resetVisible = await page.locator('[data-product-card]:visible').count();
results.interactions.catalog = { semaxVisible, semaxCount, skinVisible, resetVisible };
if (semaxVisible !== 1) errors.push(`Catalog search expected 1 Semax, got ${semaxVisible}`);
if (skinVisible !== 4) errors.push(`Skin filter expected 4, got ${skinVisible}`);
if (resetVisible !== 63) errors.push(`Catalog reset expected 63, got ${resetVisible}`);

// Interaction: RFQ prefill from product query.
await page.goto(`${base}/bulk-b2b/?product=retatrutide&sku=RT`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const prefill = await page.locator('[name="products"]').inputValue();
results.interactions.rfqPrefill = prefill;
if (!prefill.includes('Retatrutide')) errors.push('RFQ prefill did not populate Retatrutide');

// Mobile menu and overflow.
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true });
const mpage = await mobile.newPage();
await mpage.goto(`${base}/`, { waitUntil: 'networkidle' });
const menu = mpage.locator('[data-menu-toggle]');
const mobileMenu = mpage.locator('[data-mobile-menu]');
await menu.click();
const menuOpen = await mobileMenu.isVisible();
await mpage.keyboard.press('Escape');
const menuClosed = await mobileMenu.isHidden();
const widths = {};
for (const [name, path] of [['home', '/'], ['catalog', '/products/'], ['product', '/products/retatrutide/'], ['bulk', '/bulk-b2b/']]) {
  await mpage.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  await mpage.emulateMedia({ reducedMotion: 'reduce' });
  widths[name] = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const mobileShot = name === 'catalog' ? 'mobile-catalog-final.png' : `mobile-${name}-final.png`;
  await mpage.screenshot({
    path: resolve('shots', mobileShot),
    fullPage: name !== 'catalog',
  });
}
results.interactions.mobileMenu = { menuOpen, menuClosed };
results.interactions.mobileOverflow = widths;
if (!menuOpen || !menuClosed) errors.push('Mobile menu did not open/close correctly');
for (const [name, overflow] of Object.entries(widths)) {
  if (overflow > 1) errors.push(`Mobile horizontal overflow ${name}: ${overflow}px`);
}

// Full desktop screenshot of key pages for review.
for (const [name, path] of [['home', '/'], ['catalog', '/products/'], ['product', '/products/retatrutide/'], ['bulk', '/bulk-b2b/'], ['quality', '/coa-and-qc/']]) {
  await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.screenshot({ path: resolve('shots', `desktop-${name}-final.png`), fullPage: true });
}

// Check every internal URL once.
for (const [link, record] of Object.entries(results.links)) {
  if (link.startsWith('mailto:') || link.startsWith('tel:') || link.startsWith('#')) continue;
  try {
    const response = await context.request.get(`${base}${link}`, { maxRedirects: 3 });
    record.status = response.status();
    if (response.status() >= 400) errors.push(`Broken internal link ${link} (${response.status()}) from ${record.from.join(', ')}`);
  } catch (error) {
    record.status = `ERR ${error.message}`;
    errors.push(`Broken internal link ${link}: ${error.message}`);
  }
}

writeFileSync(resolve('shots', 'qa-report.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify({
  errors,
  interactions: results.interactions,
  linkCount: Object.keys(results.links).length,
  axeViolations: Object.fromEntries(Object.entries(results.axe).filter(([, v]) => v.length).map(([k, v]) => [k, v.map((x) => x.id)])),
  pages: Object.fromEntries(Object.entries(results.pages).map(([k, v]) => [k, { status: v.httpStatus, titleLen: v.titleLength, descLen: v.descriptionLength, h1: v.h1Count, jsonLd: v.jsonLdTypes }])),
}, null, 2));

await browser.close();
