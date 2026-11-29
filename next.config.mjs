import withSerwistInit from "@serwist/next";

// Build the service worker only for production builds. Push notifications keep
// their separate /push/ scope and are not intercepted by the app-shell worker.
const withSerwist = withSerwistInit({
  swSrc: "app/sw.js",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV !== "production",
  register: true,
  reloadOnOnline: false,
  cacheOnNavigation: false,
  scope: "/",
  swUrl: "/sw.js",
  globPublicPatterns: ["manifest.json", "favicon.ico", "icons/**/*"],
  additionalPrecacheEntries: [{ url: "/~offline/", revision: "offline-v1" }],
});

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'; frame-ancestors 'none'" },
];

export default withSerwist({
  poweredByHeader: false,
  trailingSlash: true,
  images: {
    unoptimized: false,
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/api/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store, private" }] },
      { source: "/api/auth/:path*", headers: [{ key: "Cache-Control", value: "no-store, private" }] },
    ];
  },
});
