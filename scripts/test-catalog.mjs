/**
 * Catalog integrity tests. Run before build: pnpm test
 */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const source = JSON.parse(readFileSync(resolve(root, 'data/quotation-1.5x.json'), 'utf8'));
const catalog = JSON.parse(readFileSync(resolve(root, 'src/data/catalog.json'), 'utf8'));
const comparisonSource = readFileSync(resolve(root, 'src/data/comparisons.ts'), 'utf8');

assert.equal(source.length, 114, 'Source must contain 114 quotation rows');
assert.equal(catalog.stats.products, 63, 'Catalog must contain 63 products');
assert.equal(catalog.stats.offers, 114, 'Catalog must contain 114 offers');
assert.equal(catalog.products.length, 63);
assert.equal(catalog.categories.length, 9);
assert.equal(catalog.products.flatMap((product) => product.offers).length, 114);

const sourceRows = new Set(source.map((row) => row.sourceRow));
const catalogRows = new Set();
const slugs = new Set();
const skus = new Set();
const offerIds = new Set();

for (const product of catalog.products) {
  assert.ok(product.name && product.name.length > 1, `Product name missing: ${product.slug}`);
  assert.ok(product.slug && !slugs.has(product.slug), `Duplicate or missing slug: ${product.slug}`);
  slugs.add(product.slug);
  assert.ok(product.summary.length >= 70, `Summary too short: ${product.name}`);
  assert.ok(product.offers.length > 0, `No offers: ${product.name}`);
  assert.equal(product.offerCount, product.offers.length);
  assert.equal(product.priceFrom, Math.min(...product.offers.map((offer) => offer.price)));
  assert.equal(product.priceTo, Math.max(...product.offers.map((offer) => offer.price)));
  assert.ok(product.category, `Missing category: ${product.name}`);
  assert.ok(['Lyophilized powder', 'Liquid formulation', 'Aqueous laboratory solution', 'Solution'].includes(product.format), `Unexpected format: ${product.name}`);

  for (const offer of product.offers) {
    assert.ok(offer.sku && !skus.has(offer.sku), `Duplicate or missing SKU: ${offer.sku}`);
    skus.add(offer.sku);
    assert.ok(offer.id && !offerIds.has(offer.id), `Duplicate or missing offer ID: ${offer.id}`);
    offerIds.add(offer.id);
    assert.ok(sourceRows.has(offer.sourceRow), `Offer source row not in source: ${offer.sourceRow}`);
    assert.ok(!catalogRows.has(offer.sourceRow), `Source row used twice: ${offer.sourceRow}`);
    catalogRows.add(offer.sourceRow);
    assert.ok(Number.isFinite(offer.price) && offer.price > 0, `Invalid price: ${product.name} ${offer.packLabel}`);
    assert.equal(offer.currency, 'USD');
    assert.equal(offer.priceUnit, 'Box');
    assert.ok(offer.packLabel.includes('×'), `Bad pack label: ${offer.packLabel}`);
    assert.ok(offer.vialCount > 0, `Bad vial count: ${offer.packLabel}`);
    assert.ok(offer.actualContent.length > 0, `Missing actual content: ${offer.sku}`);
    assert.ok(!offer.actualContent.includes('114G'), `Raw 114G unit leaked: ${offer.sku}`);
    const sourceRow = source.find((row) => row.sourceRow === offer.sourceRow);
    assert.equal(offer.price, Number(sourceRow.listPriceUsd.toFixed(2)), `Price mismatch on row ${offer.sourceRow}`);
  }
}

assert.deepEqual([...catalogRows].sort((a, b) => a - b), [...sourceRows].sort((a, b) => a - b), 'All 114 source rows must map once');

const categoryProductCount = catalog.categories.reduce((sum, category) => sum + category.productCount, 0);
const categoryOfferCount = catalog.categories.reduce((sum, category) => sum + category.offerCount, 0);
assert.equal(categoryProductCount, 63, 'Category product counts must sum to 63');
assert.equal(categoryOfferCount, 114, 'Category offer counts must sum to 114');

for (const category of catalog.categories) {
  assert.ok(category.intro.length > 100, `Category intro too short: ${category.slug}`);
  assert.ok(category.focus.length === 3, `Category focus should have 3 items: ${category.slug}`);
}

const json = JSON.stringify(catalog);
assert.ok(!json.includes('basePrice'), 'Supplier cost must not appear in the public catalog');
assert.ok(!json.includes('supplierCost'), 'Supplier cost must not appear in the public catalog');

const comparisonSlugs = [...comparisonSource.matchAll(/slug:\s*'([^']+)'/g)].map((match) => match[1]);
assert.equal(new Set(comparisonSlugs).size, 4, 'Expected 4 comparison pages');

for (const required of [
  'src/pages/index.astro',
  'src/pages/products/index.astro',
  'src/pages/products/[slug].astro',
  'src/pages/categories/index.astro',
  'src/pages/categories/[slug].astro',
  'src/pages/coa-and-qc.astro',
  'src/pages/bulk-b2b.astro',
  'src/pages/faq.astro',
  'src/pages/compare/index.astro',
  'src/pages/compare/[slug].astro',
  'src/pages/privacy.astro',
  'src/pages/terms.astro',
  'src/pages/research-use-policy.astro',
  'public/_headers',
  'public/_redirects',
  'public/robots.txt',
]) {
  assert.ok(existsSync(resolve(root, required)), `Missing required file: ${required}`);
}

console.log(`Catalog integrity passed:
  ${catalog.stats.products} products
  ${catalog.stats.offers} offers (all ${source.length} source rows mapped once)
  ${catalog.stats.categories} categories
  ${comparisonSlugs.length} comparison pages
  Price range $${catalog.stats.minPrice}–$${catalog.stats.maxPrice} USD/box
  No supplier cost fields in public data`);
