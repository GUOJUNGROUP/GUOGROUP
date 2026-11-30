# MJ Lab — Cloudflare Backup

This directory is a **static emergency backup**, not the production site.

- Production: `https://mjbiolab.com`
- Backup Worker: `mjbiolab-backup`
- **The backup is unpublished:** `workers_dev = false`, no custom domain, no route, no DNS.
- To use it in an emergency, set `workers_dev = true`, redeploy, then attach a
  temporary hostname only if needed. Re-disable it after the incident.
- No custom domain, no routes, no DNS changes.
- `robots.txt` and `_headers` deliberately mark the backup `noindex`.

## Rebuild the backup locally

```bash
pnpm build
python scripts/build-backup.py
npx wrangler deploy --config wrangler.backup.toml
```

The source archive is included at `/_backup/mjbiolab-source-2026-11-30.zip`
inside the backup. It excludes `.git`, `node_modules`, `dist`, screenshots,
exports and any local credentials.

## If GitHub becomes unavailable

1. Set `workers_dev = true` in `wrangler.backup.toml` and redeploy, or attach a
   temporary hostname in Cloudflare.
2. Open the temporary backup URL and verify the site.
3. Download the source archive from the backup if needed.
4. Point the production domain / DNS at the backup Worker only after an
   explicit decision; the backup itself is intentionally `noindex`.
