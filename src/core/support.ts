// Feature check for the minimum supported browsers (about 2023 and newer).
export function isSupported(win: (Window & typeof globalThis) | undefined | null): boolean {
  return Boolean(
    win &&
      'customElements' in win &&
      win.CSS &&
      typeof win.CSS.registerProperty === 'function' &&
      win.navigator &&
      'serviceWorker' in win.navigator,
  );
}
