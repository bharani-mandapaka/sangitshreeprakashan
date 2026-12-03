// The public address of the site, in one place. Search-engine tags, the sitemap, robots.txt and the
// book pages' structured data all use it. At the domain switch, set NEXT_PUBLIC_SITE_URL in Vercel
// (Production) to the real address, e.g. https://sangitshreeprakashan.com, and redeploy: no code change.
// No trailing slash.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://sangit-shree-prakashan.vercel.app').replace(/\/+$/, '');

/**
 * The hidden "this page's real address" tags for one public page: a canonical link (so search
 * engines treat SITE_URL as the main address even if the same page is also reachable on another
 * one, e.g. the temporary Vercel address) and the matching share-preview address. `path` is relative
 * ("/about"); Next resolves it against metadataBase (SITE_URL, set in app/layout.tsx).
 * A page's own openGraph replaces the layout's whole openGraph, so the full set is returned here.
 */
export function pageAddress(path: string, title: string, description: string) {
  return {
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type: 'website' as const,
      locale: 'en_IN',
      siteName: 'Sangit Shree Prakashan',
      url: path,
    },
  };
}
