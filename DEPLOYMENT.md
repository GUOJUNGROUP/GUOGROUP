# Deployment — GitHub + Cloudflare Workers Static Assets

This project is a static Astro build deployed as an **assets-only Cloudflare Worker**. There is no application server, database, or runtime secret required for the public catalog. The Worker serves the generated `dist/` directory from Cloudflare's edge.

The production repository is:

```text
https://github.com/GUOJUNGROUP/GUOGROUP
```

The Worker is named `guogroup`.

**Live preview:** `https://guogroup.guojun-bdc.workers.dev`

The latest Cloudflare Workers build on `main` is successful. The preview passes the local and live smoke tests. `mjbiolab.com` and `www.mjbiolab.com` are attached as custom domains with proxied DNS records; `www` returns a 301 to the apex.

## 1. Prerequisites

- GitHub repository with write access.
- Cloudflare account `bdc2c0f3fa67e99ec6537288e56f92d9`.
- Node.js 20.11+ locally (22 recommended).
- pnpm 11.28.5.

Verify locally:

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm check
pnpm build
pnpm dlx wrangler@latest deploy --dry-run
```

The build must produce:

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
git add .
git commit -m "Build Mingji Bio headless research catalog"
git push origin main
```

Do not commit `.env` files, Cloudflare API tokens, or the original supplier workbook. The public data file excludes supplier cost.

## 3. The Wrangler configuration

`wrangler.toml` is intentionally a Workers Static Assets configuration, **not** a Pages configuration:

```toml
name = "guogroup"
compatibility_date = "2026-11-01"
workers_dev = true

main = "./worker/index.js"

[assets]
directory = "./dist"
binding = "ASSETS"
not_found_handling = "404-page"
html_handling = "force-trailing-slash"
run_worker_first = true
```

Key points:

- `worker/index.js` is a small host-level redirect: it sends `www.mjbiolab.com` to `https://mjbiolab.com` with a 301, preserving path and query string.
- Every other request is handed to `env.ASSETS.fetch`, so normal static asset routing and the custom 404 page are preserved.
- `directory` points at the Astro output. Do not point it at `public/`.
- `_headers` and `_redirects` are supported by Workers Static Assets and are copied from `public/` into `dist/` by Astro.
- `force-trailing-slash` keeps the canonical URL shape consistent with the sitemap and internal links.
- `404-page` serves `dist/404.html` for unknown routes.

### Why the first Cloudflare build failed

The initial Worker was connected to a repository whose `wrangler.toml` still contained the Pages-only setting:

```toml
pages_build_output_dir = "dist"
```

Workers Builds runs `wrangler deploy`, which ignored that Pages setting and found no `[assets]` directory, producing:

```text
If are uploading a directory of assets, you can either:
- Specify the path to the directory of assets via the command line: (ex: `npx wrangler deploy --assets=./dist`)
- Or add the following to your "wrangler.toml" file:

[assets]
directory = "./dist"
```

The configuration now includes `[assets]` and has been validated locally with:

```bash
pnpm dlx wrangler@latest deploy --dry-run
```

That dry run reads the built assets from `dist/` and exits cleanly. No `main` script is required.

## 4. Connect GitHub to Cloudflare (Workers Builds)

1. Cloudflare Dashboard → **Workers & Pages** → **Create**.
2. Choose **Workers** → **Import a repository**.
3. Select `GUOJUNGROUP/GUOGROUP`.
4. Worker name: **`guogroup`** (must match `wrangler.toml`).
5. Build settings:

   | Setting | Value |
   | --- | --- |
   | Root directory | `/` |
   | Build command | `pnpm build` |
   | Deploy command | `npx wrangler deploy` |
   | Node version | `22` |

6. Add `NODE_VERSION=22` as a build environment variable if the build image does not expose a Node selector.
7. Save and deploy.

The build should show:

```text
Build: pnpm build
Deploy: npx wrangler deploy
Read 211 files from the assets directory .../dist
Uploaded ...
Deployed guogroup triggers
```

The default URL is:

```text
https://guogroup.<your-workers-subdomain>.workers.dev
```

The exact subdomain is shown under the Worker's **Settings → Domains & Routes**.

## 5. Re-deploy after a fix

Cloudflare Workers Builds re-runs automatically on a push to the connected production branch (`main`). If the old deployment remains visible:

1. Open **Workers & Pages → guogroup → Deployments**.
2. Choose **Retry build** or **Deploy latest commit**.
3. Confirm the build uses the new `wrangler.toml` with `[assets]`.
4. If Cloudflare cached the previous commit, wait for the new commit to appear; the commit is `19348a5` or later.

Do not use `wrangler pages deploy` for this Worker. That command creates a Pages project, not the `guogroup` Worker.

## 6. Custom domain and DNS

The canonical production domain is `https://mjbiolab.com`.

1. Confirm `mjbiolab.com` is a zone in the same Cloudflare account. Its current nameservers are `piotr.ns.cloudflare.com` and `karina.ns.cloudflare.com`.
2. Worker → **Settings → Domains & Routes → Add → Custom domain**.
3. Add `mjbiolab.com` and `www.mjbiolab.com`. Both are attached in the current account and resolve through Cloudflare.
4. Cloudflare creates proxied `AAAA 100::` records for both hostnames. If you recreate the custom domains later, verify that these records exist in the zone's DNS table.
5. Do **not** add a separate `www` Redirect Rule: `worker/index.js` returns a 301 from `www.mjbiolab.com` to the apex, preserving path and query string, and also upgrades HTTP to HTTPS.
6. Set **SSL/TLS → Overview → Full (strict)** and enable **Always Use HTTPS** as an additional zone-level control.
7. Keep `astro.config.mjs` `site` at `https://mjbiolab.com`.

If the zone is not in the account, delegate its nameservers to Cloudflare first. The Worker can remain available on `workers.dev` during propagation.

## 7. Headers, redirects and caching

`public/_headers` and `public/_redirects` are supported by Workers Static Assets. They provide:

- `Content-Security-Policy` with self-hosted scripts/styles, `font-src 'self' data:` for Fontsource's inlined subset, data images, and mailto form action.
- `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.
- One-year immutable caching for fingerprinted `/_astro/*` assets.
- One-hour caching and `Access-Control-Allow-Origin: *` for `/data/*.json`.
- Correct `Content-Type` for `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`.
- Canonical trailing-slash and legacy-path redirects.

After deployment:

```bash
curl -I https://guogroup.<subdomain>.workers.dev/ | sed -n '1,30p'
curl -I https://guogroup.<subdomain>.workers.dev/data/products.json
curl -s https://guogroup.<subdomain>.workers.dev/robots.txt
curl -s https://guogroup.<subdomain>.workers.dev/sitemap.xml | head
curl -s https://guogroup.<subdomain>.workers.dev/llms.txt | head
```

Expected:

- `HTTP/2 200`
- CSP and HSTS headers present.
- `application/json; charset=utf-8` on the data endpoint.
- `Sitemap:` line in robots.
- 89 `<url>` entries in the sitemap.
- 63 product links in `llms.txt`.

Workers Static Assets does not expose Pages' `_routes.json`; the Worker is assets-only, so no routes file is required.

## 8. Search and AI crawler verification

1. Google Search Console → add `mjbiolab.com` (domain property) → submit `https://mjbiolab.com/sitemap.xml`.
2. Bing Webmaster Tools → submit the same sitemap.
3. Confirm `robots.txt` allows `Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, and `CCBot`.
4. Inspect `/`, `/products/retatrutide/`, `/bulk-b2b/`, and `/coa-and-qc/` in Search Console.
5. Monitor AI citations manually for `Mingji Bio research peptides` and product/price queries.

## 9. Post-deploy checks

- [ ] All 90 pages return 200 (or the expected redirect).
- [ ] `/`, `/products/`, and `/products/retatrutide/` render with CSS and fonts.
- [ ] No mixed-content warnings in DevTools.
- [ ] Fonts load from `/_astro/` (no Google Fonts request).
- [ ] Mobile menu opens and closes.
- [ ] Catalog search finds `Semax`, `RT`, and `100 mg`.
- [ ] Product spec selector updates price, WhatsApp href, and email href.
- [ ] RFQ form and `?product=retatrutide&sku=RT` prefill work.
- [ ] `data/products.json` contains 63 products and no `basePrice`.
- [ ] `llms-full.txt` includes all 63 products and 114 offers.
- [ ] JSON-LD parses on a product page; test with Schema Markup Validator and Google Rich Results Test.
- [ ] Lighthouse mobile: Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100 (targets, not guarantees).
- [ ] No “FDA approved”, “cure”, “treat”, “safe for human use”, or dosing language appears anywhere.

## 10. Rollback

Cloudflare keeps Worker versions. In **Workers & Pages → guogroup → Deployments**, select a previous successful deployment and roll back. For a bad data change, revert the commit, rebuild, and redeploy; do not patch `dist/` by hand.

## 11. Updating the catalog

1. Receive a new quotation workbook.
2. Run:

   ```bash
   python scripts/import-quotation.py "path/to/new-quotation.xlsx"
   pnpm build
   pnpm test
   pnpm dlx wrangler@latest deploy --dry-run
   ```

3. Review the diff in `data/quotation-1.5x.json`, `src/data/catalog.json`, `/data/*.json`, and `llms-full.txt`.
4. Check that 114 offers are still expected; add or remove editorial metadata in `scripts/build-catalog.mjs` if the product mix changed.
5. Commit and let Cloudflare Workers Builds deploy the new version.

If the new workbook changes product names, the build intentionally fails with “No editorial metadata for source product” rather than publishing an undescribed product.

## 12. Optional GitHub Actions deployment

`.github/workflows/deploy-cloudflare.yml` uses `cloudflare/wrangler-action@v3` with `command: deploy`.

Add repository secrets:

- `CLOUDFLARE_API_TOKEN` — token with **Account → Workers Scripts → Edit** and **Account → Workers R2 Storage → Edit** if needed for assets upload; include the target account.
- `CLOUDFLARE_ACCOUNT_ID` — `bdc2c0f3fa67e99ec6537288e56f92d9`.

Then run **Actions → Deploy to Cloudflare Workers → Run workflow**. The GitHub integration is still the primary deployment path; the Action is a fallback for manual deployments.

## 13. Local production check

```bash
pnpm build
pnpm qa:csp       # serves dist/ with the production CSP
pnpm preview      # visual check at http://127.0.0.1:4321
```
