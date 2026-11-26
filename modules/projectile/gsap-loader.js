// Loads the vendored GSAP core (UMD build) with a classic <script> tag.
// It cannot be imported as an ES module: the UMD wrapper assigns window.window, which throws in strict mode.
let loading = null;

/** Resolves with the `gsap` object. Safe to call many times. */
export function loadGsap() {
  if (window.gsap) return Promise.resolve(window.gsap);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('../../vendor/gsap/gsap.min.js', import.meta.url).href;
      script.onload = () => (window.gsap ? resolve(window.gsap) : reject(new Error('GSAP did not register itself on window')));
      script.onerror = () => {
        loading = null;
        reject(new Error('Failed to load vendor/gsap/gsap.min.js'));
      };
      document.head.append(script);
    });
  }
  return loading;
}
