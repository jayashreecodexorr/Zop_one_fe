import type { NextConfig } from 'next';

/** Address of the backend. The browser calls this app, which passes /api/v1 on, so the login cookie stays first-party. */
const BACKEND_URL = process.env.BACKEND_URL?.replace(/\/+$/, '');
const API_PATH = '/api/v1/:path*';

const nextConfig: NextConfig = {
  // Without a backend the mock answers everything: the static demo
  env: { NEXT_PUBLIC_HAS_BACKEND: String(Boolean(BACKEND_URL)) },
  // The dev-only Next.js button sat on Settings at the bottom of the sidebar
  devIndicators: { position: 'bottom-right' },
  // Vehicle photos come from the hosts of the DMS and the dealerships, which are not known here
  images: { unoptimized: true },
  redirects: () => Promise.resolve([{ source: '/', destination: '/dashboard', permanent: false }]),
  rewrites: () =>
    Promise.resolve(
      BACKEND_URL ? [{ source: API_PATH, destination: `${BACKEND_URL}${API_PATH}` }] : [],
    ),
};

export default nextConfig;
