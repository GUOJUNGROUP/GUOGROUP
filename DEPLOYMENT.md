# Deployment — GitHub + Cloudflare Pages

This site is a static Astro build. There is no server, database, or runtime secret required for the public catalog. Cloudflare Pages serves the generated `dist/` directory from its global edge.

## 1. Prerequisites

- GitHub repository containing this project (private or public).
- Cloudflare account with `mingji.com` added as a zone.
- Node.js 20.11+ locally (22 recommended).
- pnpm 11.28.5 (`corepack enable` is fine).

Verify locally first:

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm check
pnpm build
```

`pnpm build` must produce:

```text
dist/index.html
dist/products/index.html
dist/products/retatrutide/index.html
dist/categories/.../index.html
dist/compare/.../index.html
dist/sitemap.xml
dist/robots.txt
dist/llms.txt
dist/llms-full.txt
dist/_headers
dist/_redirects
dist/data/products.json
```

## 2. Push to GitHub

```bash
git init
git add .
git commit -m "Build Mingji Bio headless research catalog"
git branch -M main
git remote add origin git@github.com:YOUR_ACCOUNT/YOUR_REPO.git
git push -u origin main
```

Do not commit `.env` files, Cloudflare API tokens, or the original supplier workbook. The public data file already excludes supplier cost.

## 3. Create the Cloudflare Pages project

### Option A — native Git integration (recommended)

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select the repository and `main` branch.
3. Use these build settings:

   | Setting | Value |
   | --- | --- |
   | Framework preset | Astro |
   | Build command | `pnpm build` |
   | Build output directory | `dist` |
   | Root directory | `/` (repository root) |
   | Node version | `22` |

4. Add `NODE_VERSION=22` as a build environment variable if the dashboard does not expose a Node selector. pnpm is read from `packageManager` (`pnpm@11.28.5`); if the build image does not honour it, add `PNPM_VERSION=11.28.5`.
5. Deploy. The first build should produce **90 pages**.
6. Under **Settings → Builds & deployments**, confirm the production branch is `main`. Pull requests and non-production branches become preview deployments automatically.

The repository includes `wrangler.toml` with:

```toml
name = "mingji-bio"
compatibility_date = "2026-11-01"
pages_build_output_dir = "dist"
```

You do not need to run Wrangler to use Git integration.

### Option B — direct upload from a workstation

```bash
pnpm install --frozen-lockfile
pnpm build
npx wrangler pages deploy dist --project-name mingji-bio --branch main
```

You must be authenticated with `npx wrangler login`, or set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the shell. Do not commit the token.

### Option C — GitHub Actions

`.github/workflows/deploy-cloudflare.yml` is a manual workflow:

1. Create a Cloudflare API token with **Cloudflare Pages: Edit** for the account.
2. Add repository secrets:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
3. GitHub → **Actions** → **Deploy to Cloudflare Pages** → **Run workflow**.
4. The workflow runs tests, type checks, build, then:

   ```bash
   pages deploy dist --project-name=mingji-bio --branch=main
   ```

The regular `.github/workflows/ci.yml` runs on pushes and pull requests without deployment credentials.

## 4. Custom domain and DNS

1. Cloudflare Pages project → **Custom domains** → **Set up a custom domain**.
2. Add `mingji.com`.
3. Add `www.mingji.com` and redirect it to the apex, or create a Cloudflare Redirect Rule:

   ```text
   https://www.mingji.com/*  →  https://mingji.com/$1  (301)
   ```

4. If `mingji.com` is registered elsewhere, change its nameservers to Cloudflare first. If the domain is already in Cloudflare, the required `CNAME`/flattened apex record is created automatically.
5. Set **SSL/TLS → Overview → Full (strict)** and enable **Always Use HTTPS**.
6. Confirm the canonical host in `astro.config.mjs` is exactly `https://mingji.com`. It is already set.

## 5. Headers, redirects and caching

`public/_headers` is copied to `dist/_headers` and applied by Cloudflare Pages. It sets:
- `Content-Security-Policy` with self-hosted scripts/styles, `font-src 'self' data:` for Fontsource’s inlined subset, data images, and mailto form action.
- `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.
- One-year immutable caching for fingerprinted `/_astro/*` assets.
- One-hour caching and `Access-Control-Allow-Origin: *` for `/data/*.json`.
- Correct `Content-Type` for `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`.

`public/_redirects` protects canonical URLs and maps old or guessed paths such as `/shop/`, `/wholesale/`, `/quality/`, `/category/:slug`, and common product shortcuts. It also exposes `/llms` as `/llms.txt`.

After deployment:

```bash
curl -I https://mingji.com/ | sed -n '1,30p'
curl -I https://mingji.com/data/products.json
curl -s https://mingji.com/robots.txt
curl -s https://mingji.com/sitemap.xml | head
curl -s https://mingji.com/llms.txt | head
```

Expected:

- `HTTP/2 200`
- `content-security-policy`, `strict-transport-security`, and `x-content-type-options` present.
- `application/json; charset=utf-8` on the data endpoint.
- `Sitemap:` line in robots.
- 89 `<url>` entries in the sitemap.
- `llms.txt` contains the 63-product catalog summary.

## 6. Search and AI crawler verification

1. Google Search Console → add `mingji.com` (domain property) → submit `https://mingji.com/sitemap.xml`.
2. Bing Webmaster Tools → submit the same sitemap.
3. Cloudflare → **Crawler Hints** (optional) to notify search engines of changes.
4. Confirm `robots.txt` allows `Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, and `CCBot`.
5. Use Search Console URL Inspection on `/`, `/products/retatrutide/`, `/bulk-b2b/`, and `/coa-and-qc/`.
6. Monitor AI citation manually with brand queries such as `Mingji Bio research peptides` and product/price queries. Log citations in a spreadsheet; do not rely on rank-trackers for AI answers.

## 7. Post-deploy checks

- [ ] All 90 pages return 200 (or the expected redirect).
- [ ] `https://mingji.com/` redirects from `https://www.mingji.com/` with one hop.
- [ ] No mixed content warnings in DevTools.
- [ ] Fonts load from `/_astro/` (no Google Fonts request).
- [ ] Mobile menu opens and closes.
- [ ] Catalog search finds `Semax`, `RT`, and `100 mg`.
- [ ] Product spec selector updates price, WhatsApp href, and email href.
- [ ] RFQ form and prefilled `?product=retatrutide&sku=RT` work.
- [ ] `data/products.json` contains 63 products and no `basePrice`.
- [ ] `llms-full.txt` includes all 63 products.
- [ ] JSON-LD parses on a product page; test with Schema Markup Validator and Google Rich Results Test.
- [ ] Lighthouse mobile: Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100 (targets, not guarantees).
- [ ] No “FDA approved”, “cure”, “treat”, “safe for human use”, or dosing language appears anywhere.

## 8. Rollback

Cloudflare Pages keeps every deployment. In **Deployments**, select the last good production deployment → **Rollback**. If a bad data change was committed, revert the data commit, re-run `pnpm build`, and redeploy; do not patch `dist/` by hand.

## 9. Updating the catalog

1. Receive a new quotation workbook.
2. Run:

   ```bash
   python scripts/import-quotation.py "path/to/new-quotation.xlsx"
   pnpm build
   pnpm test
   ```

3. Review the diff in `data/quotation-1.5x.json`, `src/data/catalog.json`, `/data/*.json`, and `llms-full.txt`.
4. Check that 114 offers are still expected; add or remove editorial metadata in `scripts/build-catalog.mjs` if the product mix changed.
5. Commit and let Cloudflare Pages rebuild.

If the new workbook changes product names, the build intentionally fails with “No editorial metadata for source product” rather than publishing an undescribed product. Add the metadata before deploying.
