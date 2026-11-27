// Loads the vendored GSAP core (UMD build) with a classic <script> tag.
// It cannot be imported as an ES module: the UMD wrapper assigns window.window, which throws in strict mode.
// The file is served from the Next.js public folder (public/vendor/gsap/gsap.min.js).
const GSAP_URL = '/vendor/gsap/gsap.min.js';

/** Minimal timeline surface used by the kick scene (GSAP has far more; only these members are described). */
export interface GsapTimeline {
  labels: Record<string, number>;
  addLabel(label: string, position?: number): GsapTimeline;
  to(target: object, vars: Record<string, unknown>, position?: number): GsapTimeline;
  fromTo(target: object, fromVars: Record<string, unknown>, toVars: Record<string, unknown>, position?: number): GsapTimeline;
  duration(): number;
  time(): number;
  time(value: number, suppressEvents?: boolean): GsapTimeline;
  kill(): GsapTimeline;
}

/** Minimal GSAP core surface used by the kick scene. */
export interface Gsap {
  timeline(vars?: Record<string, unknown>): GsapTimeline;
  set(target: object, vars: Record<string, unknown>): unknown;
}

/** The UMD build registers itself on window.gsap. */
function registered(): Gsap | undefined {
  return (window as Window & { gsap?: Gsap }).gsap;
}

let loading: Promise<Gsap> | null = null;

/** Resolves with the `gsap` object. Safe to call many times. */
export function loadGsap(): Promise<Gsap> {
  const existing = registered();
  if (existing) return Promise.resolve(existing);
  if (!loading) {
    loading = new Promise<Gsap>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = GSAP_URL;
      script.onload = () => {
        const gsap = registered();
        if (gsap) resolve(gsap);
        else reject(new Error('GSAP did not register itself on window'));
      };
      script.onerror = () => {
        loading = null;
        reject(new Error(`Failed to load ${GSAP_URL}`));
      };
      document.head.append(script);
    });
  }
  return loading;
}
