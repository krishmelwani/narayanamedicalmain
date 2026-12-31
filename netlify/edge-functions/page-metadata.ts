import type { Config, Context } from '@netlify/edge-functions';
import { addHtmlMetadata } from '../../html-metadata.mjs';

export default async function pageMetadata(request: Request, context: Context) {
  const response = await context.next();
  if (response.status !== 200 || !response.headers.get('content-type')?.startsWith('text/html')) {
    return response;
  }

  const { origin, pathname } = new URL(request.url);
  const html = addHtmlMetadata(await response.text(), origin, pathname);
  const headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  headers.delete('etag');
  headers.set('cache-control', 'no-cache');

  return new Response(html, { headers });
}

export const config: Config = {
  method: 'GET',
  path: [
    '/', '/index.html',
    '/about-us', '/about-us.html',
    '/cart', '/cart.html',
    '/contact-us', '/contact-us.html',
    '/license-details', '/license-details.html',
    '/order-medicine', '/order-medicine.html', '/order-medicine/:slug',
    '/product.html',
    '/search', '/search.html',
  ],
};
