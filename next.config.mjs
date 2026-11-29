import withPWAInit from "@ducanh2912/next-pwa";

// Keep the app shell and the push-notification worker independent.
// Avoid navigation-time precache work and automatic reloads that can interrupt
// an active session when connectivity changes.
const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV !== "production",
  register: true,
  reloadOnOnline: false,
  cacheOnFrontEndNav: false,
  fallbacks: {
    document: "/~offline",
  },
  workboxOptions: {
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
  },
});

export default withPWA({
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
});
