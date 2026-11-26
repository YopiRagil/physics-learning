// Shared page startup: browser support check and module page bootstrap.
import { isSupported } from './support.js';
import { registerServiceWorker } from './register-sw.js';

/** Returns true when the browser is supported. Otherwise replaces the page with a friendly message. */
export function ensureSupported(win = window) {
  if (isSupported(win)) return true;
  // A modern browser on plain HTTP (not localhost) lacks service workers only because of the address.
  const insecureOnly =
    win.isSecureContext === false && win.customElements && win.CSS && typeof win.CSS.registerProperty === 'function';
  const box = document.createElement('div');
  box.className = 'unsupported';
  box.setAttribute('role', 'alert');
  const title = document.createElement('h1');
  const text = document.createElement('p');
  if (insecureOnly) {
    title.textContent = 'Buka lewat alamat yang aman';
    text.textContent =
      'Agar bisa dipakai tanpa internet, halaman ini harus dibuka lewat alamat HTTPS ' +
      '(atau localhost). Minta pengelola web ini menyediakan alamat HTTPS.';
  } else {
    title.textContent = 'Browser kamu belum didukung';
    text.textContent =
      'Web ini butuh browser yang lebih baru. Perbarui Chrome, Edge, Samsung Internet, ' +
      'Safari (iOS 16.4 ke atas), atau Firefox, lalu buka lagi halaman ini.';
  }
  box.append(title, text);
  document.body.replaceChildren(box);
  return false;
}

/**
 * Adds the learning-assistant widget to the page. It only loads the small widget; the AI library and the
 * model are requested after the learner opts in. A failure here must never break the page.
 */
export async function loadAssistant() {
  try {
    if (document.querySelector('phys-assistant')) return;
    await import('./assistant/phys-assistant.js');
    document.body.append(document.createElement('phys-assistant'));
  } catch (error) {
    console.warn('Assistant widget could not be added:', error);
  }
}

/** Used by every module page: checks support, then registers the simulation page component. */
export async function bootModulePage() {
  if (!ensureSupported()) return;
  registerServiceWorker();
  await import('./components/phys-sim-page.js');
  loadAssistant();
}
