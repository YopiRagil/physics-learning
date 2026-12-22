import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './tokens.css';
import './base.css';
import './home.css';
import './sim.css';
import { PwaClient } from '@/components/PwaClient';
import { SiteFooter } from '@/components/SiteFooter';
import { SupportGate } from '@/components/SupportGate';

export const metadata: Metadata = {
  metadataBase: new URL('https://fisika.online'),
  // Not indexed until a physics reviewer has signed off the lessons; see src/app/robots.ts for how to open it.
  robots: { index: false, follow: false },
  title: { default: 'Physic', template: '%s · Physic' },
  description: 'Belajar fisika dengan mengubah variabel dan melihat langsung akibatnya.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/icon-192.png' },
};

export const viewport: Viewport = {
  // Same values as --c-bg in tokens.css, so the browser bar blends with the page.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f6fb' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1020' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <SupportGate>
          {children}
          <SiteFooter />
          <PwaClient />
        </SupportGate>
        <noscript>
          <p>Web ini membutuhkan JavaScript.</p>
        </noscript>
      </body>
    </html>
  );
}
