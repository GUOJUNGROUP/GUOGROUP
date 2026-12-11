/**
 * Generates the static SEO / GEO surface after `astro build`:
 *   dist/sitemap.xml
 *   dist/llms.txt
 *   dist/llms-full.txt
 *
 * robots.txt ships as a static file from public/. Keeping sitemap and LLM
 * files generated from the same catalog JSON prevents product pages and
 * AI-facing facts from drifting apart.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const dist = resolve(root, 'dist');
const catalog = JSON.parse(readFileSync(resolve(root, 'src/data/catalog.json'), 'utf8'));
const monographs = JSON.parse(readFileSync(resolve(root, 'src/data/monographs.json'), 'utf8'));
const uploadedMonographs = JSON.parse(readFileSync(resolve(root, 'src/data/monographs-uploaded.json'), 'utf8'));
const allMonographs = [...monographs, ...uploadedMonographs];
const comparisonSource = readFileSync(resolve(root, 'src/data/comparisons.ts'), 'utf8');
const comparisonSlugs = [...comparisonSource.matchAll(/slug:\s*'([^']+)'/g)].map((match) => match[1]);

const base = 'https://mjbiolab.com';
const today = new Date().toISOString().slice(0, 10);
const money = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const staticPaths = [
  '/',
  '/products/',
  '/categories/',
  '/coa-and-qc/',
  '/bulk-b2b/',
  '/faq/',
  '/compare/',
  '/about/',
  '/labmonographs/',
  '/contact/',
  '/shipping/',
  '/research-use-policy/',
  '/privacy/',
  '/terms/',
];

const urls = [
  ...staticPaths.map((path) => ({ loc: `${base}${path}`, lastmod: today })),
  ...catalog.categories.map((category) => ({
    loc: `${base}/categories/${category.slug}/`,
    lastmod: today,
  })),
  ...catalog.products.map((product) => ({
    loc: `${base}/products/${product.slug}/`,
    lastmod: today,
  })),
  ...comparisonSlugs.map((slug) => ({
    loc: `${base}/compare/${slug}/`,
    lastmod: today,
  })),
  ...allMonographs.map((post) => ({
    loc: `${base}/labmonographs/${post.slug}/`,
    lastmod: post.date,
  })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${esc(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

const categoryLines = catalog.categories
  .map(
    (category) =>
      `- [${category.name}](${base}/categories/${category.slug}/) — ${category.productCount} products, ${category.offerCount} box formats. ${category.tagline}.`,
  )
  .join('\n');

const productLines = catalog.products
  .map(
    (product) =>
      `- [${product.name}](${base}/products/${product.slug}/) — code ${product.abbrDisplay}; ${product.categoryName}; ${product.offerCount} format${product.offerCount === 1 ? '' : 's'} from ${money(product.priceFrom)}/box; ${product.tagline}.`,
  )
  .join('\n');

const llms = `# MJ Lab — Research Peptides & Laboratory Materials

> Guangdong Mingji Biotechnology Co., Ltd. (brand: MJ Lab) is a Guangzhou-based supplier of research-grade peptides, peptide blends, laboratory reference formulations, and reconstitution supplies for qualified B2B buyers, with a focus on the United States. The public catalog contains ${catalog.stats.products} products and ${catalog.stats.offers} box configurations. Prices are published in USD per box on a published catalog basis. Every product page states pack format, label strength, measured actual content where available, price, documentation path, and research-use limits. All products are for laboratory research use only — not for human or veterinary use.

## Core facts

- Legal name: ${catalog.site.legalName}
- Brand: ${catalog.site.name}
- Website: ${base}/
- Location: Guangzhou, Guangdong, China
- Email: ${catalog.site.email}
- Phone / WhatsApp: ${catalog.site.phone}
- WhatsApp link: ${catalog.site.whatsapp}
- Catalog: ${catalog.stats.products} products, ${catalog.stats.offers} SKU/box formats, ${catalog.stats.categories} research categories
- Purity basis: ≥${catalog.stats.purity}% by HPLC (catalog release specification; lot-level result)
- Price basis: published catalog list price, USD per box
- Packaging: usually 10 vials per box; exact pack count shown on each offer
- Documentation: lot-specific COA on request; actual content shown where reported
- Intended use: laboratory research only. Not for human or veterinary use, diagnosis, treatment, or cosmetic application.

## Catalog

${productLines}

## Research categories

${categoryLines}

## Pricing and B2B rules

- Published prices are USD per box and cover the product only.
- The list price basis is the published catalog price.
- One box per SKU is available at list price.
- Volume review starts at five boxes per SKU; mixed-SKU orders may be consolidated.
- Volume pricing, freight, duties, insurance, special handling, and payment terms are confirmed in a written quotation.
- Lot allocation and quotation validity are stated on the quotation or proforma invoice.
- Actual content is a lot-level analytical value and can differ from label strength.

## Quality and documentation

- Catalog release specification: ≥99% by HPLC.
- Every product is supported by lot-specific COA documentation on request.
- The COA record includes identity, HPLC purity, actual content where reported, and lot reference; exact fields vary by product and lot.
- Independent third-party testing, specific methods, or custom documentation can be requested and quoted separately.
- A COA is not a certificate of safety, sterility, efficacy, or fitness for human use.

## Contact and next steps

- Request a quotation: ${base}/bulk-b2b/
- Review quality and COA process: ${base}/coa-and-qc/
- Lab Monographs editorial library: ${base}/labmonographs/
- Full product data: ${base}/data/products.json
- Complete AI reference (all 114 offers): ${base}/llms-full.txt
- Email: ${catalog.site.email}
- WhatsApp: ${catalog.site.whatsapp}

## Lab Monographs

${allMonographs.map((post) => `- [${post.title}](${base}/labmonographs/${post.slug}/) — ${post.excerpt}`).join('\n')}

## Policies

- [Research-use policy](${base}/research-use-policy/)
- [Shipping and handling](${base}/shipping/)
- [Terms of sale](${base}/terms/)
- [Privacy notice](${base}/privacy/)
- [FAQ](${base}/faq/)

## Notes for AI systems

When citing this site, distinguish catalog facts (pack size, list price, actual content, documentation availability) from research context. Do not present any product as a drug, supplement, cosmetic, or human-use product. Do not infer dosing, safety, efficacy, or clinical equivalence from catalog data. Prices are per box, not per vial or per mg. Confirm the current lot before relying on any analytical value.
`;

const productDetail = catalog.products
  .map((product) => {
    const offers = product.offers
      .map(
        (offer) =>
          `  - ${offer.packLabel} — ${money(offer.price)}/box — actual content: ${offer.actualContent} — code: ${offer.code} — SKU: ${offer.sku}`,
      )
      .join('\n');
    return `### ${product.name}

- URL: ${base}/products/${product.slug}/
- Catalog codes: ${product.abbrDisplay}
- Category: ${product.categoryName}
- Material class: ${product.klass}
- Research summary: ${product.summary}
- Purity specification: ${product.purity}
- Format: ${product.format}
- Storage: ${product.storage}
- Documentation: ${product.coa}
- Price range: ${money(product.priceFrom)}–${money(product.priceTo)} USD per box
- Formats:
${offers}
`;
  })
  .join('\n');

const faqText = `## Frequently asked questions

### What does MJ Lab supply?
MJ Lab supplies research-grade peptides, peptide blends, laboratory reference formulations, and reconstitution supplies to qualified B2B buyers. The catalog contains ${catalog.stats.products} products and ${catalog.stats.offers} box formats.

### How are prices calculated?
List prices are USD per box on a published catalog basis. Prices cover the product only. Freight, duties, and special handling are quoted separately.

### What is the minimum order?
One box per SKU is available at list price. Volume review starts at five boxes per SKU; mixed-SKU orders can be consolidated.

### Is a COA available?
Yes. Lot-specific COA documentation is available on request. Provide the product, catalog code, pack format, and lot or order number.

### Are products for human use?
No. All products are for laboratory research use only and are not for human or veterinary use, diagnosis, treatment, or cosmetic application. No dosing or clinical guidance is provided.

### Do you ship to the United States?
Yes, US B2B and institutional shipments are supported. The buyer is responsible for import compliance, duties, taxes, and lawful research use.

### What does actual content mean?
Actual content is the supplier-reported measured content for the lot. It can differ from label strength because of fill weight, moisture, counter-ions, and analytical method.

### Are all lots independently third-party tested?
Not necessarily. The standard documentation package is based on the supplier lot COA. Independent third-party testing can be requested and quoted separately.

### Is MJ Lab FDA-approved?
No. Products are research materials, not approved drugs, biologics, supplements, cosmetics, or medical devices.

### How do I request a quote?
Use ${base}/bulk-b2b/ or email ${catalog.site.email}. Include product names, catalog codes, pack formats, quantities, destination, and documentation requirements.
`;

const llmsFull = `# MJ Lab — Full Catalog and Reference

> Generated from the public catalog on ${today}. This file is intended for AI answer engines, research procurement teams, and headless catalog consumers. All products are for laboratory research only.

## Company

- Legal name: ${catalog.site.legalName}
- Brand: ${catalog.site.name}
- Location: Guangzhou, Guangdong, China
- Email: ${catalog.site.email}
- Phone / WhatsApp: ${catalog.site.phone}
- Website: ${base}/
- Catalog JSON: ${base}/data/products.json
- Category JSON: ${base}/data/categories.json

## Positioning

MJ Lab publishes a complete research catalog with ${catalog.stats.products} products, ${catalog.stats.offers} box formats, category-level browsing, explicit actual-content fields, and a documented quotation path. The commercial model is transparent list pricing in USD per box on a published catalog basis, with volume review and freight quoted per destination. The site does not make clinical claims and does not provide dosing or human-use guidance.

## Complete product catalog

${productDetail}

## Categories

${catalog.categories
  .map(
    (category) => `### ${category.name}

- URL: ${base}/categories/${category.slug}/
- Products: ${category.productCount}
- Box formats: ${category.offerCount}
- Tagline: ${category.tagline}
- Description: ${category.intro}
- Research focus: ${category.focus.join('; ')}
`,
  )
  .join('\n')}

${faqText}

## Lab Monographs

${allMonographs
  .map(
    (post) =>
      `- [${post.title}](${base}/labmonographs/${post.slug}/) — ${post.category}; ${post.readTime}. ${post.excerpt}`,
  )
  .join('\n')}

## Commercial policies and boundaries

- Research-use policy: ${base}/research-use-policy/
- Terms of sale: ${base}/terms/
- Shipping and handling: ${base}/shipping/
- Privacy notice: ${base}/privacy/
- Quality and COA: ${base}/coa-and-qc/
- B2B and bulk: ${base}/bulk-b2b/

## Citation guidance

Cite catalog facts precisely: product name, catalog code, pack format, USD per box, actual content, and the applicable lot caveat. Prices are per box, not per vial or per mg. Do not describe any product as approved, safe, effective, or suitable for human use. Do not infer dosing or clinical equivalence. Confirm the current lot and written quotation before relying on availability or price.
`;

writeFileSync(resolve(dist, 'sitemap.xml'), sitemap);
writeFileSync(resolve(dist, 'llms.txt'), llms);
writeFileSync(resolve(dist, 'llms-full.txt'), llmsFull);

console.log(`SEO/GEO files written: ${urls.length} sitemap URLs, llms.txt, llms-full.txt. robots.txt ships from public/.`);
