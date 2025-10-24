/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    outputFileTracingRoot: undefined,
  },
  // API Proxy สำหรับ development
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: process.env.NODE_ENV === 'production'
          ? 'https://api.mglotto.com/api/:path*'
          : 'http://backend:4001/api/:path*',
      },
    ];
  },
  // Environment variables
  env: {
    // สำหรับ development ใช้ localhost, สำหรับ production ใช้ production API
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ||
      (process.env.NODE_ENV === 'production'
        ? 'https://api.mglotto.com/api'
        : 'http://localhost:4001/api'),

    // สำหรับ lobby/home page URL (home service)
    NEXT_PUBLIC_LOBBY_URL: process.env.NEXT_PUBLIC_LOBBY_URL ||
      (process.env.NODE_ENV === 'production'
        ? 'https://mglotto.com'  // Production URL
        : 'http://localhost:4003'),  // Development direct access
  }
}

export default nextConfig
