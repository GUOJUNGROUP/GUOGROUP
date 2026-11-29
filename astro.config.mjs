import { defineConfig } from 'astro/config';

// Static, edge-cacheable output. No server runtime is required for the public
// catalog; Cloudflare Pages serves pre-rendered HTML and the JSON data layer.
export default defineConfig({
  site: 'https://mjbiolab.com',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
});
