require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { handleChatRequest } = require('./lib/chatbot-service');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.set('trust proxy', true);
app.use(express.json({ limit: '64kb' }));

const PUBLIC_DIR = path.resolve(__dirname, 'public');
const VIEWS_DIR = path.resolve(__dirname, 'views');
const CATALOG_PATH = path.join(PUBLIC_DIR, 'data', 'catalog.json');
const REVIEWS_PATH = path.join(PUBLIC_DIR, 'data', 'google-reviews.json');
const OG_IMAGE_PATH = '/images/narayana-og-share.jpg';
const LOGO_ICON_PATH = '/images/narayana-logo-512.png';
const HEADER_LOGO_PATH = '/assets/aistudio/Glossy_Medical_Narayana_Crest_f502287a.png';
const HERO_PERSON_PATH = '/assets/aistudio/image_80ede639.png';
const FONT_BASE_PATH = '/d1s24u4ln0wd0i.cloudfront.net/website/new_ecom_asset/fonts/Gotham';

const VERIFIED_BUSINESS = {
  name: 'Narayana Medical',
  address:
    'Amara, Chunar Road, in front of Highway Hospital, Chauraha, Awaleshpur, Akhari, Varanasi, Uttar Pradesh 221106',
  phone: '+91 7309123098',
  whatsappHref: 'https://wa.me/917309123098',
  email: 'narayanamedicinecentre@gmail.com',
  mapsUrl: 'https://maps.app.goo.gl/F23RSX56FDsjypP7A',
};

let catalogCache = { mtimeMs: -1, data: { categories: [], products: [] }, bySlug: new Map() };
let reviewsCache = { mtimeMs: -1, data: { profileUrl: 'https://maps.app.goo.gl/fLkBq6AtdzvBK95m6', reviews: [] } };
let bootstrapScriptCache = { key: '', script: '' };
const htmlTemplateCache = new Map();

function loadCatalog() {
  try {
    const stat = fs.statSync(CATALOG_PATH);
    if (stat.mtimeMs !== catalogCache.mtimeMs) {
      const raw = fs.readFileSync(CATALOG_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      const products = Array.isArray(parsed.products) ? parsed.products : [];
      const categories = Array.isArray(parsed.categories) ? parsed.categories : [];
      const bySlug = new Map();
      for (const product of products) {
        if (product && typeof product.slug === 'string' && product.slug.trim()) {
          bySlug.set(product.slug.trim(), product);
        }
      }
      catalogCache = {
        mtimeMs: stat.mtimeMs,
        data: { ...parsed, categories, products },
        bySlug,
      };
    }
  } catch (_err) {
    // Keep last valid cache or empty fallback if catalog file is unavailable
  }
  return catalogCache;
}

function loadReviews() {
  try {
    const stat = fs.statSync(REVIEWS_PATH);
    if (stat.mtimeMs !== reviewsCache.mtimeMs) {
      const raw = fs.readFileSync(REVIEWS_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      reviewsCache = {
        mtimeMs: stat.mtimeMs,
        data: parsed && typeof parsed === 'object' ? parsed : reviewsCache.data,
      };
    }
  } catch (_err) {
    // Keep last valid cache or fallback if reviews file is unavailable
  }
  return reviewsCache;
}

function getBootstrapDataScript() {
  const cat = loadCatalog();
  const rev = loadReviews();
  const key = `${cat.mtimeMs}:${rev.mtimeMs}`;
  if (key !== bootstrapScriptCache.key) {
    const serialized = safeJsonLdStringify({ catalog: cat.data, reviews: rev.data });
    bootstrapScriptCache = {
      key,
      script: `<script>window.__NM_DATA__=${serialized};</script>`,
    };
  }
  return bootstrapScriptCache.script;
}

function readHtmlTemplate(fileName) {
  const filePath = path.join(VIEWS_DIR, fileName);
  const stat = fs.statSync(filePath);
  const cached = htmlTemplateCache.get(fileName);
  if (cached && cached.mtimeMs === stat.mtimeMs) {
    return cached.content;
  }
  const content = fs.readFileSync(filePath, 'utf8');
  htmlTemplateCache.set(fileName, { mtimeMs: stat.mtimeMs, content });
  return content;
}

function sendCompressed(req, res, body, statusCode = 200) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8');
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  res.status(statusCode);
  res.setHeader('Vary', 'Accept-Encoding');
  if (acceptEncoding.includes('gzip') && buf.length >= 1024 && req.method !== 'HEAD') {
    zlib.gzip(buf, { level: 6 }, (err, compressed) => {
      if (err) {
        return res.send(buf);
      }
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Length', String(compressed.length));
      return res.end(compressed);
    });
    return;
  }
  res.setHeader('Content-Length', String(buf.length));
  if (req.method === 'HEAD') return res.end();
  return res.end(buf);
}

function getQuerySuffix(req) {
  const idx = req.originalUrl.indexOf('?');
  return idx >= 0 ? req.originalUrl.slice(idx) : '';
}

function resolvePublicOrigin(req) {
  if (process.env.PUBLIC_SITE_URL) {
    try {
      const parsed = new URL(process.env.PUBLIC_SITE_URL.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch (_err) {
      // Ignore invalid PUBLIC_SITE_URL and fall back to request host / APP_URL
    }
  }
  const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = rawProto === 'https' ? 'https' : 'http';
  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim();
  if (/^[a-zA-Z0-9.:-]+$/.test(rawHost) && rawHost.length > 0 && !/^localhost\b|^127\.0\.0\.1\b/i.test(rawHost)) {
    return `${proto}://${rawHost}`;
  }
  if (process.env.APP_URL) {
    try {
      const parsed = new URL(process.env.APP_URL);
      return `${parsed.protocol}//${parsed.host}`;
    } catch (_err) {
      // Ignore invalid APP_URL and fall back to host header / localhost
    }
  }
  if (/^[a-zA-Z0-9.:-]+$/.test(rawHost) && rawHost.length > 0) {
    return `${proto}://${rawHost}`;
  }
  return `http://localhost:${PORT}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeHtmlAttr(value) {
  return escapeHtml(value);
}

function safeJsonLdStringify(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

function normalizeCanonicalPath(rawPath) {
  let safePath = String(rawPath || '/').startsWith('/') ? String(rawPath) : `/${rawPath}`;
  if (safePath === '/index.html') return '/';
  if (safePath.endsWith('.html')) safePath = safePath.slice(0, -5);
  if (safePath.length > 1 && safePath.endsWith('/')) safePath = safePath.replace(/\/+$/, '');
  return safePath || '/';
}

function buildInitialMainHtml(fileName, extra = {}) {
  const { data } = loadCatalog();
  const categories = Array.isArray(data.categories) ? data.categories : [];
  const products = Array.isArray(data.products) ? data.products : [];
  const catListHtml = categories
    .map(
      (c) =>
        `<li><a href="/order-medicine">${escapeHtml(c.title)}</a></li>`
    )
    .join('');

  if (fileName === 'index.html') {
    return `
      <section class="nm-section" style="padding:36px 20px;max-width:1100px;margin:0 auto">
        <h1>Narayana Medical &ndash; Medical Store &amp; Pharmacy in Varanasi</h1>
        <p>Welcome to ${escapeHtml(VERIFIED_BUSINESS.name)}, a medical store and pharmacy serving Awaleshpur, Akhari, Amara and nearby areas on Chunar Road, in front of Highway Hospital, Varanasi, Uttar Pradesh 221106. If you are looking for a medical shop or chemist shop in Varanasi, browse our catalogue of medicines and healthcare essentials, check medicine availability, upload a prescription or enquire on WhatsApp.</p>
        <p><strong>Address:</strong> ${escapeHtml(VERIFIED_BUSINESS.address)}<br />
           <strong>Phone / WhatsApp:</strong> <a href="tel:${escapeHtmlAttr(VERIFIED_BUSINESS.phone)}">${escapeHtml(VERIFIED_BUSINESS.phone)}</a> &middot; <a href="${VERIFIED_BUSINESS.whatsappHref}">Order Medicines on WhatsApp</a><br />
           <strong>Email:</strong> <a href="mailto:${escapeHtmlAttr(VERIFIED_BUSINESS.email)}">${escapeHtml(VERIFIED_BUSINESS.email)}</a><br />
           <strong>Directions:</strong> <a href="${VERIFIED_BUSINESS.mapsUrl}">Find Narayana Medical on Google Maps</a></p>
        <nav aria-label="Primary pages">
          <ul>
            <li><a href="/order-medicine">Order Medicine Online in Varanasi</a></li>
            <li><a href="/order-medicine#order-via-prescription">Upload Prescription Online</a></li>
            <li><a href="/contact-us">Contact Narayana Medical</a></li>
            <li><a href="/license-details">License Details &amp; Registered Pharmacist</a></li>
            <li><a href="/about-us">About Narayana Medical</a></li>
          </ul>
        </nav>
        ${catListHtml ? `<h2>Browse by Health Category</h2><ul>${catListHtml}</ul>` : ''}
      </section>
    `;
  }

  if (fileName === 'order-medicine.html') {
    const productLinksHtml = products
      .filter((p) => p && p.slug && p.name)
      .map(
        (p) =>
          `<li><a href="/order-medicine/${encodeURIComponent(p.slug)}">${escapeHtml(p.name)}</a>${p.category ? ` &ndash; ${escapeHtml(p.category)}` : ''}</li>`
      )
      .join('');
    return `
      <section class="nm-section" style="padding:36px 20px;max-width:1100px;margin:0 auto">
        <h1>Order Medicine Online in Varanasi</h1>
        <p>Browse Narayana Medical&rsquo;s medicine store in Varanasi by health category, including pain relief medicines, cold and cough medicines, fever and allergy medicines, acidity and gas medicines, and blood pressure medicines. Search for a medicine, check medicine availability, upload a prescription or contact us on WhatsApp to enquire about your order (prescriptions are attached manually in WhatsApp).</p>
        ${catListHtml ? `<h2>Health Categories</h2><ul>${catListHtml}</ul>` : ''}
        ${productLinksHtml ? `<h2>All Products</h2><ul>${productLinksHtml}</ul>` : ''}
      </section>
    `;
  }

  if (fileName === 'contact-us.html') {
    return `
      <section class="nm-section" style="padding:36px 20px;max-width:1100px;margin:0 auto">
        <h1>Get in Touch with Narayana Medical</h1>
        <p>Visit our medical store in Awaleshpur, a pharmacy near Akhari, Varanasi, located as a medicine shop on Chunar Road in front of Highway Hospital. Reach out for medicine availability, prescription medicine orders or pharmacy information.</p>
        <p><strong>Address:</strong> ${escapeHtml(VERIFIED_BUSINESS.address)}<br />
           <strong>Phone / WhatsApp:</strong> <a href="tel:${escapeHtmlAttr(VERIFIED_BUSINESS.phone)}">${escapeHtml(VERIFIED_BUSINESS.phone)}</a> &middot; <a href="${VERIFIED_BUSINESS.whatsappHref}">Chat on WhatsApp</a><br />
           <strong>Email:</strong> <a href="mailto:${escapeHtmlAttr(VERIFIED_BUSINESS.email)}">${escapeHtml(VERIFIED_BUSINESS.email)}</a><br />
           <strong>Directions:</strong> <a href="${VERIFIED_BUSINESS.mapsUrl}">Open in Google Maps</a></p>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/order-medicine">Browse Medicines</a></li>
          <li><a href="/license-details">License Details</a></li>
        </ul>
      </section>
    `;
  }

  if (fileName === 'license-details.html') {
    return `
      <section class="nm-section" style="padding:36px 20px;max-width:1100px;margin:0 auto">
        <h1>License Details &amp; Registered Pharmacist</h1>
        <p>Verify Narayana Medical&rsquo;s retail drug license documents and registered pharmacist details for our pharmacy located at ${escapeHtml(VERIFIED_BUSINESS.address)}.</p>
        <p><strong>Phone:</strong> <a href="tel:${escapeHtmlAttr(VERIFIED_BUSINESS.phone)}">${escapeHtml(VERIFIED_BUSINESS.phone)}</a></p>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/order-medicine">Browse Medicines</a></li>
          <li><a href="/contact-us">Contact Us</a></li>
        </ul>
      </section>
    `;
  }

  if (fileName === 'about-us.html') {
    return `
      <section class="nm-section" style="padding:36px 20px;max-width:1100px;margin:0 auto">
        <h1>About Narayana Medical</h1>
        <p>Narayana Medical is a licensed chemist shop and medical store located at ${escapeHtml(VERIFIED_BUSINESS.address)}. We help customers in the Awaleshpur&ndash;Akhari area of Varanasi browse medicines and healthcare essentials, check medicine availability, and send order enquiries via phone or WhatsApp.</p>
        <ul>
          <li><a href="/order-medicine">Browse Medicines</a></li>
          <li><a href="/license-details">License Details &amp; Pharmacist</a></li>
          <li><a href="/contact-us">Contact Us</a></li>
        </ul>
      </section>
    `;
  }

  if (fileName === 'product.html' && extra.product) {
    const p = extra.product;
    const related = products
      .filter((x) => x && x.slug !== p.slug && x.category === p.category)
      .slice(0, 6);
    const relatedHtml = related
      .map(
        (x) =>
          `<li><a href="/order-medicine/${encodeURIComponent(x.slug)}">${escapeHtml(x.name)}</a></li>`
      )
      .join('');
    const waText = encodeURIComponent(
      `Hello Narayana Medical, I would like to check availability and enquire about ${p.name}.`
    );
    return `
      <section class="nm-section" style="padding:36px 20px;max-width:1100px;margin:0 auto">
        <p><a href="/">Home</a> / <a href="/order-medicine">Medicines</a> / ${escapeHtml(p.name)}</p>
        <h1>${escapeHtml(p.name)}</h1>
        ${p.category ? `<p><strong>Category:</strong> ${escapeHtml(p.category)}</p>` : ''}
        <p>Check availability of ${escapeHtml(p.name)} at Narayana Medical in Awaleshpur, Akhari, Chunar Road, in front of Highway Hospital, Varanasi.</p>
        <p><a href="${VERIFIED_BUSINESS.whatsappHref}?text=${waText}">Enquire on WhatsApp</a> &middot; <a href="tel:${escapeHtmlAttr(VERIFIED_BUSINESS.phone)}">Call ${escapeHtml(VERIFIED_BUSINESS.phone)}</a> &middot; <a href="/order-medicine">Back to Catalogue</a></p>
        ${relatedHtml ? `<h2>More in ${escapeHtml(p.category)}</h2><ul>${relatedHtml}</ul>` : ''}
      </section>
    `;
  }

  return '';
}

function sendHtmlWithMeta(req, res, fileName, options = {}) {
  let html = '';
  try {
    html = readHtmlTemplate(fileName);
  } catch (_err) {
    return res.status(404).type('text/plain').send('Not found');
  }
  const origin = resolvePublicOrigin(req);
  const canonicalPath = options.canonicalPath || normalizeCanonicalPath(req.path);
  const canonicalUrl = `${origin}${canonicalPath}`;
  const selectedImagePath = options.imagePath || OG_IMAGE_PATH;
  const isDefaultOgImage = selectedImagePath === OG_IMAGE_PATH;
  const ogImageUrl = /^https?:\/\//i.test(selectedImagePath)
    ? selectedImagePath
    : `${origin}${selectedImagePath}`;
  const logoUrl = `${origin}${LOGO_ICON_PATH}`;
  const isHttps = origin.startsWith('https://');

  const secureTag = isHttps
    ? `\n  <meta property="og:image:secure_url" content="${escapeHtmlAttr(ogImageUrl)}" />`
    : '';
  const jsonLdTag = options.jsonLd
    ? `\n  <script type="application/ld+json">${safeJsonLdStringify(options.jsonLd)}</script>`
    : '';

  const criticalStyle =
    '\n  <style>html,body{background:#FCF9F5;color:#1F1815;margin:0;padding:0}#nm-page{min-height:60vh}</style>';
  const preloads =
    `\n  <link rel="preload" href="${FONT_BASE_PATH}/Gotham-Book_may_2025.woff2" as="font" type="font/woff2" crossorigin />` +
    `\n  <link rel="preload" href="${FONT_BASE_PATH}/Gotham-Medium_may_2025.woff2" as="font" type="font/woff2" crossorigin />` +
    `\n  <link rel="preload" href="${FONT_BASE_PATH}/Gotham-Bold_may_2025.woff2" as="font" type="font/woff2" crossorigin />` +
    `\n  <link rel="preload" href="${HEADER_LOGO_PATH}" as="image" />` +
    (fileName === 'index.html' ? `\n  <link rel="preload" href="${HERO_PERSON_PATH}" as="image" />` : '');
  const bootstrapScript = `\n  ${getBootstrapDataScript()}`;

  const extraHeadTags =
    criticalStyle +
    preloads +
    `\n  <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />` +
    `\n  <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />` +
    secureTag +
    jsonLdTag +
    bootstrapScript;

  let updated = html;

  if (options.title) {
    updated = updated
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(options.title)}</title>`)
      .replace(
        /<meta property="og:title" content="[^"]*"\s*\/?>/,
        `<meta property="og:title" content="${escapeHtmlAttr(options.title)}" />`
      )
      .replace(
        /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
        `<meta name="twitter:title" content="${escapeHtmlAttr(options.title)}" />`
      );
  }

  if (options.description) {
    const ogDesc = options.ogDescription || options.description;
    updated = updated
      .replace(
        /<meta name="description" content="[^"]*"\s*\/?>/,
        `<meta name="description" content="${escapeHtmlAttr(options.description)}" />`
      )
      .replace(
        /<meta property="og:description" content="[^"]*"\s*\/?>/,
        `<meta property="og:description" content="${escapeHtmlAttr(ogDesc)}" />`
      )
      .replace(
        /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
        `<meta name="twitter:description" content="${escapeHtmlAttr(ogDesc)}" />`
      );
  }

  if (options.robots) {
    updated = updated.replace(
      /<meta name="robots" content="[^"]*"\s*\/?>/,
      `<meta name="robots" content="${escapeHtmlAttr(options.robots)}" />`
    );
  }

  updated = updated
    .replaceAll(
      '<meta property="og:image" content="/images/narayana-og-share.jpg" />',
      `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
    )
    .replaceAll(
      '<meta name="twitter:image" content="/images/narayana-og-share.jpg" />',
      `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
    )
    .replaceAll(
      '"logo": "/images/narayana-logo-512.png"',
      `"logo": "${escapeHtmlAttr(logoUrl)}"`
    )
    .replaceAll(
      '"image": "/images/narayana-og-share.jpg"',
      `"image": "${escapeHtmlAttr(ogImageUrl)}"`
    )
    .replace(/"url":\s*"(\/[^"]*)"/g, (_m, relUrl) => `"url": "${escapeHtmlAttr(origin + relUrl)}"`);

  if (!isDefaultOgImage) {
    updated = updated
      .replace(/\s*<meta property="og:image:type" content="[^"]*"\s*\/?>/, '')
      .replace(/\s*<meta property="og:image:width" content="[^"]*"\s*\/?>/, '')
      .replace(/\s*<meta property="og:image:height" content="[^"]*"\s*\/?>/, '');
  }

  if (options.imageAlt) {
    updated = updated
      .replace(
        /<meta property="og:image:alt" content="[^"]*"\s*\/?>/,
        `<meta property="og:image:alt" content="${escapeHtmlAttr(options.imageAlt)}" />`
      )
      .replace(
        /<meta name="twitter:image:alt" content="[^"]*"\s*\/?>/,
        `<meta name="twitter:image:alt" content="${escapeHtmlAttr(options.imageAlt)}" />`
      );
  }

  updated = updated.replace('</head>', `${extraHeadTags}\n</head>`);

  const initialMain =
    typeof options.initialMainHtml === 'string'
      ? options.initialMainHtml
      : buildInitialMainHtml(fileName, options);
  if (initialMain) {
    updated = updated.replace(
      '<main id="nm-page"></main>',
      `<main id="nm-page"></main>\n  <noscript>${initialMain}</noscript>`
    );
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  return sendCompressed(req, res, updated, options.statusCode || 200);
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Dynamic robots.txt aligned with the live public origin
app.get('/robots.txt', (req, res) => {
  const origin = resolvePublicOrigin(req);
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /cart',
    'Disallow: /search',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.send(body);
});

// Dynamic XML sitemap for core indexable pages and valid product pages
app.get('/sitemap.xml', (req, res) => {
  const origin = resolvePublicOrigin(req);
  const today = new Date().toISOString().slice(0, 10);
  const corePages = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/order-medicine', changefreq: 'weekly', priority: '0.9' },
    { path: '/contact-us', changefreq: 'monthly', priority: '0.8' },
    { path: '/license-details', changefreq: 'monthly', priority: '0.7' },
    { path: '/about-us', changefreq: 'monthly', priority: '0.6' },
  ];

  const { data } = loadCatalog();
  const seen = new Set(corePages.map((p) => p.path));
  const productPages = [];
  for (const product of data.products || []) {
    if (!product || typeof product.slug !== 'string') continue;
    const slug = product.slug.trim();
    if (!slug) continue;
    const prodPath = `/order-medicine/${encodeURIComponent(slug)}`;
    if (seen.has(prodPath)) continue;
    seen.add(prodPath);
    productPages.push({ path: prodPath, changefreq: 'monthly', priority: '0.6' });
  }

  const entries = [...corePages, ...productPages]
    .map(
      (p) =>
        `  <url>\n    <loc>${escapeXml(`${origin}${p.path}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  return res.send(xml);
});

// 301 canonical redirects for .html extensions and trailing slashes on known page routes
const CLEAN_HTML_REDIRECTS = new Map([
  ['/index.html', '/'],
  ['/order-medicine.html', '/order-medicine'],
  ['/search.html', '/search'],
  ['/cart.html', '/cart'],
  ['/about-us.html', '/about-us'],
  ['/contact-us.html', '/contact-us'],
  ['/license-details.html', '/license-details'],
]);

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const p = req.path;
  if (CLEAN_HTML_REDIRECTS.has(p)) {
    return res.redirect(301, `${CLEAN_HTML_REDIRECTS.get(p)}${getQuerySuffix(req)}`);
  }
  if (
    p.length > 1 &&
    p.endsWith('/') &&
    /^\/(order-medicine|search|cart|about-us|contact-us|license-details)(\/[^/]+)?\/$/.test(p)
  ) {
    return res.redirect(301, `${p.replace(/\/+$/, '')}${getQuerySuffix(req)}`);
  }
  return next();
});

// Removed routes must strictly return 404
app.all(
  ['/store-locator', '/store-locator/*', '/compare-medicines', '/compare-medicines/*'],
  (_req, res) => {
    res.status(404).type('text/plain').send('Not found');
  }
);

// Local read-only catalog API
app.get('/api/catalog', (_req, res) => {
  if (fs.existsSync(CATALOG_PATH)) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.sendFile(CATALOG_PATH);
  }
  return res.status(404).json({ error: 'Catalog not found' });
});

// Simple in-memory rate limit for the AI chat endpoint (30 requests / minute / IP)
const chatRateMap = new Map();
function isChatRateLimited(ip) {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxReqs = 30;
  const key = String(ip || 'unknown');
  const recent = (chatRateMap.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxReqs) {
    chatRateMap.set(key, recent);
    return true;
  }
  recent.push(now);
  chatRateMap.set(key, recent);
  if (chatRateMap.size > 1000) {
    for (const [k, vals] of chatRateMap) {
      if (vals.every((ts) => now - ts >= windowMs)) chatRateMap.delete(k);
    }
  }
  return false;
}

// Server-side AI Customer Support Chatbot API
app.post('/api/chat', async (req, res) => {
  if (isChatRateLimited(req.ip)) {
    return res.status(429).json({
      error: 'Too many messages sent in a short time. Please wait a moment and try again.',
    });
  }

  const rawMessages = req.body && Array.isArray(req.body.messages) ? req.body.messages : null;
  if (!rawMessages || rawMessages.length === 0) {
    return res.status(400).json({ error: 'Please enter a message to send.' });
  }

  const sanitized = [];
  for (const item of rawMessages.slice(-16)) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null;
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, 1500) : '';
    if (role && text) {
      sanitized.push({ role, text });
    }
  }

  if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Please provide a valid user message.' });
  }

  try {
    const result = await handleChatRequest(sanitized);
    return res.json(result);
  } catch (err) {
    console.error('[Narayana Chatbot Error]', err && err.status, err && err.message);
    const status = Number(err && (err.statusCode || err.status)) || 502;
    if (status === 503) {
      return res.status(503).json({
        error:
          'Our AI assistant is temporarily unavailable right now. Please contact Narayana Medical directly on WhatsApp (+91 7309123098) or call 07309123098.',
      });
    }
    if (status === 429) {
      return res.status(429).json({
        error:
          'Our AI assistant is busy right now. Please try again in a few seconds, or reach Narayana Medical on WhatsApp (+91 7309123098).',
      });
    }
    return res.status(502).json({
      error:
        'I had trouble answering just now. Please try again or contact Narayana Medical directly on WhatsApp (+91 7309123098).',
    });
  }
});

// Explicit local page routes (registered BEFORE static so HTML always gets absolute meta URLs & initial content)
app.get('/', (req, res) => {
  sendHtmlWithMeta(req, res, 'index.html');
});

app.get('/order-medicine', (req, res) => {
  sendHtmlWithMeta(req, res, 'order-medicine.html');
});

app.get('/order-medicine/:slug', (req, res) => {
  let slug = '';
  try {
    slug = decodeURIComponent(req.params.slug || '').trim();
  } catch (_err) {
    return res.status(404).type('text/plain').send('Product not found');
  }
  const { bySlug } = loadCatalog();
  const product = bySlug.get(slug);
  if (!product) {
    return res.status(404).type('text/plain').send('Product not found');
  }

  const origin = resolvePublicOrigin(req);
  const canonicalPath = `/order-medicine/${encodeURIComponent(product.slug)}`;
  const productUrl = `${origin}${canonicalPath}`;
  const categoryText = product.category ? `${product.category} ` : '';
  const title = `${product.name} | Narayana Medical Varanasi`;
  const description = `Check availability of ${product.name}${product.category ? ` (${product.category})` : ''} at Narayana Medical in Awaleshpur, Akhari, Chunar Road, Varanasi and enquire on WhatsApp.`;
  const hasRealImage = Boolean(product.hasImage && product.image);
  const imagePath = hasRealImage ? product.image : OG_IMAGE_PATH;
  const imageUrl = hasRealImage
    ? /^https?:\/\//i.test(product.image)
      ? product.image
      : `${origin}${product.image}`
    : `${origin}${OG_IMAGE_PATH}`;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: `${product.name} is listed in Narayana Medical's ${categoryText}catalogue in Varanasi. Contact us to check availability.`,
    url: productUrl,
    ...(product.category ? { category: product.category } : {}),
    ...(hasRealImage ? { image: imageUrl } : {}),
  };

  return sendHtmlWithMeta(req, res, 'product.html', {
    title,
    description,
    canonicalPath,
    imagePath,
    imageAlt: `${product.name} — Narayana Medical, Varanasi`,
    jsonLd: productSchema,
    product,
  });
});

app.get('/search', (req, res) => {
  sendHtmlWithMeta(req, res, 'search.html');
});

app.get('/cart', (req, res) => {
  sendHtmlWithMeta(req, res, 'cart.html');
});

app.get('/about-us', (req, res) => {
  sendHtmlWithMeta(req, res, 'about-us.html');
});

app.get('/contact-us', (req, res) => {
  sendHtmlWithMeta(req, res, 'contact-us.html');
});

app.get('/license-details', (req, res) => {
  sendHtmlWithMeta(req, res, 'license-details.html');
});

app.get('/product.html', (req, res) => {
  sendHtmlWithMeta(req, res, 'product.html', { robots: 'noindex, follow' });
});

// Gzip static text assets (.css, .js, .json, .svg) with smart cache headers
const GZIP_STATIC_MIME = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
};

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const ext = path.extname(req.path).toLowerCase();
  if (!GZIP_STATIC_MIME[ext]) return next();
  let relPath = '';
  try {
    relPath = decodeURIComponent(req.path).replace(/^\/+/, '');
  } catch (_err) {
    return next();
  }
  const resolved = path.resolve(PUBLIC_DIR, relPath);
  if (!resolved.startsWith(PUBLIC_DIR + path.sep)) return next();
  if (!fs.existsSync(resolved)) return next();
  try {
    const stat = fs.statSync(resolved);
    if (!stat.isFile()) return next();
    const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
    const isShortCache = ext === '.css' || ext === '.js' || ext === '.json';
    res.setHeader(
      'Cache-Control',
      isShortCache ? 'public, max-age=300, stale-while-revalidate=86400' : 'public, max-age=604800'
    );
    res.setHeader('ETag', etag);
    if (req.headers['if-none-match'] === etag) {
      return res.status(304).end();
    }
    const content = fs.readFileSync(resolved);
    res.setHeader('Content-Type', GZIP_STATIC_MIME[ext]);
    return sendCompressed(req, res, content, 200);
  } catch (_err) {
    return next();
  }
});

// Serve remaining static assets (fonts, images, PDFs, etc.) with long-lived browser caching
app.use(
  express.static(PUBLIC_DIR, {
    fallthrough: true,
    setHeaders: (res, filePath) => {
      const ext = path.extname(filePath).toLowerCase();
      if (['.woff2', '.woff', '.webp', '.png', '.jpg', '.jpeg', '.ico', '.pdf', '.svg'].includes(ext)) {
        res.setHeader('Cache-Control', 'public, max-age=604800');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
      }
    },
  })
);

// Return 404 for everything else (no redirects to external sites)
app.use((_req, res) => {
  res.status(404).type('text/plain').send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Narayana Medical server listening on http://${HOST}:${PORT}`);
});
