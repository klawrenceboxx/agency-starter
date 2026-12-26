/** @type {import('next').NextConfig} */
const nextConfig = {
  // inlines the CSS needed for first paint so it no longer blocks rendering
  experimental: { optimizeCss: true },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' },
    ],
  },
}

export default nextConfig
