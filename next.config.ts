import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The dev-only Next.js button sat on Settings at the bottom of the sidebar
  devIndicators: { position: 'bottom-right' },
  redirects: () => Promise.resolve([{ source: '/', destination: '/dashboard', permanent: false }]),
};

export default nextConfig;
