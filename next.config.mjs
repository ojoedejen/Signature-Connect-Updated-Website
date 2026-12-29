/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pg'],
  devIndicators: false,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
