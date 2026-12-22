// Light and dark mode. The learner's choice is kept in localStorage; "auto" (nothing stored) follows the device.
// <html data-theme="light|dark"> always holds the resolved theme, and tokens.css and home.css take their colours from it.
export type ThemeChoice = 'auto' | 'light' | 'dark';

export const THEME_CHOICES: readonly ThemeChoice[] = ['auto', 'light', 'dark'];
export const THEME_LABELS: Record<ThemeChoice, string> = { auto: 'Otomatis', light: 'Terang', dark: 'Gelap' };

const STORAGE_KEY = 'physic.theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';
// Same values as --c-bg in tokens.css, so the browser bar blends with the page.
const BAR_COLOR = { light: '#f4f6fb', dark: '#0b1020' };

/**
 * Runs inline in <head>, before the first paint, so the page never flashes in the wrong theme. It also creates the
 * theme-color meta tag. Keep in step with readStored() and apply() below.
 */
export const THEME_INIT_SCRIPT = `(function () {
  var stored = null;
  try { stored = localStorage.getItem('${STORAGE_KEY}'); } catch (e) {}
  var theme = stored === 'light' || stored === 'dark' ? stored : matchMedia('${DARK_QUERY}').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  var meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = theme === 'dark' ? '${BAR_COLOR.dark}' : '${BAR_COLOR.light}';
  document.head.appendChild(meta);
})();`;

function readStored(): ThemeChoice {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'auto';
  } catch {
    return 'auto';
  }
}

// Kept in memory too, so the switch still works when storage is blocked.
let current: ThemeChoice | undefined;
const listeners = new Set<() => void>();

export function getThemeChoice(): ThemeChoice {
  current ??= readStored();
  return current;
}

function apply(): void {
  const choice = getThemeChoice();
  const theme = choice === 'auto' ? (window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light') : choice;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLOR[theme]);
}

export function setThemeChoice(choice: ThemeChoice): void {
  current = choice;
  try {
    if (choice === 'auto') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
  apply();
  listeners.forEach((notify) => notify());
}

/** Reports changes of the choice, and follows the device setting and other tabs while subscribed. */
export function subscribeTheme(notify: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  const onStorage = (event: StorageEvent) => {
    // The key is null when the whole storage was cleared.
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    current = readStored();
    apply();
    notify();
  };
  listeners.add(notify);
  media.addEventListener('change', apply);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(notify);
    media.removeEventListener('change', apply);
    window.removeEventListener('storage', onStorage);
  };
}
