import type { NextConfig } from 'next';

/** Address of the backend. The browser calls this app, which passes /api/v1 on, so the login cookie stays first-party. */
const BACKEND_URL = process.env.BACKEND_URL?.replace(/\/+$/, '');
const API_PATH = '/api/v1/:path*';

const nextConfig: NextConfig = {
  // The dev-only Next.js button sat on Settings at the bottom of the sidebar
  devIndicators: { position: 'bottom-right' },
  redirects: () => Promise.resolve([{ source: '/', destination: '/dashboard', permanent: false }]),
  rewrites: () =>
    Promise.resolve(
      BACKEND_URL ? [{ source: API_PATH, destination: `${BACKEND_URL}${API_PATH}` }] : [],
    ),
};

export default nextConfig;
