// Registers the service worker that makes the site work offline.
// The path is resolved from this file so it also works when hosted under a sub-path.
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const register = () => {
    navigator.serviceWorker
      .register(new URL('../sw.js', import.meta.url))
      .catch((error) => console.warn('Service worker registration failed', error));
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
