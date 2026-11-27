'use client';

// Shows the page, or a friendly message when the browser is too old for the site (no service worker, no CSS.registerProperty...).
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { isSupported } from '@/core/support';

type Verdict = 'unknown' | 'ok' | 'insecure' | 'unsupported';

function check(): Verdict {
  const win = window as Window & typeof globalThis;
  if (isSupported(win)) return 'ok';
  // A modern browser on plain HTTP (not localhost) lacks service workers only because of the address.
  const insecureOnly = win.isSecureContext === false && 'customElements' in win && win.CSS && typeof win.CSS.registerProperty === 'function';
  return insecureOnly ? 'insecure' : 'unsupported';
}

export function SupportGate({ children }: { children: ReactNode }) {
  const [verdict, setVerdict] = useState<Verdict>('unknown');

  useEffect(() => {
    setVerdict(check());
  }, []);

  if (verdict === 'insecure') {
    return (
      <div className="unsupported" role="alert">
        <h1>Buka lewat alamat yang aman</h1>
        <p>
          Agar bisa dipakai tanpa internet, halaman ini harus dibuka lewat alamat HTTPS (atau localhost). Minta pengelola web ini
          menyediakan alamat HTTPS.
        </p>
      </div>
    );
  }
  if (verdict === 'unsupported') {
    return (
      <div className="unsupported" role="alert">
        <h1>Browser kamu belum didukung</h1>
        <p>
          Web ini butuh browser yang lebih baru. Perbarui Chrome, Edge, Samsung Internet, Safari (iOS 16.4 ke atas), atau Firefox, lalu
          buka lagi halaman ini.
        </p>
      </div>
    );
  }
  return <>{children}</>;
}
