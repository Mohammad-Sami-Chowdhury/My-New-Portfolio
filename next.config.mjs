import nextPWA from "next-pwa";

const isProd = process.env.NODE_ENV === "production";

export default nextPWA({
  dest: "public",
  disable: !isProd,
  register: true,        // next-pwa automatically register করবে
  skipWaiting: true,
  sw: "sw.js",          // generated sw file name
  fallbacks: {
    document: "/offline.html"  // document fallback
  },
  runtimeCaching: [
    {
      urlPattern: /^https?.*/,
      handler: "NetworkFirst",
      options: {
        cacheName: "offlineCache",
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 24 * 60 * 60
        }
      }
    }
  ]
})({
  trailingSlash: true,
  images: { unoptimized: true }
});