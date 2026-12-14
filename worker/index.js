/**
 * MJ Lab site Worker.
 *
 * 1. Canonicalises HTTP and www traffic to https://mjbiolab.com.
 * 2. Serves the private, unlinked article uploader at ADMIN_PATH.
 * 3. Delegates every other request to the static ASSETS binding.
 *
 * The uploader has no public navigation entry and is deliberately excluded
 * from the sitemap and llms files. It is protected by HTTP Basic Auth.
 */

const ADMIN_REALM = 'MJ Lab Admin';
const REPO = 'GUOJUNGROUP/GUOGROUP';
const BRANCH = 'main';
const UPLOADED_FILE = 'src/data/monographs-uploaded.json';
const PRODUCTS_FILE = 'src/data/products-uploaded.json';
const PRODUCT_CATEGORIES = {
  'metabolic-incretin': { name: 'Metabolic & Incretin Research', short: 'Metabolic' },
  'repair-immune': { name: 'Repair & Immune Research', short: 'Repair' },
  'mitochondrial-longevity': { name: 'Mitochondrial & Longevity Research', short: 'Longevity' },
  'growth-hormone-igf': { name: 'Growth Hormone & IGF Research', short: 'Growth' },
  'neuro-melanocortin': { name: 'Neuro & Melanocortin Research', short: 'Neuro' },
  'skin-hair-aesthetic': { name: 'Skin, Hair & Aesthetic Research', short: 'Skin' },
  'peptide-blends': { name: 'Peptide Blends & Stacks', short: 'Blends' },
  'vitamins-specialty': { name: 'Vitamins, Antioxidants & Specialty', short: 'Specialty' },
  'lab-supplies': { name: 'Reconstitution & Lab Supplies', short: 'Supplies' },
};
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.protocol === 'http:' || url.hostname === 'www.mjbiolab.com') {
      url.protocol = 'https:';
      if (url.hostname === 'www.mjbiolab.com') {
        url.hostname = 'mjbiolab.com';
      }
      return Response.redirect(url.toString(), 301);
    }

    const adminPath = (env.ADMIN_PATH || '').replace(/\/+$/, '');
    if (adminPath && (url.pathname === adminPath || url.pathname === `${adminPath}/` || url.pathname === `${adminPath}/upload` || url.pathname === `${adminPath}/product`)) {
      return handleAdmin(request, env, url, adminPath);
    }

    return env.ASSETS.fetch(request);
  },
};

function adminHeaders() {
  return {
    'Cache-Control': 'no-store, max-age=0',
    'Content-Security-Policy':
      "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow',
  };
}

function challenge() {
  return new Response('Authentication required.', {
    status: 401,
    headers: {
      ...adminHeaders(),
      'WWW-Authenticate': `Basic realm="${ADMIN_REALM}", charset="UTF-8"`,
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

function html(body, status = 200) {
  return new Response(body, {
    status,
    headers: {
      ...adminHeaders(),
      'Content-Type': 'text/html; charset=utf-8',
    },
  });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function isAuthorized(request, env) {
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD_HASH) return false;
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ')) return false;

  let decoded;
  try {
    const binary = atob(header.slice(6));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    decoded = new TextDecoder().decode(bytes);
  } catch {
    return false;
  }

  const separator = decoded.indexOf(':');
  if (separator < 0) return false;

  const username = decoded.slice(0, separator);
  const password = decoded.slice(separator + 1);
  if (!safeEqual(username, env.ADMIN_USERNAME)) return false;

  const [salt, expected] = String(env.ADMIN_PASSWORD_HASH).split(':');
  if (!salt || !expected) return false;
  const actual = await sha256Hex(`${salt}:${password}`);
  return safeEqual(actual, expected.toLowerCase());
}

function encodeBase64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function decodeBase64Utf8(value) {
  const binary = atob(value.replace(/\s/g, ''));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function parseSections(body) {
  const lines = String(body).replace(/\r\n/g, '\n').split('\n');
  const sections = [];
  let current = { heading: 'Overview', paragraphs: [], bullets: [] };
  let paragraph = [];

  const flushParagraph = () => {
    const text = paragraph.join(' ').trim();
    if (text) current.paragraphs.push(text);
    paragraph = [];
  };

  const flushSection = () => {
    flushParagraph();
    if (current.heading && (current.paragraphs.length || current.bullets.length)) {
      sections.push(current);
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('## ')) {
      flushSection();
      current = { heading: line.slice(3).trim() || 'Section', paragraphs: [], bullets: [] };
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      flushParagraph();
      current.bullets.push(line.slice(2).trim());
    } else if (!line) {
      flushParagraph();
    } else {
      paragraph.push(line);
    }
  }

  flushSection();
  return sections;
}

function wordCount(article) {
  const parts = [article.intro, article.takeaway];
  for (const section of article.sections) {
    parts.push(section.heading, ...(section.paragraphs || []), ...(section.bullets || []));
  }
  return parts.join(' ').split(/\s+/).filter(Boolean).length;
}

function adminPage(adminPath, options = {}) {
  const { error = '', notice = '' } = options;
  return html(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>MJ Lab — Article upload</title>
  <style>
    :root { color-scheme: dark; --ink:#082019; --paper:#f4f0e5; --lime:#d9ef86; --coral:#d46b48; --line:rgba(244,240,229,.16); }
    * { box-sizing: border-box; }
    body { margin:0; background:var(--ink); color:var(--paper); font:15px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif; }
    main { width:min(760px, calc(100% - 32px)); margin:48px auto 80px; }
    .kicker { color:var(--lime); font:11px/1.4 ui-monospace,monospace; letter-spacing:.12em; text-transform:uppercase; }
    h1 { margin:8px 0 10px; font-size:clamp(2rem, 6vw, 3.2rem); line-height:1; letter-spacing:-.04em; }
    p.lead { color:rgba(244,240,229,.65); max-width:620px; margin:0 0 28px; }
    .notice, .error { margin:0 0 22px; padding:12px 14px; border:1px solid var(--line); border-left:3px solid var(--lime); background:rgba(217,239,134,.08); }
    .error { border-left-color:var(--coral); background:rgba(212,107,72,.08); }
    form { display:grid; gap:16px; padding:22px; border:1px solid var(--line); background:rgba(244,240,229,.035); }
    label { display:grid; gap:6px; color:rgba(244,240,229,.72); font-size:12px; font-weight:600; }
    input, select, textarea { width:100%; border:1px solid var(--line); background:rgba(0,0,0,.18); color:var(--paper); padding:10px 12px; font:inherit; border-radius:2px; }
    textarea { resize:vertical; min-height:260px; font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:13px; line-height:1.6; }
    input:focus, select:focus, textarea:focus { outline:2px solid var(--lime); outline-offset:1px; }
    .row { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
    button { justify-self:start; border:0; background:var(--lime); color:var(--ink); padding:12px 18px; font:650 14px/1 system-ui,sans-serif; cursor:pointer; }
    button:hover { background:var(--paper); }
    .hint { color:rgba(244,240,229,.45); font-size:11px; line-height:1.5; }
    .panel { margin-top:46px; padding-top:30px; border-top:1px solid var(--line); }
    .panel h2 { margin:8px 0 10px; font-size:clamp(1.8rem,5vw,2.8rem); line-height:1.05; letter-spacing:-.035em; }
    .panel .lead { margin-bottom:22px; }
    @media (max-width:620px) { .row { grid-template-columns:1fr; } }
  </style>
</head>
<body>
  <main>
    <p class="kicker">Private editorial desk</p>
    <h1>Upload an article.</h1>
    <p class="lead">This page is not linked from the website and is excluded from the sitemap and llms files. Uploading commits the article to the public Lab Monographs library and triggers a Cloudflare build.</p>
    ${notice ? `<div class="notice">${escapeHtml(notice)}</div>` : ''}
    ${error ? `<div class="error">${escapeHtml(error)}</div>` : ''}
    <form method="post" action="${escapeHtml(adminPath)}/upload">
      <div class="row">
        <label>Title
          <input name="title" required maxlength="200" autocomplete="off" />
        </label>
        <label>Slug
          <input name="slug" maxlength="90" autocomplete="off" placeholder="optional — generated from title" />
        </label>
      </div>
      <div class="row">
        <label>Category
          <select name="category">
            <option>Lab operations</option>
            <option>Analytical records</option>
            <option>Procurement</option>
            <option>Handling &amp; storage</option>
            <option>Reference materials</option>
            <option>Blends</option>
            <option>Compliance</option>
          </select>
        </label>
        <label>Read time
          <input name="readTime" maxlength="30" placeholder="optional — calculated automatically" />
        </label>
      </div>
      <label>Excerpt
        <textarea name="excerpt" required maxlength="600" style="min-height:76px"></textarea>
      </label>
      <label>Intro
        <textarea name="intro" maxlength="2000" style="min-height:96px" placeholder="Optional lead paragraph"></textarea>
      </label>
      <label>Body
        <textarea name="body" required placeholder="## Heading&#10;Paragraph text.&#10;&#10;- Bullet one&#10;- Bullet two"></textarea>
      </label>
      <p class="hint">Use <code>## Heading</code> for sections, blank lines for paragraphs, and <code>- </code> for bullets. The article is committed to the public library after upload.</p>
      <label>Working takeaway
        <textarea name="takeaway" maxlength="800" style="min-height:76px" placeholder="Optional closing takeaway"></textarea>
      </label>
      <button type="submit">Upload article</button>
    </form>

    <section class="panel">
      <p class="kicker">Product publishing</p>
      <h2>Upload a product.</h2>
      <p class="lead">Adds one product and one box offer to the public catalogue. Keywords are used for catalogue search and Product schema; separate each keyword with an English comma (<code>,</code>).</p>
      <form method="post" action="${escapeHtml(adminPath)}/product" enctype="multipart/form-data">
        <div class="row">
          <label>Product name
            <input name="name" required maxlength="160" autocomplete="off" />
          </label>
          <label>Slug
            <input name="slug" maxlength="90" autocomplete="off" placeholder="optional — generated from name" />
          </label>
        </div>
        <div class="row">
          <label>Category
            <select name="category">
              <option value="metabolic-incretin">Metabolic &amp; Incretin Research</option>
              <option value="repair-immune">Repair &amp; Immune Research</option>
              <option value="mitochondrial-longevity">Mitochondrial &amp; Longevity Research</option>
              <option value="growth-hormone-igf">Growth Hormone &amp; IGF Research</option>
              <option value="neuro-melanocortin">Neuro &amp; Melanocortin Research</option>
              <option value="skin-hair-aesthetic">Skin, Hair &amp; Aesthetic Research</option>
              <option value="peptide-blends">Peptide Blends &amp; Stacks</option>
              <option value="vitamins-specialty">Vitamins, Antioxidants &amp; Specialty</option>
              <option value="lab-supplies">Reconstitution &amp; Lab Supplies</option>
            </select>
          </label>
          <label>Catalog code
            <input name="code" maxlength="40" autocomplete="off" placeholder="e.g. RT / BC5" />
          </label>
        </div>
        <div class="row">
          <label>Price USD / box
            <input name="price" type="number" min="0.01" step="0.01" required />
          </label>
          <label>Vials / box
            <input name="vialCount" type="number" min="1" step="1" value="10" />
          </label>
        </div>
        <div class="row">
          <label>Pack label
            <input name="packLabel" required maxlength="120" placeholder="e.g. 10 mg × 10 vials" />
          </label>
          <label>Strength
            <input name="strength" maxlength="60" placeholder="e.g. 10 mg" />
          </label>
        </div>
        <label>Actual content
          <input name="actualContent" maxlength="120" placeholder="e.g. 10.65 mg; or N/A" />
        </label>
        <label>Product image (optional)
          <input name="image" type="file" accept="image/png,image/jpeg,image/webp" />
        </label>
        <p class="hint">PNG, JPEG or WebP, up to 6 MB. The image is stored under <code>/images/products/uploads/</code> and used on the product card and product page.</p>
        <label>Tagline
          <input name="tagline" maxlength="160" placeholder="Short catalogue line" />
        </label>
        <label>Summary
          <textarea name="summary" required maxlength="1200" style="min-height:110px"></textarea>
        </label>
        <label>Keywords
          <input name="keywords" maxlength="1200" placeholder="retatrutide, GLP-1, metabolic research" />
        </label>
        <p class="hint">Use an English comma between keywords, for example: <code>keyword one,keyword two,keyword three</code>. Do not use a Chinese comma.</p>
        <div class="row">
          <label>Material class
            <input name="klass" maxlength="160" placeholder="e.g. Synthetic peptide" />
          </label>
          <label>Format
            <input name="format" maxlength="80" value="Lyophilized powder" />
          </label>
        </div>
        <label>Storage
          <input name="storage" maxlength="160" value="Store sealed, protected from light" />
        </label>
        <button type="submit">Upload product</button>
      </form>
    </section>
  </main>
</body>
</html>`);
}

function successPage(adminPath, article) {
  return html(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>MJ Lab — Article committed</title>
  <style>
    body { margin:0; background:#082019; color:#f4f0e5; font:16px/1.7 system-ui,sans-serif; }
    main { width:min(680px,calc(100% - 32px)); margin:64px auto; }
    .kicker { color:#d9ef86; font:11px/1.4 ui-monospace,monospace; letter-spacing:.12em; text-transform:uppercase; }
    h1 { margin:10px 0 16px; font-size:clamp(2rem,6vw,3.4rem); line-height:1; }
    p { color:rgba(244,240,229,.7); }
    a { color:#d9ef86; }
    .box { margin-top:24px; padding:18px; border:1px solid rgba(244,240,229,.16); }
    .success { margin:0 0 18px; padding:16px 18px; border:1px solid #d9ef86; background:rgba(217,239,134,.1); color:#d9ef86; font-weight:700; font-size:1.1rem; }
    code { color:#d9ef86; word-break:break-all; }
  </style>
</head>
<body>
  <main>
    <p class="kicker">Upload complete</p>
    <div class="success">✓ 文章已提交</div>
    <h1>Article committed.</h1>
    <p>文章已成功提交到文章库。Cloudflare 将重新构建网站，通常 1–2 分钟后文章页即可访问。</p>
    <p>The article was added to <code>src/data/monographs-uploaded.json</code>. Cloudflare will rebuild the site; the public article URL will be live after the build completes.</p>
    <div class="box">
      <p><strong>${escapeHtml(article.title)}</strong></p>
      <p>Expected URL: <a href="/labmonographs/${escapeHtml(article.slug)}/">/labmonographs/${escapeHtml(article.slug)}/</a></p>
      <p><a href="${escapeHtml(adminPath)}/">Upload another article</a></p>
    </div>
  </main>
</body>
</html>`);
}

function productSuccessPage(adminPath, product) {
  return html(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>MJ Lab — Product committed</title>
  <style>
    body { margin:0; background:#082019; color:#f4f0e5; font:16px/1.7 system-ui,sans-serif; }
    main { width:min(680px,calc(100% - 32px)); margin:64px auto; }
    .kicker { color:#d9ef86; font:11px/1.4 ui-monospace,monospace; letter-spacing:.12em; text-transform:uppercase; }
    h1 { margin:10px 0 16px; font-size:clamp(2rem,6vw,3.4rem); line-height:1; }
    p { color:rgba(244,240,229,.7); }
    a { color:#d9ef86; }
    .box { margin-top:24px; padding:18px; border:1px solid rgba(244,240,229,.16); }
    code { color:#d9ef86; word-break:break-all; }
  </style>
</head>
<body>
  <main>
    <p class="kicker">Upload complete</p>
    <h1>Product committed.</h1>
    <p>The product was added to <code>src/data/products-uploaded.json</code>. Cloudflare will rebuild the catalogue; the public product URL will be live after the build completes, usually within 1–2 minutes.</p>
    <div class="box">
      <p><strong>${escapeHtml(product.name)}</strong></p>
      <p>Code: <code>${escapeHtml(product.abbrDisplay)}</code> · ${escapeHtml(product.offers[0].price.toFixed(2))} USD/box</p>
      <p>Expected URL: <a href="/products/${escapeHtml(product.slug)}/">/products/${escapeHtml(product.slug)}/</a></p>
      <p><a href="${escapeHtml(adminPath)}/">Upload another item</a></p>
    </div>
  </main>
</body>
</html>`);
}

async function githubRequest(env, path, init = {}) {
  const response = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'mj-lab-article-uploader',
      ...(init.headers || {}),
    },
  });
  return response;
}

async function readUploaded(env) {
  const response = await githubRequest(env, `/contents/${UPLOADED_FILE}?ref=${BRANCH}`);
  if (response.status === 404) return { items: [], sha: null };
  if (!response.ok) throw new Error(`GitHub read failed (${response.status})`);
  const payload = await response.json();
  const items = JSON.parse(decodeBase64Utf8(payload.content));
  if (!Array.isArray(items)) throw new Error('Uploaded monograph file is not an array');
  return { items, sha: payload.sha };
}

async function commitArticle(env, article) {
  const { items, sha } = await readUploaded(env);
  if (items.some((item) => item.slug === article.slug)) {
    throw new Error(`An uploaded article with slug "${article.slug}" already exists.`);
  }
  const next = [...items, article];
  const content = encodeBase64Utf8(`${JSON.stringify(next, null, 2)}\n`);
  const response = await githubRequest(env, `/contents/${UPLOADED_FILE}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Add uploaded monograph: ${article.title}`,
      content,
      branch: BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`GitHub commit failed (${response.status})${detail ? `: ${detail.slice(0, 200)}` : ''}`);
  }
}

function encodeBase64Bytes(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function detectImageType(bytes) {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png';
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8) return 'image/jpeg';
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

function imageDimensions(bytes, type) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  if (type === 'image/png') {
    if (bytes.length < 24) return null;
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }

  if (type === 'image/jpeg') {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      while (offset < bytes.length && bytes[offset] === 0xff) offset += 1;
      const marker = bytes[offset];
      offset += 1;
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (offset + 2 > bytes.length) break;
      const length = (bytes[offset] << 8) | bytes[offset + 1];
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return {
          height: (bytes[offset + 3] << 8) | bytes[offset + 4],
          width: (bytes[offset + 5] << 8) | bytes[offset + 6],
        };
      }
      offset += length;
    }
    return null;
  }

  if (type === 'image/webp') {
    const chunk = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
    if (chunk === 'VP8X' && bytes.length >= 30) {
      return {
        width: 1 + bytes[24] + (bytes[25] << 8) + (bytes[26] << 16),
        height: 1 + bytes[27] + (bytes[28] << 8) + (bytes[29] << 16),
      };
    }
    if (chunk === 'VP8L' && bytes.length >= 25) {
      return {
        width: 1 + (((bytes[22] & 0x3f) << 8) | bytes[21]),
        height: 1 + (((bytes[24] & 0x0f) << 10) | (bytes[23] << 2) | ((bytes[22] & 0xc0) >> 6)),
      };
    }
    if (chunk === 'VP8 ' && bytes.length >= 30) {
      return {
        width: ((bytes[26] | (bytes[27] << 8)) & 0x3fff),
        height: ((bytes[28] | (bytes[29] << 8)) & 0x3fff),
      };
    }
    return null;
  }

  return null;
}

async function prepareImage(file, slug) {
  if (!file || typeof file === 'string' || !file.size) return null;
  if (file.size > MAX_IMAGE_BYTES) throw new Error('The product image must be 6 MB or smaller.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) throw new Error('The image must be PNG, JPEG or WebP.');
  const dimensions = imageDimensions(bytes, type);
  if (!dimensions || !dimensions.width || !dimensions.height) {
    throw new Error('The image dimensions could not be read.');
  }
  const extension = type === 'image/png' ? 'png' : type === 'image/jpeg' ? 'jpg' : 'webp';
  return {
    bytes,
    path: `public/images/products/uploads/${slug}.${extension}`,
    src: `/images/products/uploads/${slug}.${extension}`,
    width: dimensions.width,
    height: dimensions.height,
  };
}

async function commitImage(env, image) {
  const encodedPath = image.path.split('/').map(encodeURIComponent).join('/');
  const current = await githubRequest(env, `/contents/${encodedPath}?ref=${BRANCH}`);
  let sha = null;
  if (current.ok) {
    const payload = await current.json();
    sha = payload.sha;
  } else if (current.status !== 404) {
    throw new Error(`GitHub image read failed (${current.status})`);
  }
  const response = await githubRequest(env, `/contents/${encodedPath}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Add product image: ${image.path.split('/').pop()}`,
      content: encodeBase64Bytes(image.bytes),
      branch: BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`GitHub image commit failed (${response.status})${detail ? `: ${detail.slice(0, 200)}` : ''}`);
  }
}

async function readProducts(env) {
  const response = await githubRequest(env, `/contents/${PRODUCTS_FILE}?ref=${BRANCH}`);
  if (response.status === 404) return { items: [], sha: null };
  if (!response.ok) throw new Error(`GitHub product read failed (${response.status})`);
  const payload = await response.json();
  const items = JSON.parse(decodeBase64Utf8(payload.content));
  if (!Array.isArray(items)) throw new Error('Uploaded products file is not an array');
  return { items, sha: payload.sha };
}

async function commitProduct(env, product) {
  const { items, sha } = await readProducts(env);
  if (items.some((item) => item.slug === product.slug)) {
    throw new Error(`An uploaded product with slug "${product.slug}" already exists.`);
  }
  const next = [...items, product];
  const content = encodeBase64Utf8(`${JSON.stringify(next, null, 2)}\n`);
  const response = await githubRequest(env, `/contents/${PRODUCTS_FILE}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Add uploaded product: ${product.name}`,
      content,
      branch: BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`GitHub product commit failed (${response.status})${detail ? `: ${detail.slice(0, 200)}` : ''}`);
  }
}

function isAllowedAdminOrigin(request) {
  const origin = request.headers.get('Origin');
  const site = request.headers.get('Sec-Fetch-Site');

  // Sec-Fetch-Site is set by the browser and cannot be forged by a cross-site
  // page. Trust it first so extensions and proxies that rewrite or omit Origin
  // do not break a genuine same-site submission.
  if (site === 'same-origin' || site === 'none') return true;

  if (!origin || origin === 'null') {
    // Some browsers, privacy extensions and corporate proxies omit Origin or
    // send the opaque "null" value on same-origin form posts.
    return !site;
  }

  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.replace(/\.$/, '');
    return (
      parsed.protocol === 'https:' &&
      (host === 'mjbiolab.com' || host === 'www.mjbiolab.com')
    );
  } catch {
    return false;
  }
}

function adminOriginError(request, adminPath) {
  const origin = request.headers.get('Origin') || '(not sent)';
  const site = request.headers.get('Sec-Fetch-Site') || '(not sent)';
  return adminPage(adminPath, {
    error: `The upload must originate from https://mjbiolab.com. Received Origin: ${origin}; Sec-Fetch-Site: ${site}.`,
  });
}

async function handleAdmin(request, env, url, adminPath) {
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD_HASH) {
    return new Response('Not found.', { status: 404, headers: adminHeaders() });
  }
  if (!(await isAuthorized(request, env))) return challenge();

  if (request.method === 'GET' && (url.pathname === adminPath || url.pathname === `${adminPath}/`)) {
    return adminPage(adminPath);
  }

  if (request.method === 'POST' && url.pathname === `${adminPath}/upload`) {
    if (!isAllowedAdminOrigin(request)) {
      return adminOriginError(request, adminPath);
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return adminPage(adminPath, { error: 'The form could not be read.' });
    }

    const title = String(form.get('title') || '').trim();
    const category = String(form.get('category') || 'Lab operations').trim().slice(0, 80);
    const excerpt = String(form.get('excerpt') || '').trim();
    const intro = String(form.get('intro') || '').trim();
    const body = String(form.get('body') || '').trim();
    const takeaway = String(form.get('takeaway') || '').trim();
    const suppliedSlug = String(form.get('slug') || '').trim();
    const suppliedReadTime = String(form.get('readTime') || '').trim().slice(0, 30);
    const slug = (suppliedSlug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 90);

    if (!title || !excerpt || !body) {
      return adminPage(adminPath, { error: 'Title, excerpt and body are required.' });
    }
    if (!slug) {
      return adminPage(adminPath, { error: 'A valid English slug is required.' });
    }
    if (title.length > 200 || excerpt.length > 600 || body.length > 50000) {
      return adminPage(adminPath, { error: 'The article is longer than the uploader allows.' });
    }

    const sections = parseSections(body);
    if (!sections.length) {
      return adminPage(adminPath, { error: 'The body did not contain any readable paragraphs.' });
    }

    const article = {
      slug,
      title,
      category,
      date: new Date().toISOString().slice(0, 10),
      readTime: suppliedReadTime || `${Math.max(3, Math.ceil(wordCount({ intro, sections, takeaway }) / 180))} min read`,
      excerpt,
      intro: intro || excerpt,
      sections,
      takeaway,
    };

    if (!env.GITHUB_TOKEN) {
      return adminPage(adminPath, { error: 'Upload is not configured: GitHub token is missing.' });
    }

    try {
      await commitArticle(env, article);
      return successPage(adminPath, article);
    } catch (error) {
      return adminPage(adminPath, { error: error instanceof Error ? error.message : 'Upload failed.' });
    }
  }

  if (request.method === 'POST' && url.pathname === `${adminPath}/product`) {
    if (!isAllowedAdminOrigin(request)) {
      return adminOriginError(request, adminPath);
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return adminPage(adminPath, { error: 'The form could not be read.' });
    }

    const name = String(form.get('name') || '').trim();
    const category = String(form.get('category') || '').trim();
    const categoryInfo = PRODUCT_CATEGORIES[category];
    const suppliedSlug = String(form.get('slug') || '').trim();
    const slug = (suppliedSlug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 90);
    const code = String(form.get('code') || '').trim().slice(0, 40) || slug.slice(0, 10).toUpperCase();
    const price = Number(String(form.get('price') || '').trim());
    const packLabel = String(form.get('packLabel') || '').trim();
    const strength = String(form.get('strength') || '').trim();
    const vialCount = Math.max(1, Math.round(Number(String(form.get('vialCount') || '10')) || 10));
    const actualContent = String(form.get('actualContent') || '').trim() || 'N/A';
    const tagline = String(form.get('tagline') || '').trim() || 'Uploaded research material';
    const summary = String(form.get('summary') || '').trim();
    const klass = String(form.get('klass') || '').trim() || 'Research material';
    const format = String(form.get('format') || '').trim() || 'Lyophilized powder';
    const storage = String(form.get('storage') || '').trim() || 'Store sealed, protected from light';
    const keywords = String(form.get('keywords') || '')
      .split(',')
      .map((keyword) => keyword.trim())
      .filter(Boolean)
      .slice(0, 30);

    if (!name || !summary || !packLabel || !categoryInfo) {
      return adminPage(adminPath, { error: 'Name, category, summary and pack label are required.' });
    }
    if (!slug) {
      return adminPage(adminPath, { error: 'A valid English slug is required.' });
    }
    if (!Number.isFinite(price) || price <= 0) {
      return adminPage(adminPath, { error: 'A positive USD/box price is required.' });
    }
    if (name.length > 160 || summary.length > 1200 || keywords.some((keyword) => keyword.length > 80)) {
      return adminPage(adminPath, { error: 'The product fields are longer than the uploader allows.' });
    }
    if (!env.GITHUB_TOKEN) {
      return adminPage(adminPath, { error: 'Upload is not configured: GitHub token is missing.' });
    }

    let uploadedImage = null;
    try {
      uploadedImage = await prepareImage(form.get('image'), slug);
      if (uploadedImage) await commitImage(env, uploadedImage);
    } catch (error) {
      return adminPage(adminPath, { error: error instanceof Error ? error.message : 'Product image upload failed.' });
    }

    const offer = {
      id: `${slug}-upload`,
      sku: `MJ-UPL-${Date.now().toString(36).toUpperCase()}`,
      sourceRow: 0,
      code,
      rawSpec: packLabel,
      packLabel,
      strength,
      vialCount,
      inferredVials: false,
      price: Math.round(price * 100) / 100,
      currency: 'USD',
      priceUnit: 'Box',
      actualContent,
      actualContentRaw: actualContent,
      actualContentNote: null,
      duplicateQuote: false,
    };

    const product = {
      id: slug,
      slug,
      name,
      abbr: code,
      category,
      categoryName: categoryInfo.name,
      categoryShort: categoryInfo.short,
      klass,
      tagline,
      summary,
      focus: keywords.length ? keywords.slice(0, 3) : ['Laboratory research material'],
      aliases: [],
      keywords,
      ...(uploadedImage
        ? { image: { src: uploadedImage.src, width: uploadedImage.width, height: uploadedImage.height } }
        : {}),
      purity: '≥99% (HPLC release specification)',
      format,
      storage,
      coa: 'Lot COA on request',
      use: 'Laboratory research use only',
      note: null,
      featured: null,
      offers: [offer],
      priceFrom: offer.price,
      priceTo: offer.price,
      offerCount: 1,
      codes: [code],
      abbrDisplay: code,
      specSummary: packLabel,
      actualSummary: actualContent,
    };

    try {
      await commitProduct(env, product);
      return productSuccessPage(adminPath, product);
    } catch (error) {
      return adminPage(adminPath, { error: error instanceof Error ? error.message : 'Product upload failed.' });
    }
  }

  return new Response('Not found.', { status: 404, headers: adminHeaders() });
}
