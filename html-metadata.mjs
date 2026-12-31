const OG_IMAGE_PATH = '/images/narayana-og-share.jpg';
const LOGO_ICON_PATH = '/images/narayana-logo-512.png';

function escapeHtmlAttr(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function addHtmlMetadata(html, origin, pathname) {
  const canonicalUrl = escapeHtmlAttr(`${origin}${pathname}`);
  const ogImageUrl = escapeHtmlAttr(`${origin}${OG_IMAGE_PATH}`);
  const logoUrl = escapeHtmlAttr(`${origin}${LOGO_ICON_PATH}`);
  const secureTag = origin.startsWith('https://')
    ? `\n  <meta property="og:image:secure_url" content="${ogImageUrl}" />`
    : '';
  const extraHeadTags =
    `\n  <link rel="canonical" href="${canonicalUrl}" />` +
    `\n  <meta property="og:url" content="${canonicalUrl}" />` +
    secureTag;

  return html
    .replaceAll(
      `<meta property="og:image" content="${OG_IMAGE_PATH}" />`,
      `<meta property="og:image" content="${ogImageUrl}" />`
    )
    .replaceAll(
      `<meta name="twitter:image" content="${OG_IMAGE_PATH}" />`,
      `<meta name="twitter:image" content="${ogImageUrl}" />`
    )
    .replaceAll(`"logo": "${LOGO_ICON_PATH}"`, `"logo": "${logoUrl}"`)
    .replace('</head>', () => `${extraHeadTags}\n</head>`);
}
