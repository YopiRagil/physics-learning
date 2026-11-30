import type { MetadataRoute } from 'next';

// Static export: this becomes out/robots.txt.
export const dynamic = 'force-static';

// Search engines are kept out until a physics reviewer has signed off the lessons (see docs/release-checklist.md section 1).
// To open the site to search engines: change `disallow` to `allow: '/'` (or remove the rule), and remove `robots` from the
// metadata in layout.tsx.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
