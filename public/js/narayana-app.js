(() => {
  const ASSET_BASE = '/d1s24u4ln0wd0i.cloudfront.net/website/new_ecom_asset';
  const LOGO_SRC = '/assets/aistudio/Glossy_Medical_Narayana_Crest_f502287a.png';
  const FALLBACK_IMG = '/d1s24u4ln0wd0i.cloudfront.net/website/medicine_images/tablet.webp';
  const CART_KEY = 'narayana_cart_v1';
  const LANG_KEY = 'narayana_lang_v1';

  const PRESCRIPTION_IMG_SRC = '/assets/aistudio/image_d8ecebc7.png';
  const PRESCRIPTION_MAX_BYTES = 10 * 1024 * 1024;
  const UPLOAD_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`;
  const RX_DOC_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`;
  const GOOGLE_REVIEWS_URL = 'https://maps.app.goo.gl/fLkBq6AtdzvBK95m6';
  const ARROW_RIGHT_SVG = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12"/><path d="M11 5l5 5-5 5"/></svg>`;
  const GOOGLE_G_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>`;
  const STAR_SVG = `<svg viewBox="0 0 20 20" fill="#E6A100" aria-hidden="true"><path d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.22l-4.94 2.59.94-5.5-4-3.9 5.53-.8L10 1.6z"/></svg>`;
  const STAR_EMPTY_SVG = `<svg viewBox="0 0 20 20" fill="#E4D8C9" aria-hidden="true"><path d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.22l-4.94 2.59.94-5.5-4-3.9 5.53-.8L10 1.6z"/></svg>`;

  let CATALOG = null;
  let GOOGLE_REVIEWS = { profileUrl: GOOGLE_REVIEWS_URL, reviews: [] };
  let toastTimer = null;
  let headerDocClickWired = false;
  let searchDocClickWired = false;
  let spaRouterWired = false;
  let productClicksWired = false;
  let licenseAnchorWired = false;
  let cartChangeWired = false;

  const initials = (name) => {
    const parts = String(name || 'N M').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'NM';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const money = (n) => {
    const v = Number(n || 0);
    return '₹' + (Number.isInteger(v) ? v.toString() : v.toFixed(2));
  };

  const WHATSAPP_ORDER_NUMBER = '917309123098';
  const WHATSAPP_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.79 14.11c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.2-4.96-4.4-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.65.49.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.29.3-.13.59.17.29.75 1.23 1.6 1.99 1.1.98 2.02 1.28 2.31 1.43.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z"/></svg>`;

  /* ===== CART (localStorage) ===== */
  function readCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw
        .filter((i) => i && typeof i.slug === 'string' && i.slug.trim() && typeof i.name === 'string' && i.name.trim() && Number(i.qty) > 0)
        .map((i) => ({ ...i, qty: Math.max(1, Math.floor(Number(i.qty))) }));
    } catch {
      return [];
    }
  }

  function writeCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartBadges();
    window.dispatchEvent(new CustomEvent('nm:cart-change', { detail: items }));
  }

  function getQty(slug) {
    const found = readCart().find((i) => i.slug === slug);
    return found ? found.qty : 0;
  }

  function addToCart(product, delta = 1) {
    if (!product || !product.slug) return;
    const cart = readCart();
    const idx = cart.findIndex((i) => i.slug === product.slug);
    if (idx === -1) {
      if (delta <= 0) return;
      cart.push({
        slug: product.slug,
        name: product.name,
        category: product.category || '',
        hasImage: Boolean(product.hasImage && product.image),
        image: product.hasImage && product.image ? product.image : '',
        mrp: Number(product.mrp || 0),
        sales_price: Number(product.sales_price || product.mrp || 0),
        discount: Number(product.discount || 0),
        manufacturer_name: product.manufacturer_name || '',
        package_type: product.package_type || '',
        package_size: product.package_size ?? '',
        uom: product.uom || '',
        qty: Math.max(1, Math.floor(delta)),
      });
      showToast(`Added "${product.name}" to cart`);
    } else {
      const nextQty = Math.max(0, cart[idx].qty + delta);
      if (nextQty === 0) {
        cart.splice(idx, 1);
        showToast(`Removed "${product.name}" from cart`);
      } else {
        cart[idx].qty = nextQty;
        if (delta > 0) {
          showToast(`Updated "${product.name}" quantity to ${nextQty}`);
        }
      }
    }
    writeCart(cart);
  }

  function removeFromCart(slug) {
    const cart = readCart().filter((i) => i.slug !== slug);
    writeCart(cart);
    showToast('Item removed from cart');
  }

  function cartCount() {
    return readCart().reduce((sum, i) => sum + Number(i.qty || 0), 0);
  }

  function buildWhatsAppOrderMessage(items = readCart()) {
    const valid = items.filter((i) => i && i.name && Number(i.qty) > 0);
    if (valid.length === 0) return '';

    const itemLines = valid.map(
      (item, index) => `${index + 1}. ${String(item.name).trim()}\n   Quantity: ${Number(item.qty)}`
    );
    const totalItems = valid.reduce((sum, item) => sum + Number(item.qty), 0);

    return [
      'Hello Narayana Medical,',
      '',
      'I would like to place an order for the following medicines/products:',
      '',
      '*My Order Details:*',
      '',
      itemLines.join('\n\n'),
      '',
      `*Total Items:* ${totalItems}`,
      '',
      'Please confirm the availability and final order details.',
      '',
      'Thank you.',
    ].join('\n');
  }

  function buildWhatsAppOrderUrl(items = readCart()) {
    const message = buildWhatsAppOrderMessage(items);
    if (!message) return '';
    return `https://wa.me/${WHATSAPP_ORDER_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function buildWhatsAppEnquiryMessage() {
    return [
      'Hello Narayana Medical,',
      '',
      'I visited your website and would like to enquire about your medicines/products.',
      '',
      'Please assist me.',
      '',
      'Thank you.',
      '',
      'WhatsApp number: +91 7309123098.',
    ].join('\n');
  }

  function buildWhatsAppEnquiryUrl() {
    return `https://wa.me/${WHATSAPP_ORDER_NUMBER}?text=${encodeURIComponent(buildWhatsAppEnquiryMessage())}`;
  }

  function buildWhatsAppContactMessage({ fullName, email, phone, subject, message }) {
    return [
      'Hello Narayana Medical,',
      '',
      'I am contacting you through your website.',
      '',
      '*Customer Details:*',
      '',
      `Full Name: ${String(fullName || '').trim()}`,
      '',
      `Email Address: ${String(email || '').trim()}`,
      '',
      `Phone Number: ${String(phone || '').trim()}`,
      '',
      '*Subject:*',
      String(subject || '').trim(),
      '',
      '*Message:*',
      String(message || '').trim(),
      '',
      'I look forward to your response.',
      '',
      'Thank you.',
    ].join('\n');
  }

  function buildWhatsAppContactUrl(data) {
    return `https://wa.me/${WHATSAPP_ORDER_NUMBER}?text=${encodeURIComponent(buildWhatsAppContactMessage(data))}`;
  }

  function renderFloatingWhatsApp() {
    if (document.getElementById('nm-wa-float')) return;
    const url = buildWhatsAppEnquiryUrl();
    const wrap = document.createElement('div');
    wrap.id = 'nm-wa-float';
    wrap.className = 'nm-wa-float';
    wrap.innerHTML = `
      <div class="nm-wa-bubble-wrap" id="nm-wa-bubble-wrap">
        <a
          href="${esc(url)}"
          target="_blank"
          rel="noopener noreferrer"
          class="nm-wa-bubble"
          aria-label="Chat on WhatsApp: What would you like to order?"
        >
          <span>What would you like to order?</span>
        </a>
        <button
          type="button"
          class="nm-wa-bubble-close"
          id="nm-wa-bubble-close"
          aria-label="Hide WhatsApp prompt"
        >&times;</button>
      </div>
      <a
        href="${esc(url)}"
        target="_blank"
        rel="noopener noreferrer"
        class="nm-wa-fab"
        aria-label="Chat with Narayana Medical on WhatsApp (+91 7309123098)"
        title="Chat on WhatsApp (+91 7309123098)"
      >
        ${WHATSAPP_SVG}
      </a>
    `;
    document.body.appendChild(wrap);

    const bubbleWrap = document.getElementById('nm-wa-bubble-wrap');
    document.getElementById('nm-wa-bubble-close')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      bubbleWrap?.classList.add('is-hidden');
    });
  }

  function updateCartBadges() {
    const n = cartCount();
    document.querySelectorAll('[data-cart-badge]').forEach((el) => {
      el.textContent = String(n);
      el.classList.toggle('visible', n > 0);
    });
  }

  function showToast(msg) {
    let el = document.getElementById('nm-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'nm-toast';
      el.className = 'nm-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ===== SHARED SHELL: HEADER, SUBNAV, GMP BAR, FOOTER ===== */
  function currentPageKey() {
    const p = location.pathname;
    if (p === '/' || p === '/index.html') return 'home';
    if (p.startsWith('/order-medicine')) return 'medicines';
    if (p.startsWith('/cart')) return 'cart';
    if (p.startsWith('/search')) return 'search';
    if (p.startsWith('/about-us')) return 'about';
    if (p.startsWith('/contact-us')) return 'contact';
    if (p.startsWith('/license-details')) return 'license-details';
    return '';
  }

  function renderHeader() {
    const active = currentPageKey();
    const lang = localStorage.getItem(LANG_KEY) || 'English';
    const header = document.getElementById('nm-header');
    if (!header) return;

    header.innerHTML = `
      <header class="nm-header-wrap">
        <div class="nm-accent-bar" aria-hidden="true"></div>
        <div class="nm-navbar">
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            <button type="button" class="nm-hamburger" aria-label="Open menu" id="nm-menu-open">
              <img src="${ASSET_BASE}/icons/hamburger.svg" alt="Menu" />
            </button>
            <a href="/" class="nm-logo-link" aria-label="Narayana Medical Home">
              <img src="${LOGO_SRC}" alt="Narayana Medical Logo" class="nm-logo-img" width="1265" height="1244" decoding="sync" />
            </a>
          </div>

          <div class="nm-search-wrap">
            <form class="nm-search-form" data-search-form action="/search" method="GET">
              <img src="${ASSET_BASE}/icons/search_icon.svg" alt="Search" />
              <input
                type="search"
                name="q"
                class="nm-search-input"
                placeholder="Search medicines, brands, or composition"
                autocomplete="off"
                data-search-input
              />
              <button type="submit" class="nm-search-btn">Search</button>
            </form>
            <div class="nm-search-dropdown" data-search-dropdown></div>
          </div>

          <nav aria-label="Primary navigation">
            <ul class="nm-nav-links">
              <li><a href="/" class="${active === 'home' ? 'active' : ''}">Home</a></li>
              <li><a href="/order-medicine" class="${active === 'medicines' ? 'active' : ''}">Medicines</a></li>
              <li><a href="/license-details" class="${active === 'license-details' ? 'active' : ''}">License Details</a></li>
              <li><a href="/contact-us" class="${active === 'contact' ? 'active' : ''}">Contact Us</a></li>
            </ul>
          </nav>

          <div class="nm-header-actions">
            <button type="button" class="nm-action-btn" id="nm-lang-toggle" aria-label="Select language" aria-expanded="false">
              <img src="${ASSET_BASE}/icons/language_icon.svg" alt="Language" />
              <span class="nm-action-label" id="nm-lang-label">${esc(lang)}</span>
            </button>
            <div class="nm-lang-menu" id="nm-lang-menu">
              ${['English', 'हिन्दी', 'ગુજરાતી']
                .map((l) => `<button type="button" class="nm-lang-opt ${l === lang ? 'active' : ''}" data-lang="${esc(l)}">${esc(l)}</button>`)
                .join('')}
            </div>

            <a
              href="${esc(buildWhatsAppEnquiryUrl())}"
              target="_blank"
              rel="noopener noreferrer"
              class="nm-action-btn nm-header-wa-btn"
              aria-label="WhatsApp Enquiry (+91 7309123098)"
              title="Enquire on WhatsApp (+91 7309123098)"
            >
              <span class="nm-header-wa-icon" aria-hidden="true">${WHATSAPP_SVG}</span>
              <span class="nm-action-label">WhatsApp</span>
            </a>

            <a href="/cart" class="nm-action-btn" aria-label="Cart">
              <img src="${ASSET_BASE}/cart1.webp" alt="Cart" />
              <span class="nm-cart-badge" data-cart-badge>0</span>
              <span class="nm-action-label">Cart</span>
            </a>
          </div>
        </div>
      </header>

      <div class="nm-mobile-drawer" id="nm-mobile-drawer">
        <div class="nm-mobile-panel">
          <div class="nm-mobile-panel-head">
            <a href="/" class="nm-logo-link">
              <img src="${LOGO_SRC}" alt="Narayana Medical Logo" style="height:52px;width:auto;object-fit:contain" />
            </a>
            <button type="button" id="nm-menu-close" aria-label="Close menu" style="border:none;background:none;font-size:24px;cursor:pointer;color:#2A1915">&times;</button>
          </div>
          <nav class="nm-mobile-nav">
            <a href="/" class="${active === 'home' ? 'active' : ''}">Home</a>
            <a href="/order-medicine" class="${active === 'medicines' ? 'active' : ''}">Medicines</a>
            <a href="/search" class="${active === 'search' ? 'active' : ''}">Search Medicines</a>
            <a href="/cart" class="${active === 'cart' ? 'active' : ''}">Cart</a>
            <a href="/license-details" class="${active === 'license-details' ? 'active' : ''}">License Details</a>
            <a href="/contact-us" class="${active === 'contact' ? 'active' : ''}">Contact Us</a>
            <a
              href="${esc(buildWhatsAppEnquiryUrl())}"
              target="_blank"
              rel="noopener noreferrer"
              class="nm-mobile-wa-link"
            >
              <span class="nm-mobile-wa-icon" aria-hidden="true">${WHATSAPP_SVG}</span>
              <span>WhatsApp (+91 7309123098)</span>
            </a>
          </nav>
        </div>
      </div>
    `;

    // Wire language dropdown
    const langToggle = document.getElementById('nm-lang-toggle');
    const langMenu = document.getElementById('nm-lang-menu');
    langToggle?.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = langMenu.classList.toggle('open');
      langToggle.setAttribute('aria-expanded', String(open));
    });
    langMenu?.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-lang');
        localStorage.setItem(LANG_KEY, chosen);
        document.getElementById('nm-lang-label').textContent = chosen;
        langMenu.querySelectorAll('.nm-lang-opt').forEach((b) => b.classList.toggle('active', b === btn));
        langMenu.classList.remove('open');
        showToast(`Language preference set to ${chosen}`);
      });
    });
    if (!headerDocClickWired) {
      headerDocClickWired = true;
      document.addEventListener('click', () => {
        document.getElementById('nm-lang-menu')?.classList.remove('open');
        document.getElementById('nm-lang-toggle')?.setAttribute('aria-expanded', 'false');
      });
    }

    // Wire mobile drawer
    const drawer = document.getElementById('nm-mobile-drawer');
    document.getElementById('nm-menu-open')?.addEventListener('click', () => drawer.classList.add('open'));
    document.getElementById('nm-menu-close')?.addEventListener('click', () => drawer.classList.remove('open'));
    drawer?.addEventListener('click', (e) => {
      if (e.target === drawer) drawer.classList.remove('open');
    });
    drawer?.querySelectorAll('.nm-mobile-nav a').forEach((link) => {
      link.addEventListener('click', () => drawer.classList.remove('open'));
    });

    updateCartBadges();
  }

  const PHARMACIST_PHOTO = '/assets/aistudio/WhatsApp_Image_2026-12-31_at_1.17.00_PM_4705ca78.jpeg';
  const FORM20_PDF = '/assets/aistudio/Drug_licence_form20_666058f8.pdf';
  const FORM21_PDF = '/assets/aistudio/Drug_licence_form21_be5a43d9.pdf';
  const GST_PDF = '/assets/aistudio/AA0903260791047_RC13032026_2b0d3d55.pdf';
  const INSTAGRAM_URL = 'https://www.instagram.com/narayanamedicinecentre?utm_source=qr&gwpx=MTV5c2RvOHo3bDZlbA==';
  const STORE_MAPS_SHORT_URL = 'https://maps.app.goo.gl/F23RSX56FDsjypP7A';
  const STORE_MAPS_EMBED_URL = 'https://www.google.com/maps?q=25.2504979,82.9555547&z=16&output=embed';
  const STORE_ADDRESS = 'Amara, Chunar Rd, in front of Highway Hospital, Chauraha, Awaleshpur, Akhari, Varanasi, Uttar Pradesh 221106';
  const STORE_PHONE = '07309123098';
  const STORE_EMAIL = 'narayanamedicinecentre@gmail.com';

  const INSTAGRAM_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`;
  const MAP_PIN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
  const PHONE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
  const MAIL_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;
  const FILE_TEXT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
  const EXT_LINK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;

  function buildPrescriptionWhatsAppUrl() {
    const message = [
      'Hello Narayana Medical,',
      '',
      "I would like to order medicines using my doctor's prescription. Please guide me with the ordering process.",
      '',
      'Thank you.',
    ].join('\n');
    return `https://wa.me/${WHATSAPP_ORDER_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function renderPrescriptionSectionHtml() {
    return `
      <section class="nm-section nm-rx-section" id="order-via-prescription" aria-labelledby="nm-rx-heading">
        <div class="nm-rx-card">
          <div class="nm-rx-media">
            <img
              src="${PRESCRIPTION_IMG_SRC}"
              alt="Narayana Medical pharmacist ready to assist with your doctor's prescription"
              class="nm-rx-img"
              width="525"
              height="693"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="nm-rx-content">
            <h2 class="nm-rx-title" id="nm-rx-heading">Order via Prescription</h2>
            <p class="nm-rx-copy">
              Have a prescription from your doctor? Contact Narayana Medical on WhatsApp to enquire about the medicines you need. Our team will assist you with your order.
            </p>
            <a
              href="${esc(buildPrescriptionWhatsAppUrl())}"
              target="_blank"
              rel="noopener noreferrer"
              class="nm-rx-upload-btn"
              data-rx-wa-link
            >
              ${WHATSAPP_SVG}
              <span>Order via Prescription</span>
            </a>
          </div>
        </div>
      </section>
    `;
  }

  function wirePrescriptionSections() {
    // Direct WhatsApp anchor requires no file upload or intermediate modal handlers.
  }

  function renderFooter() {
    const footer = document.getElementById('nm-footer');
    if (!footer) return;

    const categoryLinks =
      CATALOG && Array.isArray(CATALOG.categories)
        ? CATALOG.categories
            .map(
              (c) =>
                `<a href="/search?category=${encodeURIComponent(c.title)}" class="nm-footer-cat-link">${esc(c.title)}</a>`
            )
            .join('')
        : '';

    footer.innerHTML = `
      <div class="nm-footer-transition">
        <div class="nm-ornament-divider" aria-hidden="true">
          <span class="nm-ornament-mark"></span>
        </div>
      </div>

      <footer class="nm-footer">
        <div class="nm-footer-top-rule" aria-hidden="true"></div>
        <img src="${LOGO_SRC}" alt="" aria-hidden="true" class="nm-footer-watermark" />

        <div class="nm-footer-main">
          <div class="nm-footer-brand">
            <a href="/" class="nm-footer-brand-row" aria-label="Narayana Medical Home">
              <div class="nm-footer-logo-frame">
                <img src="${LOGO_SRC}" alt="Narayana Medical Logo" />
              </div>
              <span class="nm-footer-brand-name">Narayana Medical</span>
            </a>
            <div class="nm-footer-brand-rule" aria-hidden="true"></div>
            <p>Narayana Medical is your neighbourhood pharmacy in Awaleshpur, Varanasi, conveniently located on Chunar Road, opposite Highway Hospital. Visit our store to explore medicines and healthcare essentials, or get in touch with our team for medicine availability and ordering assistance.</p>
            <a href="/order-medicine#order-via-prescription" class="nm-footer-rx-btn" data-rx-anchor="#order-via-prescription">
              ${UPLOAD_SVG}
              <span>Upload Prescription</span>
            </a>
          </div>

          <div class="nm-footer-col">
            <h3>Quick Links</h3>
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/order-medicine">Order Medicine</a></li>
              <li><a href="/order-medicine#order-via-prescription" data-rx-anchor="#order-via-prescription">Upload Prescription</a></li>
              <li><a href="/search">Search Medicines</a></li>
              <li><a href="/cart">Your Cart</a></li>
              <li><a href="/contact-us">Contact Us</a></li>
            </ul>
          </div>

          <div class="nm-footer-col nm-footer-license-col">
            <h3>License Information</h3>
            <dl class="nm-footer-license-list">
              <div>
                <dt>Form 20 Licence</dt>
                <dd>RLF20UP2024000813</dd>
              </div>
              <div>
                <dt>Form 21 Licence</dt>
                <dd>RLF21UP2024000809</dd>
              </div>
              <div>
                <dt>GSTIN</dt>
                <dd>09GGDPM9481C1Z1</dd>
              </div>
            </dl>
            <ul class="nm-footer-license-links">
              <li><a href="/license-details#license-details" data-license-anchor="#license-details">View License Details</a></li>
              <li><a href="/license-details#registered-pharmacists" data-license-anchor="#registered-pharmacists">Pharmacist Information</a></li>
            </ul>
          </div>

          <div class="nm-footer-col nm-footer-contact-col">
            <h3>Contact &amp; Location</h3>
            <div class="nm-footer-contact-items">
              <div class="nm-footer-contact-item">
                <span class="nm-footer-contact-icon">${MAP_PIN_SVG}</span>
                <span>${esc(STORE_ADDRESS)}</span>
              </div>
              <a href="tel:${esc(STORE_PHONE)}" class="nm-footer-contact-item nm-footer-plain-link">
                <span class="nm-footer-contact-icon">${PHONE_SVG}</span>
                <span>${esc(STORE_PHONE)}</span>
              </a>
              <a href="mailto:${esc(STORE_EMAIL)}" class="nm-footer-contact-item nm-footer-plain-link nm-footer-email-link">
                <span class="nm-footer-contact-icon">${MAIL_SVG}</span>
                <span>${esc(STORE_EMAIL)}</span>
              </a>
              <a
                href="${esc(buildWhatsAppEnquiryUrl())}"
                target="_blank"
                rel="noopener noreferrer"
                class="nm-footer-contact-item nm-footer-plain-link nm-footer-wa-link"
                aria-label="Chat with Narayana Medical on WhatsApp (+91 7309123098)"
              >
                <span class="nm-footer-contact-icon nm-footer-wa-icon">${WHATSAPP_SVG}</span>
                <span>WhatsApp: +91 7309123098</span>
              </a>
            </div>
            <div class="nm-footer-map-wrap">
              <iframe
                src="${STORE_MAPS_EMBED_URL}"
                title="Narayana Medical Store location on Google Maps"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                allowfullscreen
              ></iframe>
              <a href="${STORE_MAPS_SHORT_URL}" target="_blank" rel="noopener noreferrer" class="nm-footer-map-link">
                ${MAP_PIN_SVG}
                <span>Open in Google Maps</span>
                ${EXT_LINK_SVG}
              </a>
            </div>
          </div>
        </div>

        ${
          categoryLinks
            ? `<div class="nm-footer-cats-band">
                <div class="nm-footer-cats-inner">
                  <h3 class="nm-footer-cats-title">Browse by Health Category</h3>
                  <div class="nm-footer-cats-list">${categoryLinks}</div>
                </div>
              </div>`
            : ''
        }

        <div class="nm-footer-copy-band">
          <div class="nm-footer-bottom-inner">
            <p class="nm-footer-disclaimer">
              Information displayed on this website is maintained by the pharmacy. Visitors may contact the pharmacy or relevant licensing authority for further verification.
            </p>
            <div class="nm-footer-meta-row">
              <span>&copy; 2026 Narayana Medical. All rights reserved.</span>
              <span class="nm-footer-meta-sep" aria-hidden="true">|</span>
              <span>Designed &amp; Developed by <a href="https://krrishmelwani.netlify.app/" target="_blank" rel="noopener noreferrer" class="nm-footer-dev-link">Krish Melwani</a></span>
              <span class="nm-footer-meta-sep" aria-hidden="true">|</span>
              <span>Information last updated: 22 Dec 2026</span>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  function scrollToSectionHash(hash, behavior = 'smooth') {
    if (!hash || hash.length < 2) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const headerWrap = document.querySelector('.nm-header-wrap');
    const offset = (headerWrap ? headerWrap.getBoundingClientRect().height : 82) + 20;
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
    window.scrollTo({ top, behavior });
  }

  function wireLicenseAnchorLinks() {
    if (licenseAnchorWired) return;
    licenseAnchorWired = true;
    document.addEventListener('click', (e) => {
      const licLink = e.target.closest('a[data-license-anchor]');
      if (licLink) {
        const hash = licLink.getAttribute('data-license-anchor');
        if (hash) {
          e.preventDefault();
          if (document.body.getAttribute('data-page') === 'license-details') {
            history.replaceState(null, '', `/license-details${hash}`);
            scrollToSectionHash(hash, 'smooth');
          } else {
            navigateTo(`/license-details${hash}`);
          }
        }
        return;
      }

      const rxLink = e.target.closest('a[data-rx-anchor]');
      if (rxLink) {
        const rxTarget = document.getElementById('order-via-prescription');
        if (rxTarget) {
          e.preventDefault();
          history.replaceState(null, '', `${location.pathname}#order-via-prescription`);
          scrollToSectionHash('#order-via-prescription', 'smooth');
          rxTarget.classList.remove('is-highlighted');
          void rxTarget.offsetWidth;
          rxTarget.classList.add('is-highlighted');
          const waBtn = rxTarget.querySelector('[data-rx-wa-link]');
          if (waBtn) {
            window.setTimeout(() => waBtn.focus({ preventScroll: true }), 420);
          }
        } else {
          e.preventDefault();
          navigateTo(rxLink.getAttribute('href') || '/order-medicine#order-via-prescription');
        }
        return;
      }

      const sectionLink = e.target.closest('a[data-home-scroll]');
      if (sectionLink) {
        const hash = sectionLink.getAttribute('data-home-scroll');
        if (hash && document.getElementById(hash.slice(1))) {
          e.preventDefault();
          scrollToSectionHash(hash, 'smooth');
        }
      }
    });
  }

  /* ===== SEARCH AUTOCOMPLETE ===== */
  function searchProducts(query) {
    if (!CATALOG) return [];
    const q = String(query || '').trim().toLowerCase();
    if (!q) return CATALOG.products;
    return CATALOG.products.filter((p) => String(p.name || '').toLowerCase().includes(q));
  }

  function productThumbHtml(p, className = '') {
    if (p.hasImage && p.image) {
      return `<img src="${esc(p.image)}" alt="${esc(p.name)}" class="${esc(className)}" loading="lazy" decoding="async" data-img-fallback="product" data-fallback-name="${esc(p.name)}" />`;
    }
    return `<div class="nm-img-pending ${esc(className)}" aria-label="Image pending"><span>${esc(initials(p.name))}</span><small>Image pending</small></div>`;
  }

  function wireImageFallbacks() {
    document.addEventListener(
      'error',
      (e) => {
        const img = e.target;
        if (!(img instanceof HTMLImageElement)) return;
        const kind = img.getAttribute('data-img-fallback');
        if (!kind || img.dataset.fallbackApplied === '1') return;
        img.dataset.fallbackApplied = '1';
        const name = img.getAttribute('data-fallback-name') || img.alt || '';
        const div = document.createElement('div');
        div.setAttribute('aria-label', 'Image pending');
        if (kind === 'product-lg') {
          div.className = 'nm-img-pending nm-img-pending-lg';
          const sp = document.createElement('span');
          sp.textContent = initials(name);
          const sm = document.createElement('small');
          sm.textContent = 'Image pending verification';
          div.append(sp, sm);
        } else if (kind === 'search') {
          div.className = 'nm-search-thumb-pending';
          div.textContent = initials(name);
        } else if (kind === 'category') {
          div.className = 'nm-cat-img-pending';
          div.textContent = initials(name);
        } else if (kind === 'cart') {
          div.className = 'nm-cart-thumb-pending';
          div.textContent = initials(name);
        } else {
          div.className = 'nm-img-pending';
          const sp = document.createElement('span');
          sp.textContent = initials(name);
          const sm = document.createElement('small');
          sm.textContent = 'Image pending';
          div.append(sp, sm);
        }
        img.replaceWith(div);
      },
      true
    );
  }

  function wireSearchBars() {
    document.querySelectorAll('[data-search-form]').forEach((form) => {
      if (form.dataset.wired === '1') return;
      form.dataset.wired = '1';
      const input = form.querySelector('[data-search-input]');
      const dropdown = form.parentElement?.querySelector('[data-search-dropdown]');
      if (!input) return;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = input.value.trim();
        if (dropdown) dropdown.classList.remove('open');
        navigateTo(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
      });

      if (!dropdown) return;
      input.addEventListener('input', () => {
        const q = input.value.trim();
        if (!q || !CATALOG) {
          dropdown.classList.remove('open');
          return;
        }
        const matches = searchProducts(q).slice(0, 8);
        if (matches.length === 0) {
          dropdown.innerHTML = `<div style="padding:14px;font-size:13px;color:#6B6059;text-align:center">No products found for "${esc(q)}"</div>`;
        } else {
          dropdown.innerHTML = matches
            .map(
              (p) => `
              <a href="/order-medicine/${encodeURIComponent(p.slug)}" class="nm-search-item">
                ${p.hasImage && p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async" data-img-fallback="search" data-fallback-name="${esc(p.name)}" />` : `<div class="nm-search-thumb-pending">${esc(initials(p.name))}</div>`}
                <div class="nm-search-item-info">
                  <div class="nm-search-item-name">${esc(p.name)}</div>
                </div>
              </a>`
            )
            .join('');
        }
        dropdown.classList.add('open');
      });
    });

    if (!searchDocClickWired) {
      searchDocClickWired = true;
      document.addEventListener('click', (e) => {
        document.querySelectorAll('[data-search-dropdown].open').forEach((dd) => {
          if (!dd.parentElement || !dd.parentElement.contains(e.target)) {
            dd.classList.remove('open');
          }
        });
      });
    }
  }

  const HERO_PERSON_IMG = '/assets/aistudio/image_80ede639.png';
  const SEARCH_BTN_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`;
  let heroPlaceholderTimers = [];
  let posterCarouselCleanups = [];

  function clearHeroPlaceholderTimers() {
    heroPlaceholderTimers.forEach((cleanup) => {
      if (typeof cleanup === 'function') cleanup();
    });
    heroPlaceholderTimers = [];
  }

  function clearPosterCarouselTimers() {
    posterCarouselCleanups.forEach((cleanup) => {
      if (typeof cleanup === 'function') cleanup();
    });
    posterCarouselCleanups = [];
  }

  function getHeroSearchSuggestions(maxCount = 12) {
    if (!CATALOG || !Array.isArray(CATALOG.products) || CATALOG.products.length === 0) {
      return [];
    }

    const bySlug = new Map(CATALOG.products.map((p) => [p.slug, p]));
    const prioritized = [];
    const seenSlugs = new Set();

    const pushProduct = (p) => {
      if (!p || !p.slug || seenSlugs.has(p.slug)) return;
      seenSlugs.add(p.slug);
      prioritized.push(p);
    };

    if (CATALOG.sections) {
      (CATALOG.sections.popular || []).forEach((s) => pushProduct(bySlug.get(s)));
      (CATALOG.sections.spotlight || []).forEach((s) => pushProduct(bySlug.get(s)));
      (CATALOG.sections.topSelling || []).forEach((s) => pushProduct(bySlug.get(s)));
    }
    CATALOG.products.forEach((p) => {
      if (p.hasImage) pushProduct(p);
    });
    CATALOG.products.forEach(pushProduct);

    const seenNames = new Set();
    const byCategory = new Map();

    prioritized.forEach((p) => {
      const cleanName = String(p.name || '').trim().replace(/\s+/g, ' ');
      if (cleanName.length < 3 || cleanName.length > 22) return;
      const key = cleanName.toLowerCase();
      if (seenNames.has(key)) return;
      seenNames.add(key);
      const cat = String(p.category || 'General');
      if (!byCategory.has(cat)) byCategory.set(cat, []);
      byCategory.get(cat).push(cleanName);
    });

    // Round-robin across categories so suggestions cover the full Narayana Medical catalogue
    const suggestions = [];
    const buckets = [...byCategory.values()];
    let round = 0;
    while (suggestions.length < maxCount) {
      let added = false;
      for (let i = 0; i < buckets.length && suggestions.length < maxCount; i++) {
        if (round < buckets[i].length) {
          suggestions.push(buckets[i][round]);
          added = true;
        }
      }
      if (!added) break;
      round++;
    }

    // Fallback to any non-empty real catalogue names if all were > 22 chars
    if (suggestions.length === 0) {
      CATALOG.products.forEach((p) => {
        if (suggestions.length >= maxCount) return;
        const cleanName = String(p.name || '').trim().replace(/\s+/g, ' ');
        const key = cleanName.toLowerCase();
        if (cleanName && !seenNames.has(key)) {
          seenNames.add(key);
          suggestions.push(cleanName);
        }
      });
    }

    return suggestions;
  }

  function renderSearchHeroHtml(headingText = 'Narayana Medical – Your Trusted Pharmacy in Varanasi') {
    const suggestions = getHeroSearchSuggestions();
    const firstWord = suggestions[0] || '';
    return `
      <section class="nm-hero nm-hero-split">
        <img src="${ASSET_BASE}/search_background.svg" alt="" class="nm-hero-bg" aria-hidden="true" />
        <div class="nm-hero-split-inner">
          <div class="nm-hero-media">
            <img
              src="${HERO_PERSON_IMG}"
              alt="Narayana Medical trusted pharmacy representative in Varanasi"
              class="nm-hero-person"
              width="320"
              height="319"
              loading="eager"
              decoding="sync"
              fetchpriority="high"
            />
          </div>
          <div class="nm-hero-content">
            <h1 class="nm-hero-split-title">${esc(headingText)}</h1>
            <div class="nm-hero-search-wrap nm-hero-split-search">
              <form class="nm-search-form nm-hero-pill-form" data-search-form action="/search" method="GET">
                <span class="nm-hero-search-lead-icon" aria-hidden="true">${SEARCH_BTN_ICON_SVG}</span>
                <div class="nm-hero-input-box">
                  <input
                    type="search"
                    name="q"
                    class="nm-search-input nm-hero-pill-input"
                    aria-label="Search medicines and products"
                    autocomplete="off"
                    data-search-input
                    data-animated-placeholder="1"
                  />
                  <div class="nm-animated-placeholder" data-placeholder-overlay aria-hidden="true">
                    <span class="nm-ph-group" data-placeholder-group>
                      <span class="nm-ph-prefix">Search for</span>
                      <span class="nm-ph-word-wrap">
                        <span class="nm-ph-word" data-placeholder-word>${esc(firstWord)}</span>
                      </span>
                    </span>
                  </div>
                </div>
                <button type="submit" class="nm-hero-circle-search-btn" aria-label="Search medicines">
                  ${SEARCH_BTN_ICON_SVG}
                </button>
              </form>
              <div class="nm-search-dropdown" data-search-dropdown></div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function wireAnimatedPlaceholders(container = document) {
    clearHeroPlaceholderTimers();
    const suggestions = getHeroSearchSuggestions();
    if (suggestions.length === 0) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    container.querySelectorAll('[data-animated-placeholder="1"]').forEach((input) => {
      const box = input.closest('.nm-hero-input-box');
      const overlay = box?.querySelector('[data-placeholder-overlay]');
      const groupEl = overlay?.querySelector('[data-placeholder-group]');
      const wordEl = overlay?.querySelector('[data-placeholder-word]');
      if (!overlay || !groupEl || !wordEl) return;

      let idx = 0;
      let swapTimeout = null;
      wordEl.textContent = suggestions[0];

      // Gently scale font size down ONLY if a long name exceeds available width on narrow screens
      const fitPlaceholderGroup = () => {
        groupEl.style.fontSize = '';
        const available = overlay.clientWidth - 12;
        if (available <= 0) return;
        const needed = groupEl.scrollWidth;
        if (needed > available) {
          const basePx = parseFloat(window.getComputedStyle(groupEl).fontSize) || 14;
          const scaled = Math.max(10.5, Math.floor((basePx * available * 10) / needed) / 10);
          groupEl.style.fontSize = `${scaled}px`;
        }
      };

      const syncVisibility = () => {
        const hasValue = input.value.length > 0;
        overlay.classList.toggle('is-hidden', hasValue);
        if (!hasValue) fitPlaceholderGroup();
      };

      input.addEventListener('input', syncVisibility);
      input.addEventListener('focus', syncVisibility);
      input.addEventListener('blur', syncVisibility);
      window.addEventListener('resize', fitPlaceholderGroup, { passive: true });
      syncVisibility();

      // Re-measure once Gotham webfont finishes loading so width matches rendered glyph metrics
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (document.body.contains(groupEl)) fitPlaceholderGroup();
        });
      }

      if (reducedMotion || suggestions.length < 2) {
        heroPlaceholderTimers.push(() => {
          window.removeEventListener('resize', fitPlaceholderGroup);
        });
        return;
      }

      const timer = setInterval(() => {
        if (!document.body.contains(input)) {
          clearInterval(timer);
          if (swapTimeout) clearTimeout(swapTimeout);
          window.removeEventListener('resize', fitPlaceholderGroup);
          return;
        }
        if (input.value.length > 0) return;
        wordEl.classList.add('is-exiting');
        if (swapTimeout) clearTimeout(swapTimeout);
        swapTimeout = setTimeout(() => {
          if (!document.body.contains(input) || input.value.length > 0) {
            wordEl.classList.remove('is-exiting', 'is-entering');
            return;
          }
          idx = (idx + 1) % suggestions.length;
          wordEl.textContent = suggestions[idx];
          fitPlaceholderGroup();
          wordEl.classList.remove('is-exiting');
          wordEl.classList.add('is-entering');
          void wordEl.offsetWidth;
          wordEl.classList.remove('is-entering');
        }, 250);
      }, 2600);

      heroPlaceholderTimers.push(() => {
        clearInterval(timer);
        if (swapTimeout) clearTimeout(swapTimeout);
        window.removeEventListener('resize', fitPlaceholderGroup);
      });
    });
  }

  /* ===== REUSABLE INFINITE-LOOP POSTER CAROUSEL ===== */
  function renderPosterCarouselHtml(carouselId = 'nm-poster-carousel') {
    const banners = CATALOG && Array.isArray(CATALOG.banners)
      ? CATALOG.banners.filter((b) => b && b.image)
      : [];
    if (banners.length === 0) return '';

    const slideHtml = (b, isClone = false) => `
      <div class="nm-banner-slide"${isClone ? ' aria-hidden="true"' : ''}>
        <a href="${esc(b.href || '/order-medicine')}" class="nm-banner-link" aria-label="${esc(b.title || 'Promotional offer')}"${isClone ? ' tabindex="-1"' : ''}>
          <img
            src="${esc(b.image)}"
            alt="${isClone ? '' : esc(b.title || 'Narayana Medical promotional poster')}"
            loading="eager"
            decoding="async"
            draggable="false"
          />
        </a>
      </div>
    `;

    const hasMultiple = banners.length > 1;
    const trackSlides = hasMultiple
      ? [
          slideHtml(banners[banners.length - 1], true),
          ...banners.map((b) => slideHtml(b, false)),
          slideHtml(banners[0], true),
        ].join('')
      : slideHtml(banners[0], false);

    return `
      <section class="nm-section nm-poster-section" aria-label="Promotional highlights">
        <div class="nm-banner-carousel" id="${esc(carouselId)}" data-poster-carousel data-slide-count="${banners.length}">
          ${hasMultiple ? `<button type="button" class="nm-carousel-btn prev" data-banner-prev aria-label="Previous poster">&lsaquo;</button>` : ''}
          <div class="nm-banner-viewport" data-banner-viewport>
            <div class="nm-banner-track${hasMultiple ? ' is-positioned' : ''}" data-banner-track>
              ${trackSlides}
            </div>
          </div>
          ${hasMultiple ? `<button type="button" class="nm-carousel-btn next" data-banner-next aria-label="Next poster">&rsaquo;</button>` : ''}
        </div>
        ${
          hasMultiple
            ? `<div class="nm-banner-dots" data-banner-dots role="tablist" aria-label="Promotional poster slides">
                ${banners
                  .map(
                    (b, i) =>
                      `<button type="button" class="nm-banner-dot${i === 0 ? ' active' : ''}" data-banner-dot="${i}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" aria-label="Poster ${i + 1}: ${esc(b.title || '')}"></button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </section>
    `;
  }

  function wirePosterCarousels(container = document) {
    clearPosterCarouselTimers();
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const AUTOPLAY_MS = 4200;
    const SLIDE_TRANSITION = 'transform 0.58s cubic-bezier(0.22, 1, 0.36, 1)';

    container.querySelectorAll('[data-poster-carousel]').forEach((carousel) => {
      const realCount = Number(carousel.getAttribute('data-slide-count') || 0);
      if (realCount <= 1) return;

      const track = carousel.querySelector('[data-banner-track]');
      const viewport = carousel.querySelector('[data-banner-viewport]');
      const section = carousel.closest('.nm-poster-section') || carousel.parentElement || carousel;
      const prevBtn = carousel.querySelector('[data-banner-prev]');
      const nextBtn = carousel.querySelector('[data-banner-next]');
      const dots = [...section.querySelectorAll('[data-banner-dot]')];
      if (!track || !viewport) return;

      // Track layout: [clone(last), real(0), real(1), ..., real(N-1), clone(first)]
      let trackIdx = 1;
      let isAnimating = false;
      let isHovered = false;
      let isDragging = false;
      let autoplayTimer = null;
      let snapFallback = null;
      let touchStartX = 0;
      let touchStartY = 0;
      let touchDeltaX = 0;
      let touchAxis = null;
      let suppressClick = false;

      const getRealIndex = () => ((trackIdx - 1) % realCount + realCount) % realCount;

      const updateDots = (realIdx) => {
        dots.forEach((d, i) => {
          const active = i === realIdx;
          d.classList.toggle('active', active);
          d.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      };

      const setTransform = (idx, animate = true, extraPx = 0) => {
        track.style.transition = animate ? SLIDE_TRANSITION : 'none';
        track.style.transform = extraPx
          ? `translate3d(calc(-${idx * 100}% + ${extraPx}px), 0, 0)`
          : `translate3d(-${idx * 100}%, 0, 0)`;
      };

      const finalizeLoop = () => {
        if (snapFallback) {
          clearTimeout(snapFallback);
          snapFallback = null;
        }
        if (trackIdx === 0) {
          trackIdx = realCount;
          setTransform(trackIdx, false);
          void track.offsetWidth;
        } else if (trackIdx === realCount + 1) {
          trackIdx = 1;
          setTransform(trackIdx, false);
          void track.offsetWidth;
        }
        isAnimating = false;
        updateDots(getRealIndex());
      };

      const goToTrack = (nextIdx) => {
        if (isAnimating) return;
        isAnimating = true;
        trackIdx = nextIdx;
        setTransform(trackIdx, true);
        updateDots(getRealIndex());
        if (snapFallback) clearTimeout(snapFallback);
        snapFallback = setTimeout(finalizeLoop, 700);
      };

      const next = () => goToTrack(trackIdx + 1);
      const prev = () => goToTrack(trackIdx - 1);
      const goToReal = (realIdx) => {
        const safe = ((realIdx % realCount) + realCount) % realCount;
        if (safe === getRealIndex()) return;
        goToTrack(safe + 1);
      };

      const stopAutoplay = () => {
        if (autoplayTimer) {
          clearInterval(autoplayTimer);
          autoplayTimer = null;
        }
      };

      const startAutoplay = () => {
        stopAutoplay();
        if (reducedMotion || isHovered || isDragging || document.hidden) return;
        autoplayTimer = setInterval(() => {
          if (!document.body.contains(carousel)) {
            stopAutoplay();
            return;
          }
          if (!isHovered && !isDragging && !document.hidden) next();
        }, AUTOPLAY_MS);
      };

      // Initial position at first real slide (index 1)
      setTransform(trackIdx, false);
      void track.offsetWidth;
      updateDots(0);

      track.addEventListener('transitionend', (e) => {
        if (e.target === track && e.propertyName === 'transform') finalizeLoop();
      });

      prevBtn?.addEventListener('click', () => {
        prev();
        startAutoplay();
      });
      nextBtn?.addEventListener('click', () => {
        next();
        startAutoplay();
      });
      dots.forEach((d) => {
        d.addEventListener('click', () => {
          goToReal(Number(d.getAttribute('data-banner-dot')));
          startAutoplay();
        });
      });

      carousel.addEventListener('mouseenter', () => {
        isHovered = true;
        stopAutoplay();
      });
      carousel.addEventListener('mouseleave', () => {
        isHovered = false;
        startAutoplay();
      });
      carousel.addEventListener('focusin', () => {
        isHovered = true;
        stopAutoplay();
      });
      carousel.addEventListener('focusout', () => {
        if (!carousel.contains(document.activeElement)) {
          isHovered = false;
          startAutoplay();
        }
      });

      // Prevent accidental link navigation right after a swipe
      carousel.addEventListener(
        'click',
        (e) => {
          if (suppressClick) {
            e.preventDefault();
            e.stopPropagation();
            suppressClick = false;
          }
        },
        true
      );

      // Mobile touch swipe support
      viewport.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length !== 1 || isAnimating) return;
          isDragging = true;
          stopAutoplay();
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          touchDeltaX = 0;
          touchAxis = null;
        },
        { passive: true }
      );

      viewport.addEventListener(
        'touchmove',
        (e) => {
          if (!isDragging || e.touches.length !== 1) return;
          const dx = e.touches[0].clientX - touchStartX;
          const dy = e.touches[0].clientY - touchStartY;
          if (!touchAxis) {
            if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
              touchAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
            }
          }
          if (touchAxis === 'x') {
            touchDeltaX = dx;
            setTransform(trackIdx, false, touchDeltaX);
          }
        },
        { passive: true }
      );

      const endTouch = () => {
        if (!isDragging) return;
        isDragging = false;
        if (touchAxis === 'x') {
          if (Math.abs(touchDeltaX) > 40) {
            suppressClick = true;
            if (touchDeltaX < 0) next();
            else prev();
          } else {
            setTransform(trackIdx, true, 0);
          }
        }
        touchDeltaX = 0;
        touchAxis = null;
        startAutoplay();
      };

      viewport.addEventListener('touchend', endTouch, { passive: true });
      viewport.addEventListener('touchcancel', endTouch, { passive: true });

      const onVisibilityChange = () => {
        if (document.hidden) {
          stopAutoplay();
        } else {
          finalizeLoop();
          startAutoplay();
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      startAutoplay();

      posterCarouselCleanups.push(() => {
        stopAutoplay();
        if (snapFallback) clearTimeout(snapFallback);
        document.removeEventListener('visibilitychange', onVisibilityChange);
      });
    });
  }

  /* ===== PRODUCT CARD (NAME + IMAGE + ADD TO CART) ===== */
  function productCardHtml(p) {
    const qty = getQty(p.slug);
    return `
      <div class="nm-product-card nm-product-card-simple" data-product-card="${esc(p.slug)}">
        <a href="/order-medicine/${encodeURIComponent(p.slug)}" class="nm-product-card-link">
          <div class="nm-product-img-wrap">
            ${productThumbHtml(p)}
          </div>
          <span class="nm-product-name" title="${esc(p.name)}">${esc(p.name)}</span>
        </a>
        <div class="nm-product-card-action" data-cart-control="${esc(p.slug)}">
          ${cartControlHtml(p.slug, qty)}
        </div>
      </div>
    `;
  }

  function cartControlHtml(slug, qty = 0) {
    const safeQty = Math.max(0, Number(qty || 0));
    if (safeQty > 0) {
      return `
        <div class="nm-qty-stepper nm-card-qty-stepper" aria-label="Quantity in cart">
          <button type="button" data-qty-dec="${esc(slug)}" aria-label="Decrease quantity">&minus;</button>
          <span aria-live="polite">${safeQty}</span>
          <button type="button" data-qty-inc="${esc(slug)}" aria-label="Increase quantity">+</button>
        </div>
      `;
    }
    return `<button type="button" class="nm-add-btn" data-add-slug="${esc(slug)}">Add to Cart</button>`;
  }

  function syncProductControls() {
    document.querySelectorAll('[data-cart-control]').forEach((wrap) => {
      const slug = wrap.getAttribute('data-cart-control');
      wrap.innerHTML = cartControlHtml(slug, getQty(slug));
    });
  }

  function wireProductClicks(container = document) {
    if (!container || productClicksWired) return;
    productClicksWired = true;
    container.addEventListener('click', (e) => {
      const findProduct = (slug) =>
        (CATALOG && CATALOG.products.find((x) => x.slug === slug)) ||
        readCart().find((x) => x.slug === slug);

      const addBtn = e.target.closest('[data-add-slug]');
      if (addBtn) {
        e.preventDefault();
        e.stopPropagation();
        const slug = addBtn.getAttribute('data-add-slug');
        addToCart(findProduct(slug), 1);
        return;
      }
      const incBtn = e.target.closest('[data-qty-inc]');
      if (incBtn) {
        e.preventDefault();
        e.stopPropagation();
        const slug = incBtn.getAttribute('data-qty-inc');
        addToCart(findProduct(slug), 1);
        return;
      }
      const decBtn = e.target.closest('[data-qty-dec]');
      if (decBtn) {
        e.preventDefault();
        e.stopPropagation();
        const slug = decBtn.getAttribute('data-qty-dec');
        addToCart(findProduct(slug), -1);
      }
    });
  }

  /* ===== PAGE: HOME ===== */
  function renderHome() {
    const root = document.getElementById('nm-page');
    if (!root || !CATALOG) return;
    const bySlug = new Map(CATALOG.products.map((p) => [p.slug, p]));
    const pick = (slugs) => slugs.map((s) => bySlug.get(s)).filter(Boolean);

    const popular = pick(CATALOG.sections.popular).slice(0, 14);
    const spotlight = pick(CATALOG.sections.spotlight).slice(0, 14);
    const topSelling = pick(CATALOG.sections.topSelling).slice(0, 16);

    const carouselSection = (title, sectionKey, items, extraId = '', extraBarHtml = '') => `
      <section class="nm-section"${extraId ? ` id="${esc(extraId)}"` : ''}>
        <div class="nm-section-head">
          <h2 class="nm-section-title">${esc(title)}</h2>
          <a href="/search?section=${encodeURIComponent(sectionKey)}" class="nm-view-all">
            View All ${ARROW_RIGHT_SVG}
          </a>
        </div>
        ${extraBarHtml}
        <div class="nm-product-row-wrap">
          <button type="button" class="nm-carousel-btn prev" data-scroll-row="row-${sectionKey}" data-dir="-1" aria-label="Scroll left">&lsaquo;</button>
          <div class="nm-product-row" id="row-${sectionKey}">
            ${items.map(productCardHtml).join('')}
          </div>
          <button type="button" class="nm-carousel-btn next" data-scroll-row="row-${sectionKey}" data-dir="1" aria-label="Scroll right">&rsaquo;</button>
        </div>
      </section>
    `;

    const spotlightNavHtml = `
      <div class="nm-spotlight-nav" role="navigation" aria-label="Medicine browsing shortcuts">
        <a href="#popular-medicines" class="nm-spotlight-nav-btn" data-home-scroll="#popular-medicines">
          <span>Popular Medicines &amp; Products</span>
          ${ARROW_RIGHT_SVG}
        </a>
        <a href="#browse-categories" class="nm-spotlight-nav-btn nm-spotlight-nav-btn-alt" data-home-scroll="#browse-categories">
          <span>Browse by Health Category</span>
          ${ARROW_RIGHT_SVG}
        </a>
      </div>
    `;

    root.innerHTML = `
      ${renderSearchHeroHtml()}

      <section class="nm-section">
        <div class="nm-quality-head">
          <h2 class="nm-section-title">Quality Medicines &amp; Healthcare Essentials in Varanasi</h2>
          <p class="nm-section-subtitle">A trusted medical store and pharmacy in Awaleshpur serving Akhari, Amara and nearby areas as a medical shop and chemist shop on Chunar Road, in front of Highway Hospital, Varanasi.</p>
        </div>
        <div class="nm-quality-grid">
          ${CATALOG.qualityCards
            .map(
              (q) => `
              <div class="nm-quality-card">
                <img src="${esc(q.image)}" alt="${esc(q.title)}" />
                <h3>${esc(q.title)}</h3>
                <p>${esc(q.description)}</p>
              </div>`
            )
            .join('')}
        </div>
      </section>

      ${renderPosterCarouselHtml('nm-home-posters')}

      ${renderPrescriptionSectionHtml()}

      ${carouselSection('Popular Medicines & Products', 'popular', popular, 'popular-medicines')}

      <section class="nm-section" id="browse-categories">
        <div class="nm-section-head">
          <h2 class="nm-section-title">Browse by Health Category</h2>
        </div>
        <div class="nm-category-grid">
          ${CATALOG.categories
            .map(
              (c) => `
              <a href="/search?category=${encodeURIComponent(c.title)}" class="nm-category-card">
                ${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.title)}" loading="lazy" decoding="async" data-img-fallback="category" data-fallback-name="${esc(c.title)}" />` : `<div class="nm-cat-img-pending">${esc(initials(c.title))}</div>`}
                <span>${esc(c.title)}</span>
              </a>`
            )
            .join('')}
        </div>
      </section>

      ${carouselSection('In the spotlight', 'spotlight', spotlight, 'in-the-spotlight', spotlightNavHtml)}
      ${carouselSection('Featured Catalogue', 'topSelling', topSelling)}

      <section class="nm-section">
        <div class="nm-why-layout">
          <div class="nm-why-media">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_115daa72cc7cca91_1eb61aaf.png"
              alt="Narayana Medical trusted healthcare representative"
              class="nm-why-img"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="nm-why-content">
            <h2 class="nm-section-title">Why Choose Narayana Medical?</h2>
            <p class="nm-section-subtitle">Narayana Medical is a licensed medical store in Varanasi, committed to making healthcare accessible with genuine medicines, registered pharmacist guidance and dependable local service.</p>
            <div class="nm-why-grid">
              ${CATALOG.whyChooseCards
                .map(
                  (w) => `
                  <div class="nm-why-card">
                    <img src="${esc(w.image)}" alt="${esc(w.title)}" />
                    <h3>${esc(w.title)}</h3>
                    <p>${esc(w.description)}</p>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      ${renderReviewsSectionHtml()}
    `;

    wireSearchBars();
    wireAnimatedPlaceholders(root);
    wirePrescriptionSections(root);
    wirePosterCarousels(root);

    // Horizontal product row scroll arrows
    root.querySelectorAll('[data-scroll-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = document.getElementById(btn.getAttribute('data-scroll-row'));
        const dir = Number(btn.getAttribute('data-dir'));
        if (row) row.scrollBy({ left: dir * 640, behavior: 'smooth' });
      });
    });

    wireReviewsCarousel();
  }

  /* ===== GOOGLE REVIEWS HORIZONTAL CAROUSEL ===== */
  function firstInitial(name) {
    const clean = String(name || 'N').trim();
    return clean ? Array.from(clean)[0].toUpperCase() : 'N';
  }

  function avatarBg(name) {
    const palette = ['#611D12', '#1A73E8', '#188038', '#B06000', '#7B1FA2', '#00796B', '#C2185B', '#455A64'];
    const s = String(name || '');
    let hash = 0;
    for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) | 0;
    return palette[Math.abs(hash) % palette.length];
  }

  function renderReviewsSectionHtml() {
    const profileUrl = GOOGLE_REVIEWS?.profileUrl || GOOGLE_REVIEWS_URL;
    const overallRating = Number(GOOGLE_REVIEWS?.overallRating ?? 5).toFixed(1);
    const totalCount = Number(GOOGLE_REVIEWS?.totalReviewCount ?? 149);
    const reviews = Array.isArray(GOOGLE_REVIEWS?.reviews) ? GOOGLE_REVIEWS.reviews : [];
    const hasReviews = reviews.length > 0;
    const GOLD_STAR = `<svg viewBox="0 0 20 20" fill="#FBBC04" aria-hidden="true"><path d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.22l-4.94 2.59.94-5.5-4-3.9 5.53-.8L10 1.6z"/></svg>`;
    const fiveGoldStars = GOLD_STAR.repeat(5);

    return `
      <section class="nm-reviews-section" aria-labelledby="nm-reviews-heading">
        <div class="nm-reviews-inner">
          <div class="nm-reviews-head">
            <div>
              <div class="nm-reviews-kicker">${GOOGLE_G_SVG}<span>Google Reviews</span></div>
              <h2 class="nm-reviews-title" id="nm-reviews-heading">What Our Customers Say</h2>
              <p class="nm-section-subtitle">Trusted by our customers for quality medicines and reliable service.</p>
            </div>
            ${
              hasReviews
                ? `<div class="nm-reviews-controls">
                    <button type="button" class="nm-reviews-arrow" id="nm-rev-prev" aria-label="Previous reviews">&lsaquo;</button>
                    <button type="button" class="nm-reviews-arrow" id="nm-rev-next" aria-label="Next reviews">&rsaquo;</button>
                  </div>`
                : ''
            }
          </div>

          <div class="nm-reviews-summary" aria-label="${esc(overallRating)} out of 5 stars based on ${totalCount} Google Reviews">
            <div class="nm-reviews-summary-left">
              <div class="nm-reviews-score">${esc(overallRating)}</div>
              <div class="nm-reviews-summary-meta">
                <div class="nm-stars nm-stars-lg" aria-hidden="true">${fiveGoldStars}</div>
                <div class="nm-reviews-count">${totalCount} Google Reviews</div>
              </div>
            </div>
            <div class="nm-reviews-summary-google">
              ${GOOGLE_G_SVG}
              <span>Verified Google Rating</span>
            </div>
          </div>

          ${
            hasReviews
              ? `<div class="nm-reviews-viewport">
                  <div class="nm-reviews-track" id="nm-reviews-track">
                    ${reviews
                      .map((r) => {
                        const letter = firstInitial(r.author);
                        const bg = avatarBg(r.author);
                        const hasRating = r.rating !== null && r.rating !== undefined && Number(r.rating) >= 1;
                        const rating = hasRating ? Math.max(1, Math.min(5, Math.round(Number(r.rating)))) : 0;
                        const starsHtml = hasRating
                          ? `<div class="nm-stars" aria-label="${rating} out of 5 stars">${Array.from({ length: 5 }, (_, i) => (i < rating ? GOLD_STAR : STAR_EMPTY_SVG)).join('')}</div>`
                          : '';
                        const avatarHtml = r.avatar
                          ? `<div class="nm-review-avatar nm-review-avatar-photo" style="background:${bg}" data-initial="${esc(letter)}">
                              <img src="${esc(r.avatar)}" alt="${esc(r.author)}" referrerpolicy="no-referrer" loading="lazy" onerror="const p=this.parentElement;this.remove();p.textContent=p.dataset.initial||'';" />
                            </div>`
                          : `<div class="nm-review-avatar nm-review-avatar-initial" style="background:${bg}" aria-hidden="true">${esc(letter)}</div>`;

                        return `
                          <article class="nm-review-card">
                            <div class="nm-review-card-top">
                              ${avatarHtml}
                              <div class="nm-review-author-col">
                                <div class="nm-review-author">${esc(r.author)}</div>
                                <div class="nm-review-meta-google">${GOOGLE_G_SVG}<span>Google Review</span></div>
                              </div>
                            </div>
                            ${starsHtml}
                            <p class="nm-review-text">${esc(r.text)}</p>
                          </article>
                        `;
                      })
                      .join('')}
                  </div>
                </div>`
              : ''
          }

          <div class="nm-reviews-footer">
            <div class="nm-reviews-google-note">${GOOGLE_G_SVG}<span>Narayana Medical Store (दवा 24×7) on Google Maps</span></div>
            <a href="${esc(profileUrl)}" target="_blank" rel="noopener noreferrer" class="nm-reviews-read-more">
              <span>Read More Google Reviews</span>
              ${ARROW_RIGHT_SVG}
            </a>
          </div>
        </div>
      </section>
    `;
  }

  function wireReviewsCarousel() {
    const track = document.getElementById('nm-reviews-track');
    const prev = document.getElementById('nm-rev-prev');
    const next = document.getElementById('nm-rev-next');
    if (!track || !prev || !next) return;

    const getStep = () => {
      const card = track.querySelector('.nm-review-card');
      return card ? card.getBoundingClientRect().width + 18 : 340;
    };

    const syncButtons = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= maxScroll - 2;
    };

    prev.addEventListener('click', () => {
      track.scrollBy({ left: -getStep(), behavior: 'smooth' });
    });
    next.addEventListener('click', () => {
      track.scrollBy({ left: getStep(), behavior: 'smooth' });
    });
    track.addEventListener('scroll', syncButtons, { passive: true });
    window.addEventListener('resize', syncButtons, { passive: true });
    syncButtons();
  }

  /* ===== PAGE: ORDER MEDICINE ===== */
  function renderOrderMedicine() {
    const root = document.getElementById('nm-page');
    if (!root || !CATALOG) return;
    const allProducts = CATALOG.products;

    const categoryChipsHtml = `
      <div class="nm-cat-chips" id="nm-om-chips" role="tablist" aria-label="Product categories">
        <button type="button" class="nm-cat-chip active" data-om-cat="">All</button>
        ${CATALOG.categories
          .map(
            (c) => `<button type="button" class="nm-cat-chip" data-om-cat="${esc(c.title)}">${esc(c.title)}</button>`
          )
          .join('')}
      </div>
    `;

    root.innerHTML = `
      ${renderSearchHeroHtml('Medicines & Healthcare Products')}

      <section class="nm-section">
        <div class="nm-action-cards-3">
          <a href="/search" class="nm-action-card">
            <img src="${ASSET_BASE}/search-blue.webp" alt="Search medicines" class="nm-icon-warm" />
            <div>
              <h3>Search by Product Name</h3>
              <span>Search Now &rarr;</span>
            </div>
          </a>
          <a href="#all-medicines" class="nm-action-card">
            <img src="${ASSET_BASE}/icons/refill_order_purple.svg" alt="Browse categories" />
            <div>
              <h3>Browse Health Categories</h3>
              <span>View Catalogue &rarr;</span>
            </div>
          </a>
          <a href="/contact-us" class="nm-action-card">
            <img src="${ASSET_BASE}/home_page/doctor_trust.webp" alt="Contact Narayana Medical" />
            <div>
              <h3>Need Assistance?</h3>
              <span>Contact Us &rarr;</span>
            </div>
          </a>
        </div>
      </section>

      <section class="nm-section">
        <div class="nm-stats-strip">
          <div><strong>${allProducts.length}</strong><span>Products in Catalogue</span></div>
          <div><strong>${CATALOG.categories.length}</strong><span>Organised Categories</span></div>
          <div><strong>Verified</strong><span>Narayana Medical Product List</span></div>
        </div>
      </section>

      ${renderPosterCarouselHtml('nm-medicines-posters')}

      ${renderPrescriptionSectionHtml()}

      <section class="nm-section" id="all-medicines">
        <div class="nm-section-head" style="flex-direction:column;align-items:flex-start;gap:6px">
          <h2 class="nm-section-title" id="nm-om-heading">All Products</h2>
          <p class="nm-section-subtitle" style="margin:0">Browse pain relief medicines, cold and cough medicines, fever and allergy medicines, acidity and gas medicines, blood pressure medicines and everyday healthcare products. Search by name or enquire on WhatsApp to check medicine availability.</p>
        </div>
        ${categoryChipsHtml}
        <div class="nm-product-grid" id="nm-om-grid">
          ${allProducts.map(productCardHtml).join('')}
        </div>
      </section>
    `;

    wireSearchBars();
    wireAnimatedPlaceholders(root);
    wirePrescriptionSections(root);
    wirePosterCarousels(root);

    const chips = [...root.querySelectorAll('[data-om-cat]')];
    const grid = document.getElementById('nm-om-grid');
    const heading = document.getElementById('nm-om-heading');
    chips.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-om-cat');
        chips.forEach((b) => b.classList.toggle('active', b === btn));
        const filtered = cat ? allProducts.filter((p) => p.category === cat) : allProducts;
        if (heading) heading.textContent = cat || 'All Products';
        if (grid) grid.innerHTML = filtered.map(productCardHtml).join('');
      });
    });
  }

  /* ===== PAGE: PRODUCT DETAIL (NAME + IMAGE + CATEGORY ONLY) ===== */
  function renderProductDetail() {
    const root = document.getElementById('nm-page');
    if (!root || !CATALOG) return;
    const slug = decodeURIComponent(location.pathname.replace(/^\/order-medicine\//, '').replace(/\/+$/, ''));
    const p = CATALOG.products.find((x) => x.slug === slug);

    if (!p) {
      root.innerHTML = `
        <section class="nm-section">
          <div class="nm-empty-state">
            <h1 style="margin:0 0 8px;font-size:22px;color:#2A1915">Product not found</h1>
            <p style="color:#6B6059;margin:0 0 18px">This product is not included in the current Narayana Medical catalogue.</p>
            <a href="/order-medicine" class="nm-btn-primary">Browse Medicines</a>
          </div>
        </section>
      `;
      return;
    }

    document.title = `${p.name} | Narayana Medical Varanasi`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `Check availability of ${p.name}${p.category ? ` (${p.category})` : ''} at Narayana Medical in Awaleshpur, Akhari, Chunar Road, Varanasi and enquire on WhatsApp.`
      );
    }
    const related = CATALOG.products
      .filter((x) => x.slug !== p.slug && x.category === p.category)
      .slice(0, 6);

    root.innerHTML = `
      <section class="nm-section">
        <p style="font-size:12px;color:#6B6059;margin:0 0 16px">
          <a href="/" style="color:#611D12">Home</a> / <a href="/order-medicine" style="color:#611D12">Medicines</a> / ${esc(p.name)}
        </p>
        <div class="nm-pdp nm-pdp-simple">
          <div class="nm-pdp-img-box">
            ${p.hasImage && p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="eager" decoding="async" data-img-fallback="product-lg" data-fallback-name="${esc(p.name)}" />` : `<div class="nm-img-pending nm-img-pending-lg" aria-label="Image pending"><span>${esc(initials(p.name))}</span><small>Image pending verification</small></div>`}
          </div>
          <div class="nm-pdp-info-simple">
            <a href="/search?category=${encodeURIComponent(p.category)}" class="nm-pdp-cat-link">${esc(p.category)}</a>
            <h1 class="nm-pdp-title">${esc(p.name)}</h1>
            <div class="nm-pdp-actions" data-cart-control="${esc(p.slug)}">
              ${cartControlHtml(p.slug, getQty(p.slug))}
            </div>
            <a href="/order-medicine" class="nm-btn-outline-brown" style="align-self:flex-start;margin-top:12px">&larr; Back to Catalogue</a>
          </div>
        </div>
      </section>

      ${
        related.length > 0
          ? `<section class="nm-section">
              <div class="nm-section-head">
                <h2 class="nm-section-title">More in ${esc(p.category)}</h2>
                <a href="/search?category=${encodeURIComponent(p.category)}" class="nm-view-all">View All ${ARROW_RIGHT_SVG}</a>
              </div>
              <div class="nm-product-grid">
                ${related.map(productCardHtml).join('')}
              </div>
            </section>`
          : ''
      }
    `;
  }

  /* ===== PAGE: SEARCH ===== */
  function renderSearch() {
    const root = document.getElementById('nm-page');
    if (!root || !CATALOG) return;
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || '';
    const category = params.get('category') || '';
    const section = params.get('section') || '';

    const bySlug = new Map(CATALOG.products.map((p) => [p.slug, p]));
    let items = CATALOG.products;
    let heading = 'All Products';

    if (section && CATALOG.sections[section]) {
      items = CATALOG.sections[section].map((s) => bySlug.get(s)).filter(Boolean);
      const titles = {
        popular: 'Popular Medicines & Products',
        spotlight: 'In the spotlight',
        topSelling: 'Featured Catalogue',
        frequentlyOrdered: 'Frequently Purchased',
      };
      heading = titles[section] || 'Products';
    } else if (q) {
      items = searchProducts(q);
      if (category) items = items.filter((p) => p.category === category);
      heading = `Search results for "${q}"`;
    } else if (category) {
      heading = category;
      items = CATALOG.products.filter((p) => p.category === category);
    }

    root.innerHTML = `
      <section class="nm-section">
        <div style="margin-bottom:18px">
          <h1 class="nm-section-title" style="font-size:24px">${esc(heading)}</h1>
          <p class="nm-section-subtitle">${items.length} product${items.length === 1 ? '' : 's'} in catalogue</p>
        </div>

        <form class="nm-search-form" data-search-form action="/search" method="GET" style="max-width:560px;margin-bottom:18px;background:#fff">
          <img src="${ASSET_BASE}/icons/search_icon.svg" alt="Search" />
          <input type="search" name="q" value="${esc(q)}" class="nm-search-input" placeholder="Search medicines and products by name" autocomplete="off" data-search-input />
          <button type="submit" class="nm-search-btn">Search</button>
        </form>

        <div class="nm-cat-chips" role="navigation" aria-label="Filter by category">
          <a href="/search" class="nm-cat-chip ${!category && !q && !section ? 'active' : ''}">All</a>
          ${CATALOG.categories
            .map(
              (c) =>
                `<a href="/search?category=${encodeURIComponent(c.title)}" class="nm-cat-chip ${category === c.title ? 'active' : ''}">${esc(c.title)}</a>`
            )
            .join('')}
        </div>

        ${
          items.length === 0
            ? `<div class="nm-empty-state">
                <h2 style="margin:0 0 8px;color:#2A1915;font-size:18px">No matching products found</h2>
                <p style="color:#6B6059;margin:0 0 16px">Try searching another product name or browse a category above.</p>
                <a href="/search" class="nm-btn-primary">Show All Products</a>
              </div>`
            : `<div class="nm-product-grid">${items.map(productCardHtml).join('')}</div>`
        }
      </section>
    `;

    wireSearchBars();
  }

  /* ===== PAGE: CART ===== */
  function renderCart() {
    const root = document.getElementById('nm-page');
    if (!root) return;
    const cart = readCart();

    if (cart.length === 0) {
      root.innerHTML = `
        <section class="nm-section">
          <h1 class="nm-section-title" style="font-size:24px;margin-bottom:16px">Your Cart</h1>
          <div class="nm-empty-state">
            <img src="${ASSET_BASE}/cart1.webp" alt="Empty cart" style="width:48px;height:48px;margin:0 auto 12px;opacity:0.6" />
            <h2 style="margin:0 0 8px;font-size:18px;color:#2A1915">Your cart is empty</h2>
            <p style="color:#6B6059;margin:0 0 18px">Please add medicines or products to your cart before placing an order through WhatsApp.</p>
            <div class="nm-empty-cart-actions">
              <a href="/order-medicine" class="nm-btn-primary">Browse Medicines</a>
              <button type="button" class="nm-btn-wa-order nm-btn-wa-disabled" disabled aria-disabled="true">
                ${WHATSAPP_SVG}
                <span>Order Through WhatsApp</span>
              </button>
            </div>
          </div>
        </section>
      `;
      return;
    }

    const totalItems = cart.reduce((s, i) => s + Number(i.qty || 0), 0);
    const hasPrices = cart.some((i) => Number(i.sales_price || 0) > 0);
    const totalMrp = hasPrices ? cart.reduce((s, i) => s + Number(i.mrp || i.sales_price || 0) * i.qty, 0) : 0;
    const subtotal = hasPrices ? cart.reduce((s, i) => s + Number(i.sales_price || 0) * i.qty, 0) : 0;
    const savings = Math.max(0, totalMrp - subtotal);
    const waUrl = buildWhatsAppOrderUrl(cart);

    root.innerHTML = `
      <section class="nm-section">
        <div class="nm-section-head">
          <h1 class="nm-section-title" style="font-size:24px">Your Cart (${totalItems} item${totalItems === 1 ? '' : 's'})</h1>
          <button type="button" class="nm-remove-btn" id="nm-clear-cart">Clear Cart</button>
        </div>
        <div class="nm-cart-layout">
          <div class="nm-cart-list">
            ${cart
              .map(
                (i) => `
                <div class="nm-cart-row" data-cart-row="${esc(i.slug)}">
                  ${
                    i.hasImage && i.image
                      ? `<img src="${esc(i.image)}" alt="${esc(i.name)}" loading="lazy" decoding="async" data-img-fallback="cart" data-fallback-name="${esc(i.name)}" />`
                      : `<div class="nm-cart-thumb-pending" aria-label="Image pending">${esc(initials(i.name))}</div>`
                  }
                  <div class="nm-cart-row-info">
                    <a href="/order-medicine/${encodeURIComponent(i.slug)}" class="nm-cart-item-name">${esc(i.name)}</a>
                    ${i.category ? `<div class="nm-cart-item-cat">${esc(i.category)}</div>` : ''}
                    ${
                      hasPrices && Number(i.sales_price || 0) > 0
                        ? `<div style="display:flex;gap:8px;align-items:baseline;margin-top:4px">
                            <strong style="color:#421109;font-size:14px">${money(i.sales_price * i.qty)}</strong>
                            ${i.mrp > i.sales_price ? `<span style="font-size:12px;color:#6B6059;text-decoration:line-through">${money(i.mrp * i.qty)}</span>` : ''}
                          </div>`
                        : ''
                    }
                  </div>
                  <div class="nm-cart-row-controls">
                    <div class="nm-qty-stepper" style="width:104px" aria-label="Quantity for ${esc(i.name)}">
                      <button type="button" data-qty-dec="${esc(i.slug)}" aria-label="Decrease quantity">&minus;</button>
                      <span>${i.qty}</span>
                      <button type="button" data-qty-inc="${esc(i.slug)}" aria-label="Increase quantity">+</button>
                    </div>
                    <button type="button" class="nm-remove-btn" data-remove-slug="${esc(i.slug)}">Remove</button>
                  </div>
                </div>`
              )
              .join('')}
          </div>

          <div class="nm-summary-card">
            <h2 style="font-size:16px;font-weight:700;color:#2A1915;margin:0 0 12px">Order Summary</h2>
            <div class="nm-summary-row"><span>Products</span><span>${cart.length}</span></div>
            <div class="nm-summary-row nm-summary-total"><span>Total Items</span><span>${totalItems}</span></div>
            ${
              hasPrices
                ? `<div class="nm-summary-row"><span>Total MRP</span><span>${money(totalMrp)}</span></div>
                   <div class="nm-summary-row" style="color:#027A48"><span>Savings</span><span>&minus; ${money(savings)}</span></div>
                   <div class="nm-summary-row nm-summary-total"><span>Subtotal</span><span>${money(subtotal)}</span></div>`
                : ''
            }
            <a
              href="${esc(waUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              id="nm-wa-order-btn"
              class="nm-btn-wa-order nm-btn-wa-full"
            >
              ${WHATSAPP_SVG}
              <span>Order Through WhatsApp</span>
            </a>
            <a href="/order-medicine" class="nm-btn-outline-brown nm-cart-continue-btn">Continue Browsing</a>
            <div class="nm-notice">
              Clicking <strong>Order Through WhatsApp</strong> opens WhatsApp (+91 7309123098) with your complete pre-filled order list so you can review and send it directly to Narayana Medical.
            </div>
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-remove-slug]').forEach((btn) => {
      btn.addEventListener('click', () => removeFromCart(btn.getAttribute('data-remove-slug')));
    });

    document.getElementById('nm-clear-cart')?.addEventListener('click', () => {
      writeCart([]);
      showToast('Cart cleared');
    });

    document.getElementById('nm-wa-order-btn')?.addEventListener('click', (e) => {
      const latestCart = readCart();
      if (latestCart.length === 0) {
        e.preventDefault();
        showToast('Your cart is empty. Please add products first.');
        renderCart();
        return;
      }
      const freshUrl = buildWhatsAppOrderUrl(latestCart);
      if (!freshUrl) {
        e.preventDefault();
        showToast('Could not generate WhatsApp order message.');
        return;
      }
      e.currentTarget.setAttribute('href', freshUrl);
    });
  }

  /* ===== PAGE: ABOUT & CONTACT ===== */
  function renderAbout() {
    const root = document.getElementById('nm-page');
    if (!root) return;
    root.innerHTML = `
      <section class="nm-section" style="max-width:860px">
        <h1 class="nm-section-title" style="font-size:28px;margin-bottom:14px">About Narayana Medical</h1>
        <p style="font-size:15px;line-height:24px;color:#3B302B;margin-bottom:14px">
          Narayana Medical is a licensed medical store and pharmacy located at Amara, Chunar Road, in front of Highway Hospital, Chauraha, Awaleshpur, Akhari, Varanasi, Uttar Pradesh 221106.
        </p>
        <p style="font-size:15px;line-height:24px;color:#3B302B;margin-bottom:22px">
          Explore our medicines and healthcare essentials catalogue, check product availability, view our <a href="/license-details" style="color:#611D12;text-decoration:underline">pharmacy license and registered pharmacist details</a>, or <a href="/contact-us" style="color:#611D12;text-decoration:underline">contact us</a> for assistance on WhatsApp.
        </p>
        <a href="/order-medicine" class="nm-btn-primary">Browse Medicines</a>
      </section>
    `;
  }

  const STORE_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5L4.8 4h14.4L21 9.5"/><path d="M3 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 2.45"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/></svg>`;
  const DIRECTIONS_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`;
  const CROSS_MOTIF_SVG = `<svg viewBox="0 0 180 180" fill="currentColor" aria-hidden="true"><path d="M68 12h44a16 16 0 0 1 16 16v24h24a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16h-24v24a16 16 0 0 1-16 16H68a16 16 0 0 1-16-16v-24H28a16 16 0 0 1-16-16V68a16 16 0 0 1 16-16h24V28a16 16 0 0 1 16-16z"/></svg>`;

  function renderContact() {
    const root = document.getElementById('nm-page');
    if (!root) return;

    root.innerHTML = `
      <section class="nm-contact-banner">
        <div class="nm-contact-banner-motif" aria-hidden="true">${CROSS_MOTIF_SVG}</div>
        <div class="nm-contact-banner-inner">
          <p class="nm-contact-breadcrumb">
            <a href="/">Home</a> <span>/</span> Contact Us
          </p>
          <h1 class="nm-contact-hero-title">Get in Touch with Narayana Medical</h1>
          <p class="nm-contact-hero-sub">
            Visit our medical store in Awaleshpur, near Akhari, Varanasi, located on Chunar Road in front of Highway Hospital, or reach out for medicine availability and pharmacy assistance.
          </p>
        </div>
      </section>

      <section class="nm-section nm-contact-page">
        <div class="nm-contact-cards-grid" aria-label="Contact Information">
          <div class="nm-contact-info-card">
            <div class="nm-contact-info-row">
              <div class="nm-contact-icon-badge" aria-hidden="true">${STORE_ICON_SVG}</div>
              <div class="nm-contact-info-text">
                <span class="nm-contact-info-label">Pharmacy</span>
                <strong class="nm-contact-info-value nm-contact-info-value-dark">Narayana Medical</strong>
              </div>
            </div>
            <div class="nm-contact-divider" aria-hidden="true"></div>
            <div class="nm-contact-info-row">
              <div class="nm-contact-icon-badge" aria-hidden="true">${MAP_PIN_SVG}</div>
              <div class="nm-contact-info-text">
                <span class="nm-contact-info-label">Address</span>
                <address class="nm-contact-address">${esc(STORE_ADDRESS)}</address>
              </div>
            </div>
          </div>

          <div class="nm-contact-info-card">
            <div class="nm-contact-info-row">
              <div class="nm-contact-icon-badge" aria-hidden="true">${PHONE_SVG}</div>
              <div class="nm-contact-info-text">
                <span class="nm-contact-info-label">Phone</span>
                <a href="tel:${esc(STORE_PHONE)}" class="nm-contact-info-value nm-contact-info-link">${esc(STORE_PHONE)}</a>
              </div>
            </div>
            <div class="nm-contact-divider" aria-hidden="true"></div>
            <div class="nm-contact-info-row">
              <div class="nm-contact-icon-badge" aria-hidden="true">${MAIL_SVG}</div>
              <div class="nm-contact-info-text">
                <span class="nm-contact-info-label">Email</span>
                <a href="mailto:${esc(STORE_EMAIL)}" class="nm-contact-info-value nm-contact-info-link nm-contact-email">${esc(STORE_EMAIL)}</a>
              </div>
            </div>
          </div>
        </div>

        <div class="nm-contact-main-grid">
          <div class="nm-contact-map-card">
            <div class="nm-contact-card-head">
              <h2 class="nm-contact-card-title">Find Us on Google Maps</h2>
              <p class="nm-contact-card-sub">Visit Narayana Medical Store (दवा 24×7) in front of Highway Hospital, Varanasi.</p>
            </div>
            <div class="nm-contact-map-frame">
              <iframe
                src="${STORE_MAPS_EMBED_URL}"
                title="Narayana Medical Store location on Google Maps"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                allowfullscreen
              ></iframe>
            </div>
            <div class="nm-contact-map-footer">
              <div class="nm-contact-map-caption">
                <strong>Narayana Medical Store (दवा 24×7)</strong>
                <span>${esc(STORE_ADDRESS)}</span>
              </div>
              <a href="${STORE_MAPS_SHORT_URL}" target="_blank" rel="noopener noreferrer" class="nm-btn-primary nm-contact-directions-btn">
                ${DIRECTIONS_SVG}
                <span>Get Directions</span>
                ${EXT_LINK_SVG}
              </a>
            </div>
          </div>

          <div class="nm-contact-form-card">
            <div class="nm-contact-card-head">
              <h2 class="nm-contact-card-title">Send Us a Message</h2>
              <p class="nm-contact-card-sub">Complete the form below for medicine enquiries or general assistance.</p>
            </div>

            <form id="nm-contact-form" class="nm-contact-form" novalidate>
              <div class="nm-form-grid-2">
                <div class="nm-form-field">
                  <label for="nm-cf-name">Full Name <span class="nm-req" aria-hidden="true">*</span></label>
                  <input
                    id="nm-cf-name"
                    name="fullName"
                    type="text"
                    autocomplete="name"
                    placeholder="Enter your full name"
                    required
                    aria-describedby="nm-cf-name-err"
                  />
                  <span class="nm-field-error" id="nm-cf-name-err" role="alert"></span>
                </div>

                <div class="nm-form-field">
                  <label for="nm-cf-email">Email Address <span class="nm-req" aria-hidden="true">*</span></label>
                  <input
                    id="nm-cf-email"
                    name="email"
                    type="email"
                    autocomplete="email"
                    placeholder="you@example.com"
                    required
                    aria-describedby="nm-cf-email-err"
                  />
                  <span class="nm-field-error" id="nm-cf-email-err" role="alert"></span>
                </div>
              </div>

              <div class="nm-form-grid-2">
                <div class="nm-form-field">
                  <label for="nm-cf-phone">Phone Number <span class="nm-req" aria-hidden="true">*</span></label>
                  <input
                    id="nm-cf-phone"
                    name="phone"
                    type="tel"
                    autocomplete="tel"
                    placeholder="e.g. 07309123098"
                    required
                    aria-describedby="nm-cf-phone-err"
                  />
                  <span class="nm-field-error" id="nm-cf-phone-err" role="alert"></span>
                </div>

                <div class="nm-form-field">
                  <label for="nm-cf-subject">Subject <span class="nm-req" aria-hidden="true">*</span></label>
                  <input
                    id="nm-cf-subject"
                    name="subject"
                    type="text"
                    placeholder="Medicine enquiry / Store info"
                    required
                    aria-describedby="nm-cf-subject-err"
                  />
                  <span class="nm-field-error" id="nm-cf-subject-err" role="alert"></span>
                </div>
              </div>

              <div class="nm-form-field">
                <label for="nm-cf-message">Message <span class="nm-req" aria-hidden="true">*</span></label>
                <textarea
                  id="nm-cf-message"
                  name="message"
                  rows="5"
                  placeholder="Write your message or enquiry here..."
                  required
                  aria-describedby="nm-cf-message-err"
                ></textarea>
                <span class="nm-field-error" id="nm-cf-message-err" role="alert"></span>
              </div>

              <div class="nm-contact-form-actions">
                <button type="submit" class="nm-btn-primary nm-contact-submit-btn">Send Message</button>
              </div>

              <div id="nm-cf-status" class="nm-notice nm-contact-status" role="status" aria-live="polite"></div>
            </form>
          </div>
        </div>
      </section>
    `;

    const form = document.getElementById('nm-contact-form');
    if (!form) return;

    const fields = {
      name: {
        el: document.getElementById('nm-cf-name'),
        err: document.getElementById('nm-cf-name-err'),
        validate: (v) => {
          const s = v.trim();
          if (!s) return 'Please enter your full name.';
          if (s.length < 2) return 'Full name must be at least 2 characters.';
          return '';
        },
      },
      email: {
        el: document.getElementById('nm-cf-email'),
        err: document.getElementById('nm-cf-email-err'),
        validate: (v) => {
          const s = v.trim();
          if (!s) return 'Please enter your email address.';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return 'Please enter a valid email address.';
          return '';
        },
      },
      phone: {
        el: document.getElementById('nm-cf-phone'),
        err: document.getElementById('nm-cf-phone-err'),
        validate: (v) => {
          const s = v.trim();
          if (!s) return 'Please enter your phone number.';
          if (!/^[+\d][\d\s\-()]*$/.test(s)) return 'Please enter a valid phone number.';
          const digits = s.replace(/\D/g, '');
          if (digits.length < 10 || digits.length > 15) return 'Phone number must contain 10 to 15 digits.';
          return '';
        },
      },
      subject: {
        el: document.getElementById('nm-cf-subject'),
        err: document.getElementById('nm-cf-subject-err'),
        validate: (v) => {
          const s = v.trim();
          if (!s) return 'Please enter a subject.';
          if (s.length < 3) return 'Subject must be at least 3 characters.';
          return '';
        },
      },
      message: {
        el: document.getElementById('nm-cf-message'),
        err: document.getElementById('nm-cf-message-err'),
        validate: (v) => {
          const s = v.trim();
          if (!s) return 'Please enter your message.';
          if (s.length < 10) return 'Message must be at least 10 characters.';
          return '';
        },
      },
    };

    const setFieldError = (f, msg) => {
      if (!f.el || !f.err) return;
      f.err.textContent = msg;
      if (msg) {
        f.el.setAttribute('aria-invalid', 'true');
        f.el.classList.add('nm-input-invalid');
      } else {
        f.el.removeAttribute('aria-invalid');
        f.el.classList.remove('nm-input-invalid');
      }
    };

    Object.values(fields).forEach((f) => {
      f.el?.addEventListener('input', () => {
        if (f.el.getAttribute('aria-invalid') === 'true') {
          setFieldError(f, f.validate(f.el.value));
        }
      });
      f.el?.addEventListener('blur', () => {
        if (f.el.value.trim()) {
          setFieldError(f, f.validate(f.el.value));
        }
      });
    });

    const statusEl = document.getElementById('nm-cf-status');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      let hasError = false;

      Object.values(fields).forEach((f) => {
        const msg = f.validate(f.el?.value || '');
        setFieldError(f, msg);
        if (msg) {
          hasError = true;
          if (!firstInvalid) firstInvalid = f.el;
        }
      });

      if (hasError) {
        firstInvalid?.focus();
        if (statusEl) {
          statusEl.className = 'nm-notice nm-contact-status nm-contact-status-warn';
          statusEl.textContent = 'Please correct the highlighted fields above before submitting.';
        }
        return;
      }

      const payload = {
        fullName: fields.name.el?.value || '',
        email: fields.email.el?.value || '',
        phone: fields.phone.el?.value || '',
        subject: fields.subject.el?.value || '',
        message: fields.message.el?.value || '',
      };
      const waUrl = buildWhatsAppContactUrl(payload);

      if (statusEl) {
        statusEl.className = 'nm-notice nm-contact-status nm-contact-status-info';
        statusEl.innerHTML =
          `Your WhatsApp enquiry message is ready. <strong>It has not been sent yet</strong> — please review the details and press <strong>Send</strong> inside WhatsApp. If WhatsApp did not open automatically, click <a href="${esc(waUrl)}" target="_blank" rel="noopener noreferrer">Open WhatsApp (+91 7309123098)</a> to retry.`;
      }

      try {
        const tempLink = document.createElement('a');
        tempLink.href = waUrl;
        tempLink.target = '_blank';
        tempLink.rel = 'noopener noreferrer';
        tempLink.style.display = 'none';
        document.body.appendChild(tempLink);
        tempLink.click();
        tempLink.remove();
        showToast('Opening WhatsApp with your message...');
      } catch {
        showToast('Please use the Open WhatsApp link below to retry.');
      }
    });
  }

  /* ===== PAGE: LICENSE DETAILS & REGISTERED PHARMACISTS ===== */
  function renderLicenseDetails() {
    const root = document.getElementById('nm-page');
    if (!root) return;

    const dlPremises =
      'Khata No 00134 Araji No 1875 Ground Floor Amara Khaira Chak Near Hi Way Hospital Post Kandwa Ps Rohaniya Dist Varanasi, Sadar, District-Varanasi, State-Uttar Pradesh, India -221106';
    const issuingAuthority =
      'Government of Uttar Pradesh — Varanasi Division, Food Safety And Drug Administration, Office Of Commissioner, Varanasi, Uttar Pradesh-221002, India';

    const detailRows = (rows) =>
      rows
        .map(
          ([label, value]) => `
          <div class="nm-license-row">
            <dt>${esc(label)}</dt>
            <dd>${esc(value)}</dd>
          </div>`
        )
        .join('');

    root.innerHTML = `
      <section class="nm-section nm-license-page">
        <div class="nm-license-page-head">
          <p class="nm-license-breadcrumb">
            <a href="/">Home</a> <span>/</span> License Details
          </p>
          <h1 class="nm-license-page-title">License Details</h1>
          <p class="nm-license-page-intro">
            Official pharmacy drug licences, GST registration certificate, and registered pharmacist details for <strong>Narayana Medical and General Store</strong>, reproduced directly from the issued government records.
          </p>
          <nav class="nm-license-jump-nav" aria-label="On this page">
            <a href="#license-details" class="nm-license-jump-btn" data-license-anchor="#license-details">
              Pharmacy License Details
            </a>
            <a href="#registered-pharmacists" class="nm-license-jump-btn nm-license-jump-btn-outline" data-license-anchor="#registered-pharmacists">
              Registered Pharmacists
            </a>
          </nav>
        </div>

        <section id="license-details" class="nm-license-section" aria-labelledby="nm-license-details-heading">
          <div class="nm-license-section-head">
            <h2 id="nm-license-details-heading" class="nm-license-section-title">Pharmacy License Details</h2>
            <p class="nm-license-section-sub">
              Valid retail drug licences issued by the Food Safety and Drug Administration, Government of Uttar Pradesh, along with Goods and Services Tax (GST) registration.
            </p>
          </div>

          <div class="nm-license-cards-stack">
            <article class="nm-license-card">
              <div class="nm-license-card-head">
                <div>
                  <span class="nm-license-tag">Form 20 &bull; [See rule 61(1)]</span>
                  <h3 class="nm-license-card-title">Retail Drug Licence — Form 20</h3>
                  <p class="nm-license-card-scope">
                    Licence to sell, stock or exhibit or offer for sale, or distribute drugs by retail other than those specified in Schedules C, C(1) and X
                  </p>
                </div>
                <a href="${FORM20_PDF}" target="_blank" rel="noopener noreferrer" class="nm-license-pdf-btn">
                  ${FILE_TEXT_SVG}
                  <span>View Certificate PDF</span>
                </a>
              </div>
              <dl class="nm-license-dl">
                ${detailRows([
                  ['Firm Name', 'NARAYANA MEDICAL AND GENERAL STORE'],
                  ['Licence No.', 'RLF20UP2024000813'],
                  ['File No.', 'UP/RL/F19/2024/01448'],
                  ['Site ID', 'UP0003505'],
                  ['Old Licence No.', 'NA'],
                  ['Issue Date', '12-DEC-2024'],
                  ['Validity Date', '11-Dec-2029'],
                  ['Constitution', 'Proprietary (Anuj Kumar Maurya)'],
                  ['Categories of Drugs', 'Other than those specified in Schedules C, C(1) and X — All Drugs'],
                  ['Qualified Person in Charge', 'Mr. Anuj Kumar Maurya (Member ID: 20241115420, Registered Pharmacist, D.Pharma)'],
                  ['Premises Address', dlPremises],
                  ['Issuing Authority', issuingAuthority],
                  ['Licensing Authority', 'Prabodh Chandra (Digitally signed by PRABODH CHANDRA RASTOGI on 2024.12.12 16:39:53 +05\'30\')'],
                ])}
              </dl>
            </article>

            <article class="nm-license-card">
              <div class="nm-license-card-head">
                <div>
                  <span class="nm-license-tag">Form 21 &bull; [See rule 61(2)]</span>
                  <h3 class="nm-license-card-title">Retail Drug Licence — Form 21</h3>
                  <p class="nm-license-card-scope">
                    Licence to sell, stock or exhibit or offer for sale, or distribute by retail drugs specified in Schedules C and C (1) excluding those specified in Schedule X
                  </p>
                </div>
                <a href="${FORM21_PDF}" target="_blank" rel="noopener noreferrer" class="nm-license-pdf-btn">
                  ${FILE_TEXT_SVG}
                  <span>View Certificate PDF</span>
                </a>
              </div>
              <dl class="nm-license-dl">
                ${detailRows([
                  ['Firm Name', 'NARAYANA MEDICAL AND GENERAL STORE'],
                  ['Licence No.', 'RLF21UP2024000809'],
                  ['File No.', 'UP/RL/F19/2024/01448'],
                  ['Site ID', 'UP0003505'],
                  ['Old Licence No.', 'NA'],
                  ['Issue Date', '12-DEC-2024'],
                  ['Validity Date', '11-Dec-2029'],
                  ['Constitution', 'Proprietary (Anuj Kumar Maurya)'],
                  ['Categories of Drugs', 'Schedule C — All Drugs; Schedule C(1) — All Drugs'],
                  ['Registered Pharmacist in Charge', 'Mr. Anuj Kumar Maurya (Member ID: 20241115420, Registered Pharmacist, D.Pharma)'],
                  ['Premises Address', dlPremises],
                  ['Issuing Authority', issuingAuthority],
                  ['Licensing Authority', 'Prabodh Chandra (Digitally signed by PRABODH CHANDRA RASTOGI on 2024.12.12 16:40:14 +05\'30\')'],
                ])}
              </dl>
            </article>

            <article class="nm-license-card">
              <div class="nm-license-card-head">
                <div>
                  <span class="nm-license-tag">Form GST REG-06 &bull; [See Rule 10(1)]</span>
                  <h3 class="nm-license-card-title">GST Registration Certificate</h3>
                  <p class="nm-license-card-scope">
                    Government of India — Goods and Services Tax Registration Certificate
                  </p>
                </div>
                <a href="${GST_PDF}" target="_blank" rel="noopener noreferrer" class="nm-license-pdf-btn">
                  ${FILE_TEXT_SVG}
                  <span>View Certificate PDF</span>
                </a>
              </div>
              <dl class="nm-license-dl">
                ${detailRows([
                  ['GSTIN / Registration Number', '09GGDPM9481C1Z1'],
                  ['Legal Name', 'Anuj Kumar Maurya'],
                  ['Trade Name', 'NARAYANA MEDICAL AND GENERAL STORE'],
                  ['Constitution of Business', 'Proprietorship'],
                  ['Type of Registration', 'Regular'],
                  ['Date of Issue of Certificate', '13/03/2026'],
                  ['Period of Validity', 'From 13/03/2026 to Not Applicable'],
                  ['Principal Place of Business', 'Arazi No. 1875, Amra Khaira Chak, Chunar Road, Varanasi, District: Varanasi, Uttar Pradesh, PIN Code: 221108'],
                  ['Additional Places of Business', '0'],
                ])}
              </dl>
            </article>
          </div>

          <p class="nm-license-footnote">
            Note: Drug Licences (Form 20 &amp; Form 21) and the GST Registration Certificate are displayed exactly as printed on the respective official certificates (including PIN Code 221106 on Drug Licences and 221108 on the GST Registration Certificate).
          </p>
        </section>

        <section id="registered-pharmacists" class="nm-license-section" aria-labelledby="nm-pharmacists-heading">
          <div class="nm-license-section-head">
            <h2 id="nm-pharmacists-heading" class="nm-license-section-title">Registered Pharmacists</h2>
            <p class="nm-license-section-sub">
              Official details of the appointed registered pharmacist in charge as listed on Form 20 and Form 21.
            </p>
          </div>

          <article class="nm-pharmacist-card">
            <div class="nm-pharmacist-photo-wrap">
              <img
                src="${PHARMACIST_PHOTO}"
                alt="Anuj Kumar Maurya — Registered Pharmacist, Narayana Medical"
                class="nm-pharmacist-photo"
              />
            </div>
            <div class="nm-pharmacist-body">
              <span class="nm-license-tag">Registered Pharmacist in Charge</span>
              <h3 class="nm-pharmacist-name">Anuj Kumar Maurya</h3>
              <p class="nm-pharmacist-role">
                Registered Pharmacist &bull; Proprietor / Technical Member / Authorised Person
              </p>

              <dl class="nm-pharmacist-dl">
                <div class="nm-pharmacist-row">
                  <dt>Printed Name (Form 20 &amp; 21)</dt>
                  <dd>Mr. Anuj Kumar Maurya</dd>
                </div>
                <div class="nm-pharmacist-row">
                  <dt>Member ID</dt>
                  <dd>20241115420</dd>
                </div>
                <div class="nm-pharmacist-row">
                  <dt>Assign Role / Designation</dt>
                  <dd>Registered Pharmacist</dd>
                </div>
                <div class="nm-pharmacist-row">
                  <dt>Qualification</dt>
                  <dd>D.Pharma</dd>
                </div>
                <div class="nm-pharmacist-row">
                  <dt>Pharmacy Name</dt>
                  <dd>NARAYANA MEDICAL AND GENERAL STORE</dd>
                </div>
                <div class="nm-pharmacist-row">
                  <dt>Resident of State</dt>
                  <dd>Uttar Pradesh</dd>
                </div>
              </dl>

              <div class="nm-pharmacist-actions">
                <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer" class="nm-ig-btn">
                  ${INSTAGRAM_SVG}
                  <span>Instagram</span>
                </a>
              </div>
            </div>
          </article>
        </section>
      </section>
    `;
  }

  /* ===== CLIENT-SIDE ROUTER (SMOOTH NAVIGATION WITHOUT FULL RELOADS) ===== */
  const PAGE_META = {
    home: {
      title: 'Narayana Medical | Medical Store & Pharmacy in Varanasi',
      description:
        'Visit Narayana Medical, a medical store and pharmacy in Varanasi, Uttar Pradesh. Explore medicines and healthcare products, check availability and contact our pharmacy for assistance.',
    },
    'order-medicine': {
      title: 'Order Medicine Online in Varanasi | Narayana Medical',
      description:
        "Browse Narayana Medical's medicine store in Varanasi by health category, check medicine availability, upload a prescription or enquire on WhatsApp.",
    },
    contact: {
      title: 'Contact Narayana Medical | Pharmacy on Chunar Road, Varanasi',
      description:
        'Contact Narayana Medical in Awaleshpur, near Akhari and Highway Hospital on Chunar Road, Varanasi (221106). Call or WhatsApp +91 7309123098 for enquiries.',
    },
    'license-details': {
      title: 'License Details & Pharmacist | Narayana Medical Varanasi',
      description:
        'View official Form 20 & Form 21 retail drug licences, GST registration and registered pharmacist details for Narayana Medical, Varanasi.',
    },
    about: {
      title: 'About Narayana Medical | Chemist in Awaleshpur, Varanasi',
      description:
        'Learn about Narayana Medical, a licensed chemist shop and medical store on Chunar Road in Awaleshpur, Akhari, Varanasi providing genuine medicines.',
    },
    search: {
      title: 'Search Medicines & Healthcare Products | Narayana Medical',
      description:
        "Search Narayana Medical's pharmacy catalogue in Varanasi by medicine name, brand or health category.",
    },
    cart: {
      title: 'Your Medicine Order Cart | Narayana Medical Varanasi',
      description:
        'Review your selected medicines and healthcare products and send your order enquiry to Narayana Medical in Varanasi via WhatsApp.',
    },
  };

  function resolvePageTypeFromPath(pathname) {
    const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
    if (clean === '/' || clean === '/index.html') return 'home';
    if (clean === '/order-medicine' || clean === '/order-medicine.html') return 'order-medicine';
    if (clean.startsWith('/order-medicine/')) return 'product';
    if (clean === '/search' || clean === '/search.html') return 'search';
    if (clean === '/cart' || clean === '/cart.html') return 'cart';
    if (clean === '/about-us' || clean === '/about-us.html') return 'about';
    if (clean === '/contact-us' || clean === '/contact-us.html') return 'contact';
    if (clean === '/license-details' || clean === '/license-details.html') return 'license-details';
    return null;
  }

  function updateActiveNavLinks() {
    const active = currentPageKey();
    const mapHrefToKey = (href) => {
      if (!href) return '';
      if (href === '/') return 'home';
      if (href.startsWith('/order-medicine')) return 'medicines';
      if (href.startsWith('/search')) return 'search';
      if (href.startsWith('/cart')) return 'cart';
      if (href.startsWith('/license-details')) return 'license-details';
      if (href.startsWith('/contact-us')) return 'contact';
      return '';
    };
    document.querySelectorAll('.nm-nav-links a, .nm-mobile-nav a').forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (/^https?:\/\//i.test(href)) return;
      link.classList.toggle('active', mapHrefToKey(href) === active);
    });
  }

  function syncHeadMetaForPage(pageType) {
    const meta = PAGE_META[pageType];
    if (meta) {
      document.title = meta.title;
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) descEl.setAttribute('content', meta.description);
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', meta.title);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', meta.description);
    }
    const cleanPath = location.pathname === '/index.html' ? '/' : location.pathname.replace(/\/+$/, '') || '/';
    const canonicalUrl = `${location.origin}${cleanPath}`;
    const canonEl = document.querySelector('link[rel="canonical"]');
    if (canonEl) canonEl.setAttribute('href', canonicalUrl);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);
  }

  function renderPageByType(pageType) {
    clearHeroPlaceholderTimers();
    clearPosterCarouselTimers();

    document.body.setAttribute('data-page', pageType);
    updateActiveNavLinks();

    if (pageType === 'home') renderHome();
    else if (pageType === 'order-medicine') renderOrderMedicine();
    else if (pageType === 'product') renderProductDetail();
    else if (pageType === 'search') renderSearch();
    else if (pageType === 'cart') renderCart();
    else if (pageType === 'about') renderAbout();
    else if (pageType === 'contact') renderContact();
    else if (pageType === 'license-details') renderLicenseDetails();

    syncHeadMetaForPage(pageType);
  }

  function handleHashAfterRender(hash, behavior = 'smooth') {
    if (!hash || hash.length < 2) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const target = document.getElementById(hash.slice(1));
    if (!target) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    requestAnimationFrame(() => {
      scrollToSectionHash(hash, behavior);
      if (hash === '#order-via-prescription') {
        target.classList.remove('is-highlighted');
        void target.offsetWidth;
        target.classList.add('is-highlighted');
      }
    });
  }

  function navigateTo(rawHref, options = {}) {
    const pushState = options.pushState !== false;
    let url;
    try {
      url = new URL(rawHref, location.origin);
    } catch (_err) {
      return;
    }
    if (url.origin !== location.origin) {
      location.href = url.href;
      return;
    }
    const pageType = resolvePageTypeFromPath(url.pathname);
    if (!pageType) {
      location.href = url.href;
      return;
    }

    // Close open overlays / menus before switching content
    document.getElementById('nm-mobile-drawer')?.classList.remove('open');
    document.getElementById('nm-lang-menu')?.classList.remove('open');
    document.getElementById('nm-lang-toggle')?.setAttribute('aria-expanded', 'false');
    document.querySelectorAll('[data-search-dropdown].open').forEach((dd) => dd.classList.remove('open'));

    const nextFull = `${url.pathname}${url.search}${url.hash}`;
    const currFull = `${location.pathname}${location.search}${location.hash}`;
    if (nextFull === currFull && pushState) {
      handleHashAfterRender(url.hash, 'smooth');
      return;
    }

    if (pushState) {
      history.pushState({ nmSpa: true }, '', nextFull);
    }

    renderPageByType(pageType);
    handleHashAfterRender(url.hash, url.hash ? 'smooth' : 'instant');
  }

  function wireSpaRouter() {
    if (spaRouterWired) return;
    spaRouterWired = true;

    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = e.target.closest('a[href]');
      if (!anchor) return;
      if (
        anchor.hasAttribute('download') ||
        anchor.hasAttribute('data-no-spa') ||
        anchor.hasAttribute('data-license-anchor') ||
        anchor.hasAttribute('data-rx-anchor') ||
        anchor.hasAttribute('data-home-scroll')
      ) {
        return;
      }
      const target = anchor.getAttribute('target');
      if (target && target !== '_self') return;
      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(rawHref)) return;

      let url;
      try {
        url = new URL(rawHref, location.origin);
      } catch (_err) {
        return;
      }
      if (url.origin !== location.origin) return;
      if (url.pathname.startsWith('/api/') || /\.(pdf|png|jpe?g|webp|svg|ico)$/i.test(url.pathname)) return;
      if (!resolvePageTypeFromPath(url.pathname)) return;

      e.preventDefault();
      navigateTo(url.pathname + url.search + url.hash);
    });

    window.addEventListener('popstate', () => {
      const nextType = resolvePageTypeFromPath(location.pathname);
      if (!nextType) {
        location.reload();
        return;
      }
      document.getElementById('nm-mobile-drawer')?.classList.remove('open');
      document.querySelectorAll('[data-search-dropdown].open').forEach((dd) => dd.classList.remove('open'));
      renderPageByType(nextType);
      handleHashAfterRender(location.hash, 'instant');
    });
  }

  /* ===== BOOTSTRAP ===== */
  async function init() {
    wireImageFallbacks();
    renderHeader();
    renderFloatingWhatsApp();
    wireLicenseAnchorLinks();
    wireSpaRouter();

    const boot = window.__NM_DATA__;
    if (boot && boot.catalog && Array.isArray(boot.catalog.products)) {
      CATALOG = boot.catalog;
      if (boot.reviews && typeof boot.reviews === 'object') {
        GOOGLE_REVIEWS = boot.reviews;
      }
    } else {
      try {
        const [catRes, revRes] = await Promise.all([
          fetch('/data/catalog.json'),
          fetch('/data/google-reviews.json').catch(() => null),
        ]);
        CATALOG = await catRes.json();
        if (revRes && revRes.ok) {
          GOOGLE_REVIEWS = await revRes.json();
        }
      } catch (err) {
        console.error('Failed to load catalog:', err);
        const pageType = document.body.getAttribute('data-page');
        renderFooter();
        if (pageType === 'license-details') {
          renderLicenseDetails();
          if (location.hash) requestAnimationFrame(() => scrollToSectionHash(location.hash, 'instant'));
          return;
        }
        const root = document.getElementById('nm-page');
        if (root) root.innerHTML = `<section class="nm-section"><div class="nm-empty-state"><p>Could not load local catalogue data.</p></div></section>`;
        return;
      }
    }

    renderFooter();
    wireSearchBars();
    wireProductClicks(document.getElementById('nm-page'));

    const pageType = document.body.getAttribute('data-page') || resolvePageTypeFromPath(location.pathname) || 'home';
    renderPageByType(pageType);

    if (location.hash && document.getElementById(location.hash.slice(1))) {
      handleHashAfterRender(location.hash, 'instant');
    }

    if (!cartChangeWired) {
      cartChangeWired = true;
      window.addEventListener('nm:cart-change', () => {
        if (document.body.getAttribute('data-page') === 'cart') renderCart();
        else syncProductControls();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
