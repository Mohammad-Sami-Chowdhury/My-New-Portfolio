/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  output: "export",
  images: {
    unoptimized: true, // Disable image optimization for static export
  }, // Enable static export
};


export default nextConfig;
