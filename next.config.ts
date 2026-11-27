import type { NextConfig } from 'next';

// Static export: `next build` writes the whole site to out/ (plain files, no server). trailingSlash keeps the
// module URLs ending in "/" (/modules/gravity/), which is what the hosting rule in docs/release-checklist.md expects.
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // A stray package-lock.json higher up in the home folder confuses root detection: pin the project root.
  turbopack: { root: process.cwd() },
};

export default config;
