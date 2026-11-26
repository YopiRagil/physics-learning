// Feature check for the minimum supported browsers (about 2023 and newer).
export function isSupported(win) {
  return Boolean(
    win &&
      win.customElements &&
      win.CSS &&
      typeof win.CSS.registerProperty === 'function' &&
      win.navigator &&
      'serviceWorker' in win.navigator,
  );
}
