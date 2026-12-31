const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.set('trust proxy', true);

const PUBLIC_DIR = path.resolve(__dirname, 'public');
const CATALOG_PATH = path.join(PUBLIC_DIR, 'data', 'catalog.json');
const OG_IMAGE_PATH = '/images/narayana-og-share.jpg';
const LOGO_ICON_PATH = '/images/narayana-logo-512.png';

function resolvePublicOrigin(req) {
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

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sendHtmlWithMeta(req, res, fileName) {
  const filePath = path.join(PUBLIC_DIR, fileName);
  fs.readFile(filePath, 'utf8', (err, html) => {
    if (err) {
      return res.status(404).type('text/plain').send('Not found');
    }
    const origin = resolvePublicOrigin(req);
    const safePath = String(req.path || '/').startsWith('/') ? req.path : `/${req.path}`;
    const canonicalUrl = `${origin}${safePath}`;
    const ogImageUrl = `${origin}${OG_IMAGE_PATH}`;
    const logoUrl = `${origin}${LOGO_ICON_PATH}`;
    const isHttps = origin.startsWith('https://');

    const secureTag = isHttps
      ? `\n  <meta property="og:image:secure_url" content="${escapeHtmlAttr(ogImageUrl)}" />`
      : '';
    const extraHeadTags =
      `\n  <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />` +
      `\n  <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />` +
      secureTag;

    const updated = html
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
      .replace('</head>', `${extraHeadTags}\n</head>`);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    return res.send(updated);
  });
}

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

// Explicit local page routes (registered BEFORE static so index.html always gets absolute meta URLs)
app.get(['/', '/index.html'], (req, res) => {
  sendHtmlWithMeta(req, res, 'index.html');
});

app.get(['/order-medicine', '/order-medicine.html'], (req, res) => {
  sendHtmlWithMeta(req, res, 'order-medicine.html');
});

app.get('/order-medicine/:slug', (req, res) => {
  sendHtmlWithMeta(req, res, 'product.html');
});

app.get(['/search', '/search.html'], (req, res) => {
  sendHtmlWithMeta(req, res, 'search.html');
});

app.get(['/cart', '/cart.html'], (req, res) => {
  sendHtmlWithMeta(req, res, 'cart.html');
});

app.get(['/about-us', '/about-us.html'], (req, res) => {
  sendHtmlWithMeta(req, res, 'about-us.html');
});

app.get(['/contact-us', '/contact-us.html'], (req, res) => {
  sendHtmlWithMeta(req, res, 'contact-us.html');
});

app.get(['/license-details', '/license-details.html'], (req, res) => {
  sendHtmlWithMeta(req, res, 'license-details.html');
});

app.get('/product.html', (req, res) => {
  sendHtmlWithMeta(req, res, 'product.html');
});

// Serve static assets from public/
app.use(express.static(PUBLIC_DIR, { fallthrough: true }));

// Return 404 for everything else (no redirects to external sites)
app.use((_req, res) => {
  res.status(404).type('text/plain').send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Narayana Medical server listening on http://${HOST}:${PORT}`);
});
