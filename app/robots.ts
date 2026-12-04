import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Public pages may be crawled. Private or pointless-to-index pages are kept out of search results:
// the admin panel, the API, checkout, accounts, and order pages (invoice links carry a private code).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/checkout', '/profile', '/login', '/signup', '/orders'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
