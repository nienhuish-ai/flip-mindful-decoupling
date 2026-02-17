
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  // Ensure we don't try to use server-side features
  trailingSlash: true,
};

export default nextConfig;
