(function () {
  'use strict';

  const LOGO_SRC = '/assets/aistudio/Glossy_Medical_Narayana_Crest_f502287a.png';
  const WHATSAPP_NUMBER = '917309123098';
  const STORE_PHONE_HREF = 'tel:+917309123098';
  const STORE_EMAIL_HREF = 'mailto:narayanamedicinecentre@gmail.com';
  const STORE_MAPS_URL = 'https://maps.app.goo.gl/F23RSX56FDsjypP7A';
  const SESSION_HISTORY_KEY = 'nm_chatbot_history_v1';
  const SESSION_BUBBLE_KEY = 'nm_chat_bubble_dismissed_v1';
  const SESSION_MINIMIZED_KEY = 'nm_chatbot_minimized_v1';

  const WELCOME_MESSAGE = 'Welcome to Narayana Medical! How may I assist you?';

  const ROTATING_MESSAGES = [
    'Looking for a medicine? Let me help you find it.',
    'Want to check whether a medicine is available?',
    'Need help finding medicines by health category?',
    'Need our store address or directions?',
    'Would you like to place a medicine order?',
    'Have a prescription? I can guide you through ordering.',
    'Looking for healthcare and wellness products?',
    'Need our phone number or WhatsApp contact?',
    "Not sure where to start? Tell me what you're looking for.",
  ];

  const QUICK_ACTIONS = [
    {
      label: 'Find a Medicine',
      prompt: 'I want to find a medicine from your catalogue.',
    },
    {
      label: 'Browse Products',
      prompt: 'Show me the product categories available at Narayana Medical.',
    },
    {
      label: 'Store Location',
      prompt: 'Where is Narayana Medical located and how can I get directions?',
    },
    {
      label: 'Contact Details',
      prompt: 'Please share Narayana Medical store contact details.',
    },
    {
      label: 'How to Order',
      prompt: 'How can I place a medicine order or enquire on WhatsApp?',
    },
    {
      label: 'Pharmacy Information',
      prompt: 'Share Narayana Medical pharmacy licence and registered pharmacist details.',
    },
  ];

  const SEND_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
  const MINIMIZE_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg>';
  const CLOSE_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  const PHONE_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
  const WA_ICON =
    '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.02 3C9.38 3 4 8.38 4 15.02c0 2.12.56 4.18 1.62 6L4 29l8.2-1.56a11.96 11.96 0 0 0 3.82.62C22.64 28.06 28 22.68 28 16.04 28 9.4 22.64 3 16.02 3zm0 22.74c-1.15 0-2.28-.2-3.36-.58l-.24-.08-4.86.93.96-4.74-.1-.25a9.9 9.9 0 0 1-1.15-4.63c0-5.46 4.44-9.9 9.9-9.9 5.46 0 9.9 4.44 9.9 9.9 0 5.46-4.44 9.35-11.05 9.35zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.11.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z"/></svg>';
  const MAIL_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/></svg>';
  const MAP_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';

  function safeUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '#';
    if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
    try {
      const parsed = new URL(raw);
      if (['https:', 'http:', 'tel:', 'mailto:'].includes(parsed.protocol)) {
        return raw;
      }
    } catch (_err) {
      return '#';
    }
    return '#';
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRichText(text) {
    const escaped = escapeHtml(text);
    const lines = escaped.split(/\r?\n/);
    const out = [];
    let listType = null;

    function closeList() {
      if (listType) {
        out.push(`</${listType}>`);
        listType = null;
      }
    }

    for (const rawLine of lines) {
      const line = rawLine.trim();
      const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
      const numMatch = line.match(/^\d+\.\s+(.*)$/);
      if (bulletMatch) {
        if (listType !== 'ul') {
          closeList();
          out.push('<ul class="nm-chat-list">');
          listType = 'ul';
        }
        out.push(`<li>${inlineFormat(bulletMatch[1])}</li>`);
      } else if (numMatch) {
        if (listType !== 'ol') {
          closeList();
          out.push('<ol class="nm-chat-ol">');
          listType = 'ol';
        }
        out.push(`<li>${inlineFormat(numMatch[1])}</li>`);
      } else {
        closeList();
        if (line.length > 0) {
          out.push(`<p>${inlineFormat(line)}</p>`);
        }
      }
    }
    closeList();
    return out.join('') || `<p>${escaped}</p>`;
  }

  function inlineFormat(escapedLine) {
    return escapedLine
      .replace(/`([^`]+)`/g, '<code class="nm-chat-inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(https?:\/\/[^\s<]+)/g, (match) => {
        const clean = match.replace(/[.,;)]$/, '');
        const trail = match.slice(clean.length);
        const safe = safeUrl(clean.replace(/&amp;/g, '&'));
        if (safe === '#') return match;
        return `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer" class="nm-chat-inline-link">${clean}</a>${trail}`;
      });
  }

  function loadHistory() {
    try {
      const raw = sessionStorage.getItem(SESSION_HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(-24) : [];
    } catch (_err) {
      return [];
    }
  }

  function saveHistory(items) {
    try {
      sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(items.slice(-24)));
    } catch (_err) {
      // Ignore storage quota errors
    }
  }

  function isBubbleDismissed() {
    try {
      return sessionStorage.getItem(SESSION_BUBBLE_KEY) === '1';
    } catch (_err) {
      return false;
    }
  }

  function markBubbleDismissed() {
    try {
      sessionStorage.setItem(SESSION_BUBBLE_KEY, '1');
    } catch (_err) {
      // Ignore
    }
  }

  function initChatbot() {
    if (document.getElementById('nm-chatbot-root')) return;

    const state = {
      isOpen: false,
      isLoading: false,
      bubbleIndex: -1,
      bubbleDismissed: isBubbleDismissed(),
      history: loadHistory(),
      rotateTimer: null,
      fadeTimer: null,
    };

    const root = document.createElement('div');
    root.id = 'nm-chatbot-root';
    root.className = 'nm-chatbot-root';
    root.innerHTML = `
      <div class="nm-chat-float" id="nm-chat-float">
        <div class="nm-chat-bubble-wrap${state.bubbleDismissed ? ' is-hidden' : ''}" id="nm-chat-bubble-wrap">
          <button
            type="button"
            class="nm-chat-bubble"
            id="nm-chat-bubble"
            aria-label="Open Narayana Medical AI Customer Support"
          >
            <span class="nm-chat-bubble-text" id="nm-chat-bubble-text">${escapeHtml(WELCOME_MESSAGE)}</span>
          </button>
          <button
            type="button"
            class="nm-chat-bubble-close"
            id="nm-chat-bubble-close"
            aria-label="Dismiss welcome message"
          >&times;</button>
        </div>
        <button
          type="button"
          class="nm-chat-fab"
          id="nm-chat-fab"
          aria-label="Open Narayana Medical AI Customer Support"
          aria-expanded="false"
          aria-controls="nm-chat-window"
          title="Narayana Medical AI Customer Support"
        >
          <span class="nm-chat-fab-logo-wrap">
            <img src="${LOGO_SRC}" alt="Narayana Medical" class="nm-chat-fab-logo" />
          </span>
          <span class="nm-chat-fab-dot" aria-hidden="true"></span>
          <span class="nm-chat-fab-tag" aria-hidden="true">AI</span>
        </button>
      </div>

      <section
        class="nm-chat-window"
        id="nm-chat-window"
        role="dialog"
        aria-modal="false"
        aria-label="Narayana Medical AI Customer Support"
        hidden
      >
        <header class="nm-chat-header">
          <div class="nm-chat-header-brand">
            <div class="nm-chat-header-logo">
              <img src="${LOGO_SRC}" alt="Narayana Medical Logo" />
            </div>
            <div class="nm-chat-header-text">
              <h2 class="nm-chat-header-title">Narayana Medical</h2>
              <p class="nm-chat-header-status">
                <span class="nm-chat-status-dot" aria-hidden="true"></span>
                <span>AI Customer Support</span>
              </p>
            </div>
          </div>
          <div class="nm-chat-header-actions">
            <button type="button" class="nm-chat-hdr-btn" id="nm-chat-min" aria-label="Minimise chat" title="Minimise">
              ${MINIMIZE_SVG}
            </button>
            <button type="button" class="nm-chat-hdr-btn" id="nm-chat-close" aria-label="Close chat" title="Close">
              ${CLOSE_SVG}
            </button>
          </div>
        </header>

        <div class="nm-chat-messages" id="nm-chat-messages" aria-live="polite"></div>

        <form class="nm-chat-input-bar" id="nm-chat-form" autocomplete="off">
          <input
            type="text"
            class="nm-chat-input"
            id="nm-chat-input"
            placeholder="Ask about medicines, products, store..."
            aria-label="Type your message"
            maxlength="1500"
          />
          <button type="submit" class="nm-chat-send-btn" id="nm-chat-send" aria-label="Send message">
            ${SEND_SVG}
          </button>
        </form>
        <p class="nm-chat-disclaimer">
          AI assistant for catalogue &amp; store info — not medical advice. Confirm price &amp; availability with the pharmacy.
        </p>
      </section>
    `;

    document.body.appendChild(root);

    const chatWindow = document.getElementById('nm-chat-window');
    const chatFab = document.getElementById('nm-chat-fab');
    const bubbleWrap = document.getElementById('nm-chat-bubble-wrap');
    const bubbleText = document.getElementById('nm-chat-bubble-text');
    const bubbleBtn = document.getElementById('nm-chat-bubble');
    const bubbleClose = document.getElementById('nm-chat-bubble-close');
    const minBtn = document.getElementById('nm-chat-min');
    const closeBtn = document.getElementById('nm-chat-close');
    const messagesEl = document.getElementById('nm-chat-messages');
    const formEl = document.getElementById('nm-chat-form');
    const inputEl = document.getElementById('nm-chat-input');
    const sendBtn = document.getElementById('nm-chat-send');

    function syncBodyOpenClass() {
      document.body.classList.toggle('nm-chatbot-open', state.isOpen);
    }

    function updateBubbleVisibility() {
      const shouldHide = state.bubbleDismissed || state.isOpen;
      bubbleWrap.classList.toggle('is-hidden', shouldHide);
    }

    function startRotation() {
      stopRotation();
      if (state.bubbleDismissed || state.isOpen || ROTATING_MESSAGES.length === 0) return;
      state.rotateTimer = window.setInterval(() => {
        if (state.bubbleDismissed || state.isOpen) return;
        bubbleText.classList.add('is-fading');
        state.fadeTimer = window.setTimeout(() => {
          state.fadeTimer = null;
          if (state.bubbleDismissed || state.isOpen) return;
          const nextIndex = (state.bubbleIndex + 1) % ROTATING_MESSAGES.length;
          state.bubbleIndex =
            nextIndex === state.bubbleIndex && ROTATING_MESSAGES.length > 1
              ? (nextIndex + 1) % ROTATING_MESSAGES.length
              : nextIndex;
          bubbleText.textContent = ROTATING_MESSAGES[state.bubbleIndex];
          bubbleText.classList.remove('is-fading');
        }, 320);
      }, 5000);
    }

    function stopRotation() {
      if (state.rotateTimer) {
        window.clearInterval(state.rotateTimer);
        state.rotateTimer = null;
      }
      if (state.fadeTimer) {
        window.clearTimeout(state.fadeTimer);
        state.fadeTimer = null;
      }
      bubbleText.classList.remove('is-fading');
    }

    function scrollToBottom() {
      window.requestAnimationFrame(() => {
        messagesEl.scrollTop = messagesEl.scrollHeight;
      });
    }

    function renderWelcomeBlock() {
      const wrap = document.createElement('div');
      wrap.className = 'nm-chat-welcome';
      wrap.innerHTML = `
        <h3 class="nm-chat-welcome-title">Namaste! Welcome to Narayana Medical.</h3>
        <p class="nm-chat-welcome-copy">
          I'm your Narayana Medical AI assistant. I can help you find medicines and healthcare products, check available product information, share store details and guide you with your enquiries.
        </p>
        <p class="nm-chat-welcome-prompt">How can I help you today?</p>
        <div class="nm-chat-quick-grid">
          ${QUICK_ACTIONS.map(
            (q, idx) =>
              `<button type="button" class="nm-chat-quick-btn" data-quick-idx="${idx}">${escapeHtml(q.label)}</button>`
          ).join('')}
        </div>
      `;
      wrap.querySelectorAll('[data-quick-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-quick-idx'));
          const action = QUICK_ACTIONS[idx];
          if (action) sendUserMessage(action.prompt);
        });
      });
      return wrap;
    }

    function buildProductCardEl(p) {
      const card = document.createElement('div');
      card.className = 'nm-chat-product-card';

      const imgHtml = p.image
        ? `<div class="nm-chat-product-thumb"><img src="${escapeHtml(safeUrl(p.image))}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.parentElement.remove();" /></div>`
        : '';

      card.innerHTML = `
        ${imgHtml}
        <div class="nm-chat-product-body">
          <div class="nm-chat-product-name">${escapeHtml(p.name)}</div>
          ${p.category ? `<div class="nm-chat-product-cat">${escapeHtml(p.category)}</div>` : ''}
          <div class="nm-chat-product-actions">
            ${
              p.productUrl
                ? `<a href="${escapeHtml(safeUrl(p.productUrl))}" class="nm-chat-prod-link">View Product</a>`
                : ''
            }
            ${
              p.whatsappUrl
                ? `<a href="${escapeHtml(safeUrl(p.whatsappUrl))}" target="_blank" rel="noopener noreferrer" class="nm-chat-prod-wa">Enquire on WhatsApp</a>`
                : ''
            }
          </div>
        </div>
      `;
      return card;
    }

    function buildContactCardEl(info) {
      const card = document.createElement('div');
      card.className = 'nm-chat-contact-card';
      const waGeneral = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        'Hello Narayana Medical, I would like to enquire about medicines and product availability.'
      )}`;
      const addressText =
        (info && info.address) ||
        'Amara, Chunar Road, in front of Highway Hospital, Chauraha, Awaleshpur, Akhari, Varanasi, Uttar Pradesh 221106';
      const emailText = (info && info.email) || 'narayanamedicinecentre@gmail.com';
      const phoneText = (info && info.phoneDisplay) || '+91 7309123098';
      const mapsHref = safeUrl((info && info.mapsUrl) || STORE_MAPS_URL);

      card.innerHTML = `
        <div class="nm-chat-contact-title">Narayana Medical</div>
        <div class="nm-chat-contact-line"><strong>Address:</strong> ${escapeHtml(addressText)}</div>
        <div class="nm-chat-contact-line"><strong>Phone / WhatsApp:</strong> ${escapeHtml(phoneText)}</div>
        <div class="nm-chat-contact-line"><strong>Email:</strong> ${escapeHtml(emailText)}</div>
        <div class="nm-chat-contact-actions">
          <a href="${STORE_PHONE_HREF}" class="nm-chat-contact-btn">${PHONE_ICON}<span>Call Store</span></a>
          <a href="${escapeHtml(waGeneral)}" target="_blank" rel="noopener noreferrer" class="nm-chat-contact-btn nm-chat-contact-btn-wa">${WA_ICON}<span>WhatsApp Us</span></a>
          <a href="${STORE_EMAIL_HREF}" class="nm-chat-contact-btn">${MAIL_ICON}<span>Email Us</span></a>
          <a href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer" class="nm-chat-contact-btn nm-chat-contact-btn-primary">${MAP_ICON}<span>Get Directions</span></a>
        </div>
      `;
      return card;
    }

    function appendMessageEl(msg) {
      const row = document.createElement('div');
      row.className = `nm-chat-msg-row ${msg.role === 'user' ? 'is-user' : 'is-assistant'}`;

      const bubble = document.createElement('div');
      bubble.className = `nm-chat-msg-bubble ${msg.role === 'user' ? 'is-user' : 'is-assistant'}${msg.isError ? ' is-error' : ''}`;

      if (msg.role === 'user') {
        bubble.textContent = msg.text;
      } else {
        bubble.innerHTML = formatRichText(msg.text);
      }
      row.appendChild(bubble);

      if (msg.role === 'assistant' && Array.isArray(msg.products) && msg.products.length > 0) {
        const list = document.createElement('div');
        list.className = 'nm-chat-products-list';
        msg.products.forEach((p) => list.appendChild(buildProductCardEl(p)));
        row.appendChild(list);
      }

      if (msg.role === 'assistant' && msg.contactCard) {
        row.appendChild(buildContactCardEl(msg.contactCard));
      }

      if (msg.role === 'assistant' && Array.isArray(msg.quickLinks) && msg.quickLinks.length > 0) {
        const links = document.createElement('div');
        links.className = 'nm-chat-quick-links';
        msg.quickLinks.forEach((l) => {
          const a = document.createElement('a');
          a.className = 'nm-chat-quick-link';
          a.href = safeUrl(l.href);
          a.textContent = l.label;
          links.appendChild(a);
        });
        row.appendChild(links);
      }

      messagesEl.appendChild(row);
    }

    function renderAllMessages() {
      messagesEl.innerHTML = '';
      messagesEl.appendChild(renderWelcomeBlock());
      state.history.forEach((m) => appendMessageEl(m));
      scrollToBottom();
    }

    function setTypingIndicator(visible) {
      const existing = document.getElementById('nm-chat-typing');
      if (!visible) {
        if (existing) existing.remove();
        return;
      }
      if (existing) return;
      const row = document.createElement('div');
      row.id = 'nm-chat-typing';
      row.className = 'nm-chat-msg-row is-assistant';
      row.innerHTML = `
        <div class="nm-chat-typing" aria-label="Narayana Medical is typing">
          <span></span><span></span><span></span>
        </div>
      `;
      messagesEl.appendChild(row);
      scrollToBottom();
    }

    function setLoading(loading) {
      state.isLoading = loading;
      inputEl.disabled = loading;
      sendBtn.disabled = loading;
      setTypingIndicator(loading);
    }

    async function sendUserMessage(rawText) {
      const text = String(rawText || '').trim();
      if (!text || state.isLoading) return;

      const userMsg = { role: 'user', text };
      state.history.push(userMsg);
      saveHistory(state.history);
      appendMessageEl(userMsg);
      inputEl.value = '';
      scrollToBottom();
      setLoading(true);

      const apiMessages = state.history
        .filter((m) => !m.isError && (m.role === 'user' || m.role === 'assistant'))
        .slice(-16)
        .map((m) => ({ role: m.role, text: m.text }));

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: apiMessages }),
        });
        const data = await res.json().catch(() => ({}));
        setLoading(false);

        if (!res.ok) {
          const errMsg = {
            role: 'assistant',
            isError: true,
            text:
              data.error ||
              'Our AI assistant is temporarily unavailable. Please contact Narayana Medical on WhatsApp (+91 7309123098) or call 07309123098.',
            contactCard: {
              address:
                'Amara, Chunar Road, in front of Highway Hospital, Chauraha, Awaleshpur, Akhari, Varanasi, Uttar Pradesh 221106',
              phoneDisplay: '+91 7309123098',
              email: 'narayanamedicinecentre@gmail.com',
              mapsUrl: STORE_MAPS_URL,
            },
          };
          state.history.push(errMsg);
          appendMessageEl(errMsg);
          scrollToBottom();
          return;
        }

        const assistantMsg = {
          role: 'assistant',
          text:
            data.reply ||
            "I'm sorry, I don't have verified information about that at the moment. You can contact Narayana Medical directly, and our team can assist you.",
          products: Array.isArray(data.products) ? data.products : [],
          contactCard: data.contactCard || null,
          quickLinks: Array.isArray(data.quickLinks) ? data.quickLinks : [],
        };
        state.history.push(assistantMsg);
        saveHistory(state.history);
        appendMessageEl(assistantMsg);
        scrollToBottom();
      } catch (_err) {
        setLoading(false);
        const errMsg = {
          role: 'assistant',
          isError: true,
          text: 'Unable to reach our assistant right now. Please check your connection or contact Narayana Medical directly on WhatsApp (+91 7309123098).',
          contactCard: {
            address:
              'Amara, Chunar Road, in front of Highway Hospital, Chauraha, Awaleshpur, Akhari, Varanasi, Uttar Pradesh 221106',
            phoneDisplay: '+91 7309123098',
            email: 'narayanamedicinecentre@gmail.com',
            mapsUrl: STORE_MAPS_URL,
          },
        };
        state.history.push(errMsg);
        appendMessageEl(errMsg);
        scrollToBottom();
      } finally {
        if (state.isOpen) inputEl.focus();
      }
    }

    function openChat() {
      state.isOpen = true;
      try {
        sessionStorage.removeItem(SESSION_MINIMIZED_KEY);
      } catch (_err) {
        // Ignore
      }
      chatWindow.hidden = false;
      chatWindow.classList.add('is-open');
      chatFab.setAttribute('aria-expanded', 'true');
      stopRotation();
      updateBubbleVisibility();
      syncBodyOpenClass();
      scrollToBottom();
      window.setTimeout(() => {
        if (state.isOpen && !state.isLoading) inputEl.focus();
      }, 120);
    }

    function closeChat(isMinimize) {
      state.isOpen = false;
      if (isMinimize) {
        try {
          sessionStorage.setItem(SESSION_MINIMIZED_KEY, '1');
        } catch (_err) {
          // Ignore
        }
      }
      chatWindow.classList.remove('is-open');
      chatWindow.hidden = true;
      chatFab.setAttribute('aria-expanded', 'false');
      syncBodyOpenClass();
      updateBubbleVisibility();
      if (!state.bubbleDismissed) startRotation();
    }

    chatFab.addEventListener('click', () => {
      if (state.isOpen) closeChat(true);
      else openChat();
    });

    bubbleBtn.addEventListener('click', () => openChat());

    bubbleClose.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      state.bubbleDismissed = true;
      markBubbleDismissed();
      stopRotation();
      updateBubbleVisibility();
    });

    minBtn.addEventListener('click', () => closeChat(true));
    closeBtn.addEventListener('click', () => closeChat(false));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.isOpen) {
        closeChat(true);
        chatFab.focus();
      }
    });

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      sendUserMessage(inputEl.value);
    });

    renderAllMessages();
    updateBubbleVisibility();
    startRotation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbot);
  } else {
    initChatbot();
  }
})();
