/** @type {import('next').NextConfig} */

// FastAPI backend origin. Used server-side by Next's proxy below — never
// exposed to the browser. Override with the BACKEND_ORIGIN env var if needed.
const BACKEND_ORIGIN = process.env.BACKEND_ORIGIN || 'http://127.0.0.1:3001'

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Proxy API + health calls to the FastAPI backend so the browser only ever
  // talks to this single origin. One ngrok tunnel covers the whole app, and
  // there is no CORS or second public URL to manage.
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${BACKEND_ORIGIN}/api/:path*` },
      { source: '/health', destination: `${BACKEND_ORIGIN}/health` },
    ]
  },
}

export default nextConfig
