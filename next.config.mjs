// Trailing slashes would produce `//api/...`, which Vercel 308-redirects back to the browser in a loop.
const API = (process.env.API_URL || 'http://localhost:5000').replace(/\/+$/, '')

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
  // The browser only talks to this origin, so the session cookie stays first-party.
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${API}/api/:path*` },
      { source: '/uploads/:path*', destination: `${API}/uploads/:path*` },
    ]
  },
}

export default nextConfig
