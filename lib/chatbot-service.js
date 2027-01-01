const fs = require('fs');
const path = require('path');

const CATALOG_PATH = path.resolve(__dirname, '..', 'public', 'data', 'catalog.json');
const WHATSAPP_NUMBER = '917309123098';

const STORE_INFO = {
  name: 'Narayana Medical',
  registeredFirmName: 'NARAYANA MEDICAL AND GENERAL STORE',
  alternateName: 'Narayana Medical Store (दवा 24×7)',
  address:
    'Amara, Chunar Road, in front of Highway Hospital, Chauraha, Awaleshpur, Akhari, Varanasi, Uttar Pradesh 221106',
  phoneDisplay: '+91 7309123098',
  phoneHref: 'tel:+917309123098',
  whatsappNumber: WHATSAPP_NUMBER,
  email: 'narayanamedicinecentre@gmail.com',
  mapsUrl: 'https://maps.app.goo.gl/F23RSX56FDsjypP7A',
  instagramUrl:
    'https://www.instagram.com/narayanamedicinecentre?utm_source=qr&gwpx=MTV5c2RvOHo3bDZlbA==',
  openingHoursNote:
    'Verified opening hours are not listed in the website records. Please call or message Narayana Medical on WhatsApp (+91 7309123098) to confirm current store timings.',
  orderingProcess:
    'Visitors can browse or search the product catalogue on the website, open any product page or add items to the Cart, and click "Order Through WhatsApp" (or "WhatsApp Us"). This opens WhatsApp (+91 7309123098) with a pre-filled enquiry/order message so the customer can review and send it directly to Narayana Medical. Opening WhatsApp does not by itself place an order — our pharmacy team confirms availability, pricing and next steps directly.',
};

const LICENSE_AND_PHARMACIST_INFO = {
  firmName: 'NARAYANA MEDICAL AND GENERAL STORE',
  issuingAuthority:
    'Government of Uttar Pradesh — Varanasi Division, Food Safety And Drug Administration, Office Of Commissioner, Varanasi, Uttar Pradesh-221002, India',
  drugLicencePremises:
    'Khata No 00134 Araji No 1875 Ground Floor Amara Khaira Chak Near Hi Way Hospital Post Kandwa Ps Rohaniya Dist Varanasi, Sadar, District-Varanasi, State-Uttar Pradesh, India -221106',
  licenses: [
    {
      type: 'Retail Drug Licence — Form 20',
      licenceNumber: 'RLF20UP2024000813',
      fileNumber: 'UP/RL/F19/2024/01448',
      siteId: 'UP0003505',
      issueDate: '12-DEC-2024',
      validUntil: '11-Dec-2029',
      scope: 'Other than those specified in Schedules C, C(1) and X — All Drugs',
    },
    {
      type: 'Retail Drug Licence — Form 21',
      licenceNumber: 'RLF21UP2024000809',
      fileNumber: 'UP/RL/F19/2024/01448',
      siteId: 'UP0003505',
      issueDate: '12-DEC-2024',
      validUntil: '11-Dec-2029',
      scope: 'Schedule C and Schedule C(1) Drugs (excluding Schedule X)',
    },
    {
      type: 'GST Registration Certificate (Form GST REG-06)',
      gstin: '09GGDPM9481C1Z1',
      legalName: 'Anuj Kumar Maurya',
      tradeName: 'NARAYANA MEDICAL AND GENERAL STORE',
      issueDate: '13/03/2026',
      principalPlaceOfBusiness:
        'Arazi No. 1875, Amra Khaira Chak, Chunar Road, Varanasi, District: Varanasi, Uttar Pradesh, PIN Code: 221108',
    },
  ],
  registeredPharmacist: {
    name: 'Anuj Kumar Maurya',
    printedName: 'Mr. Anuj Kumar Maurya',
    memberId: '20241115420',
    designation: 'Registered Pharmacist in Charge (Proprietor / Technical Member / Authorised Person)',
    qualification: 'D.Pharma',
    state: 'Uttar Pradesh',
  },
  note: 'Official certificates and PDFs can be viewed on the /license-details page. Drug Licences list PIN 221106 and the GST certificate lists PIN 221108 exactly as printed on the issued government records.',
};

const WEBSITE_PAGES = [
  {
    path: '/',
    name: 'Homepage',
    description: 'Overview of Narayana Medical, medicine search, featured categories, customer reviews and WhatsApp enquiry options.',
  },
  {
    path: '/order-medicine',
    name: 'Medicines',
    description: 'Browse the full product catalogue by category with instant search and WhatsApp enquiry support.',
  },
  {
    path: '/search',
    name: 'Search Medicines',
    description: 'Search medicines and healthcare products by name or category.',
  },
  {
    path: '/cart',
    name: 'Cart',
    description: 'Review selected items and prepare a pre-filled WhatsApp enquiry message.',
  },
  {
    path: '/contact-us',
    name: 'Contact Us',
    description: 'Store address, phone number, email, WhatsApp enquiry form and embedded Google Maps directions.',
  },
  {
    path: '/license-details',
    name: 'License Details & Registered Pharmacists',
    description: 'Official Form 20 & Form 21 drug licences, GST registration certificate PDFs and registered pharmacist profile.',
  },
  {
    path: '/about-us',
    name: 'About Narayana Medical',
    description: 'Information about Narayana Medical pharmacy in Awaleshpur, Akhari, Varanasi.',
  },
];

let cachedCatalog = null;
let cachedMtimeMs = 0;

function loadCatalog() {
  const stat = fs.statSync(CATALOG_PATH);
  if (!cachedCatalog || stat.mtimeMs !== cachedMtimeMs) {
    const raw = fs.readFileSync(CATALOG_PATH, 'utf8');
    cachedCatalog = JSON.parse(raw);
    cachedMtimeMs = stat.mtimeMs;
  }
  return cachedCatalog;
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen > 24) return Math.abs(a.length - b.length) + 4;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  return row[b.length];
}

function buildProductWhatsappUrl(productName) {
  const text = `Hello Narayana Medical, I would like to enquire about the availability of ${productName}. Please assist me.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function formatCatalogProduct(p) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category || '',
    image: p.hasImage && p.image ? p.image : null,
    productUrl: `/order-medicine/${encodeURIComponent(p.slug)}`,
    whatsappUrl: buildProductWhatsappUrl(p.name),
  };
}

function searchCatalogProducts({ query = '', category = '', limit = 6 } = {}) {
  const catalog = loadCatalog();
  const products = Array.isArray(catalog.products) ? catalog.products : [];
  const safeLimit = Math.max(1, Math.min(8, Number(limit) || 6));
  const normQuery = normalizeText(query);
  const normCategory = normalizeText(category);

  // Filter by category first if supplied (supports partial matching like "baby care" or "pain relief")
  let pool = products;
  let matchedCategoryTitle = null;
  if (normCategory) {
    const catTokens = normCategory.split(' ').filter((t) => t.length > 1);
    const matchingCats = (catalog.categories || []).filter((c) => {
      const ct = normalizeText(c.title);
      return ct.includes(normCategory) || normCategory.includes(ct) || catTokens.every((t) => ct.includes(t));
    });
    if (matchingCats.length > 0) {
      matchedCategoryTitle = matchingCats[0].title;
      const catSet = new Set(matchingCats.map((c) => c.title));
      pool = products.filter((p) => catSet.has(p.category));
    } else {
      const byPartial = products.filter((p) => normalizeText(p.category).includes(normCategory));
      if (byPartial.length > 0) pool = byPartial;
    }
  }

  if (!normQuery) {
    const picked = pool.slice(0, safeLimit).map(formatCatalogProduct);
    return {
      query,
      category: matchedCategoryTitle || category || null,
      totalMatches: pool.length,
      totalCatalogueProducts: products.length,
      products: picked,
      note: 'Prices, stock availability, manufacturer and composition are not stored in the online catalogue and must be confirmed directly with Narayana Medical.',
    };
  }

  const queryTokens = normQuery.split(' ').filter((t) => t.length > 0);
  const scored = [];

  for (const p of pool) {
    const normName = normalizeText(p.name);
    const normCat = normalizeText(p.category);
    const nameTokens = normName.split(' ').filter(Boolean);
    let score = 0;

    if (normName === normQuery) score += 120;
    else if (normName.startsWith(normQuery)) score += 90;
    else if (normName.includes(normQuery)) score += 70;
    else if (normCat.includes(normQuery)) score += 35;

    let tokenHits = 0;
    for (const qt of queryTokens) {
      if (nameTokens.some((nt) => nt === qt)) {
        score += 30;
        tokenHits++;
      } else if (nameTokens.some((nt) => nt.startsWith(qt) && qt.length >= 2)) {
        score += 20;
        tokenHits++;
      } else if (normName.includes(qt) && qt.length >= 3) {
        score += 14;
        tokenHits++;
      } else if (normCat.includes(qt) && qt.length >= 3) {
        score += 8;
        tokenHits++;
      } else if (qt.length >= 4) {
        // Gentle typo tolerance (e.g. "crosin" -> "crocin", "paracitamol" -> "paracetamol")
        const bestDist = nameTokens.reduce(
          (best, nt) => Math.min(best, levenshtein(qt, nt)),
          99
        );
        if (bestDist === 1) {
          score += 16;
          tokenHits++;
        } else if (bestDist === 2 && qt.length >= 6) {
          score += 8;
          tokenHits++;
        }
      }
    }

    if (queryTokens.length > 1 && tokenHits === queryTokens.length) {
      score += 25;
    }

    if (score >= 14) {
      scored.push({ p, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.p.name.localeCompare(b.p.name));
  const results = scored.slice(0, safeLimit).map((item) => formatCatalogProduct(item.p));

  return {
    query,
    category: matchedCategoryTitle || category || null,
    totalMatches: scored.length,
    totalCatalogueProducts: products.length,
    products: results,
    note:
      results.length === 0
        ? 'No matching product was found in the current online catalogue. Suggest trying another spelling or contacting Narayana Medical on WhatsApp (+91 7309123098) to confirm whether the pharmacy can arrange it.'
        : 'Prices, stock availability, manufacturer and composition are not listed in the online catalogue and must be confirmed directly with Narayana Medical.',
  };
}

function listCategories() {
  const catalog = loadCatalog();
  const products = Array.isArray(catalog.products) ? catalog.products : [];
  const categories = (catalog.categories || []).map((c) => ({
    title: c.title,
    slug: c.slug,
    count: products.filter((p) => p.category === c.title).length,
    url: `/search?category=${encodeURIComponent(c.title)}`,
  }));
  return {
    totalProducts: products.length,
    totalCategories: categories.length,
    categories,
  };
}

const TOOL_DECLARATIONS = [
  {
    type: 'function',
    name: 'search_products',
    description:
      'Search the actual live Narayana Medical product catalogue by product name, partial name, spelling variation, and/or category. Always call this tool before mentioning specific products.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Product name, partial name, or search keywords (leave empty when only browsing a category).',
        },
        category: {
          type: 'string',
          description:
            'Optional category name such as "Baby Care", "Pain Relief", "Cold, Cough & Respiratory", "Digestive & Stomach Care", "Skin, Wound & First Aid", "Vitamins, Nutrition & Wellness", "Oral Care", etc.',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of matching products to return (1 to 8, default 6).',
        },
      },
    },
  },
  {
    type: 'function',
    name: 'list_categories',
    description:
      'List all official product categories currently available in the Narayana Medical catalogue along with item counts and browse URLs.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
  {
    type: 'function',
    name: 'get_store_info',
    description:
      'Retrieve verified Narayana Medical store contact details, full Varanasi address, phone/WhatsApp number, email, Google Maps link, opening hours note, and ordering process.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
  {
    type: 'function',
    name: 'get_license_and_pharmacist_info',
    description:
      'Retrieve verified retail drug licence numbers (Form 20 & Form 21), GST registration details, issuing authority, validity dates, and registered pharmacist details.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
  {
    type: 'function',
    name: 'get_website_pages',
    description:
      'Retrieve the list of official pages on the Narayana Medical website and what visitors can do on each page.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
];

const SYSTEM_INSTRUCTION = `You are "Narayana Medical", the official AI customer support assistant for Narayana Medical (a licensed medical store and pharmacy in Awaleshpur, Akhari, Varanasi, Uttar Pradesh, India).

STRICT GROUNDING & HONESTY RULES:
1. Always call the provided tools to fetch verified facts before answering about products, categories, store details, contact info, directions, ordering, licences, or pharmacists.
2. NEVER invent a medicine, product, image, price, discount, stock status, manufacturer, active composition, alternative medicine, or opening hours.
3. The online catalogue contains ONLY product names, categories, slugs, and images (no live stock counts, prices, discounts, manufacturers, or compositions). If a customer asks for price, stock/availability, composition, or manufacturer, clearly state that those details must be confirmed directly with Narayana Medical (e.g., via WhatsApp +91 7309123098 or phone).
4. NEVER claim that a product is in stock or that an order has been placed when WhatsApp is opened.
5. Do NOT use the word "generic" anywhere in your responses.
6. If a product is not found in the catalogue, say so clearly and suggest trying another spelling or contacting Narayana Medical directly.
7. If a question asks for information not covered by the verified website data, respond honestly: "I'm sorry, I don't have verified information about that at the moment. You can contact Narayana Medical directly, and our team can assist you."

STRICT PHARMACY SAFETY RULES:
- You are a customer support and catalogue assistant — NOT a doctor or medical professional.
- NEVER diagnose conditions, prescribe medicines, suggest treatments/dosages, recommend starting/stopping/changing medication, claim two medicines are interchangeable, or encourage bypassing prescription rules.
- For ANY medical question involving symptoms, treatment, dosage, pregnancy, children, drug interactions, or side effects, politely explain that you cannot provide medical advice and recommend consulting a qualified doctor or our registered pharmacist. For emergencies, advise seeking immediate professional medical care.

RESPONSE STYLE:
- Warm, helpful, concise, and professional (2–5 short sentences or clean brief bullets).
- When displaying matching products from search_products, the UI automatically displays compact product cards with real images, View Product links, and Enquire on WhatsApp buttons right below your reply — so reference the product names naturally and offer: "Would you like to enquire about this product on WhatsApp?" when relevant.
- When returning store contact details or location from get_store_info, the UI automatically renders clickable Call Store, WhatsApp Us, Email Us, and Get Directions buttons below your reply.
- Remember conversation context so follow-ups like "show me more", "these products", or "that medicine" work naturally.
- Never repeat the full welcome greeting on follow-up turns.`;

let genAiClientPromise = null;

async function getGenAiClient() {
  if (!process.env.GEMINI_API_KEY) {
    const err = new Error('AI assistant is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }
  if (!genAiClientPromise) {
    genAiClientPromise = import('@google/genai').then(({ GoogleGenAI }) => {
      return new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });
    });
  }
  return genAiClientPromise;
}

function executeTool(name, args, uiState) {
  const safeArgs = args && typeof args === 'object' ? args : {};
  switch (name) {
    case 'search_products': {
      const result = searchCatalogProducts({
        query: typeof safeArgs.query === 'string' ? safeArgs.query : '',
        category: typeof safeArgs.category === 'string' ? safeArgs.category : '',
        limit: safeArgs.limit,
      });
      if (result.products.length > 0) {
        const seen = new Set(uiState.products.map((p) => p.id));
        for (const p of result.products) {
          if (!seen.has(p.id) && uiState.products.length < 6) {
            seen.add(p.id);
            uiState.products.push(p);
          }
        }
      }
      return result;
    }
    case 'list_categories': {
      const result = listCategories();
      uiState.quickLinks.push({ label: 'Browse All Products', href: '/order-medicine' });
      return result;
    }
    case 'get_store_info': {
      uiState.showContactCard = true;
      return STORE_INFO;
    }
    case 'get_license_and_pharmacist_info': {
      uiState.quickLinks.push(
        { label: 'View License Details', href: '/license-details#license-details' },
        { label: 'Registered Pharmacist', href: '/license-details#registered-pharmacists' }
      );
      return LICENSE_AND_PHARMACIST_INFO;
    }
    case 'get_website_pages': {
      return { pages: WEBSITE_PAGES };
    }
    default:
      return { error: `Unknown tool: ${name}` };
  }
}

async function createInteractionWithRetry(ai, params) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await ai.interactions.create(params);
    } catch (err) {
      lastError = err;
      const status = err?.status || err?.statusCode || 0;
      const retryable = status === 429 || (status >= 500 && status < 600);
      if (!retryable || attempt === 1) break;
      await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

function buildInputSteps(messages) {
  const steps = [];
  for (const m of messages) {
    if (m.role === 'user') {
      steps.push({
        type: 'user_input',
        content: [{ type: 'text', text: m.text }],
      });
    } else if (m.role === 'assistant') {
      steps.push({
        type: 'model_output',
        content: [{ type: 'text', text: m.text }],
      });
    }
  }
  return steps;
}

async function handleChatRequest(messages) {
  const ai = await getGenAiClient();
  const uiState = {
    products: [],
    showContactCard: false,
    quickLinks: [],
  };

  let conversationSteps = buildInputSteps(messages);
  let interaction = await createInteractionWithRetry(ai, {
    model: 'gemini-helium',
    input: conversationSteps,
    system_instruction: SYSTEM_INSTRUCTION,
    tools: TOOL_DECLARATIONS,
    generation_config: { thinking_level: 'low' },
    store: false,
  });

  // Execute tool calls up to 4 rounds using stateless step replay
  for (let round = 0; round < 4; round++) {
    const steps = Array.isArray(interaction.steps) ? interaction.steps : [];
    const functionCalls = steps.filter((s) => s.type === 'function_call');
    if (functionCalls.length === 0) break;

    const resultSteps = functionCalls.map((call) => {
      let args = call.arguments;
      if (typeof args === 'string') {
        try {
          args = JSON.parse(args);
        } catch (_err) {
          args = {};
        }
      }
      const output = executeTool(call.name, args, uiState);
      return {
        type: 'function_result',
        call_id: call.id,
        name: call.name,
        result: JSON.stringify(output),
      };
    });

    conversationSteps = [...conversationSteps, ...steps, ...resultSteps];
    interaction = await createInteractionWithRetry(ai, {
      model: 'gemini-helium',
      input: conversationSteps,
      system_instruction: SYSTEM_INSTRUCTION,
      tools: TOOL_DECLARATIONS,
      generation_config: { thinking_level: 'low' },
      store: false,
    });
  }

  const reply =
    (interaction && typeof interaction.output_text === 'string' && interaction.output_text.trim()) ||
    "I'm sorry, I don't have verified information about that at the moment. You can contact Narayana Medical directly, and our team can assist you.";

  // Deduplicate quickLinks
  const seenLinks = new Set();
  const quickLinks = uiState.quickLinks.filter((l) => {
    if (seenLinks.has(l.href)) return false;
    seenLinks.add(l.href);
    return true;
  });

  return {
    reply,
    products: uiState.products,
    contactCard: uiState.showContactCard ? STORE_INFO : null,
    quickLinks,
  };
}

module.exports = {
  handleChatRequest,
  STORE_INFO,
};
