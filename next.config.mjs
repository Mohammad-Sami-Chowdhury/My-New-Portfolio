import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV !== "production",
  register: true,
  reloadOnOnline: true,
  fallbacks: {
    document: "/~offline",
  },
});

export default withPWA({
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
});
