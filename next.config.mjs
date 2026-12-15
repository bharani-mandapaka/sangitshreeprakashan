/** @type {import('next').NextConfig} */
// Basic protective headers on every response. No Content-Security-Policy yet: Razorpay, Google
// sign-in and Supabase each need their own allowances, and a wrong policy would break payments.
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },            // other sites can't show ours inside a frame (click-jacking)
  { key: 'X-Content-Type-Options', value: 'nosniff' },        // browsers trust the declared file type
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, // other sites see only our domain, not full page addresses
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }, // the shop never needs these
];

const nextConfig = {
  poweredByHeader: false,
  // Addresses of the old website that the new one doesn't have, so saved links and Google results
  // keep working after the domain switch. Old book pages used numbers that don't map to the new ones.
  async redirects() {
    return [
      { source: '/book/:id*', destination: '/books', permanent: true },
      { source: '/gallery', destination: '/', permanent: true },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // Book covers uploaded via /admin/books are stored in Supabase Storage
    // (see app/api/admin/books/upload-cover/route.ts) and served from a
    // *.supabase.co URL, so next/image needs this host allow-listed. Wildcard
    // subdomain covers any Supabase project without hardcoding a project ref.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;
