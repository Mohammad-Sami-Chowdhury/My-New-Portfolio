import withPWA from "next-pwa";

/** @type {import('next').NextConfig} */
const pwaOptions = {
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  skipWaiting: true,
};

const nextConfig = {
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default withPWA(pwaOptions)(nextConfig);
