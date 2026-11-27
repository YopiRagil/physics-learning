'use client';

// Browser-only extras that must never break the page: the service worker that makes the site work offline,
// and the learning-assistant widget (its AI library and model load only after the learner opts in).
import { useEffect } from 'react';

export function PwaClient() {
  useEffect(() => {
    // The service worker is only registered in production builds: in development it would serve stale files.
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      const register = () => {
        navigator.serviceWorker.register('/sw.js').catch((error: unknown) => console.warn('Service worker registration failed', error));
      };
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register, { once: true });
    }

    let cancelled = false;
    import('@/core/assistant/phys-assistant')
      .then(() => {
        if (cancelled || document.querySelector('phys-assistant')) return;
        document.body.append(document.createElement('phys-assistant'));
      })
      .catch((error: unknown) => console.warn('Assistant widget could not be added:', error));
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
