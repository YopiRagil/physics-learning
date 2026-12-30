// Solitons: shallow water (Korteweg-de Vries), a chain of coupled pendulums (sine-Gordon) and light pulses in a fibre (nonlinear
// Schrodinger). SI units unless a name says otherwise. Sources: docs/specs/2026-12-30-soliton-design.md.
import { STANDARD_GRAVITY } from './constants';

const G = STANDARD_GRAVITY;
const sech2 = (x: number) => { const c = Math.cosh(Math.min(300, Math.abs(x))); return 1 / (c * c); };

// ---- Shallow water: eta_t + c0 eta_x + (3 c0 / 2h) eta eta_x + (c0 h^2 / 6) eta_xxx = 0 ----

/** Speed of long low waves, m/s. */
export const longWaveSpeed = (h: number) => Math.sqrt(G * h);
/** Speed of a solitary wave of height a on depth h, to first order in a/h, m/s. */
export const waveSpeed = (h: number, a: number) => longWaveSpeed(h) * (1 + a / (2 * h));
/** Inverse width of the solitary wave a sech^2(kappa x), 1/m. */
export const kappa = (h: number, a: number) => Math.sqrt((3 * a) / (4 * h ** 3));
/** Full width at half height of sech^2(x). */
export const HALF_WIDTH = 2 * Math.acosh(Math.SQRT2); // 1.763
export const fullWidth = (h: number, a: number) => HALF_WIDTH / kappa(h, a);
/** Approximate height-to-depth ratio at which a solitary wave breaks (McCowan). */
export const BREAK_RATIO = 0.78;
export const solitary = (a: number, k: number, x: number) => a * sech2(k * x);

/** Time in which dispersion alone clearly changes a hump of inverse width k, s. */
export const spreadTime = (h: number, k: number) => 6 / (longWaveSpeed(h) * h * h * k ** 3);

const NODES = 96;
/**
 * Shape of a low hump that starts as sech^2(k x) with height 1, after t seconds, in the frame moving with the long-wave speed.
 * Sum over its waves; `full` uses the exact water-wave dispersion, otherwise only the first correction (the KdV term).
 */
export function spreading(h: number, k: number, t: number, full: boolean): (x: number) => number {
  const c0 = longWaveSpeed(h);
  const step = (8 * k) / NODES;
  const waves = Array.from({ length: NODES }, (_, i) => {
    const q = (i + 0.5) * step;
    const drift = full ? Math.sqrt(G * q * Math.tanh(q * h)) - c0 * q : (-c0 * h * h * q ** 3) / 6;
    return { q, weight: ((q / (k * k)) / Math.sinh((Math.PI * q) / (2 * k))) * step, phase: drift * t };
  });
  return (x) => waves.reduce((sum, w) => sum + w.weight * Math.cos(w.q * x - w.phase), 0);
}

/** Time at which a sech^2 hump gets a vertical front when only steepening works, s. */
export const steepTime = (h: number, a: number) => (3 * Math.sqrt(3)) / 4 / (((3 * longWaveSpeed(h)) / (2 * h)) * a * kappa(h, a));
/** Point of the steepening hump (frame of the long-wave speed) that started at x0. */
export const steepened = (h: number, a: number, t: number, x0: number): [number, number] => {
  const y = solitary(a, kappa(h, a), x0);
  return [x0 + ((3 * longWaveSpeed(h)) / (2 * h)) * y * t, y];
};

/** Exact two-soliton height (Hirota form) in the frame of the long-wave speed; far apart before and after t = 0. */
export function twoSolitons(h: number, tall: number, low: number, t: number): (x: number) => number {
  const [k1, k2] = [kappa(h, tall), kappa(h, low)];
  const s = (longWaveSpeed(h) * h * h) / 6;
  const lnA = 2 * Math.log((k1 - k2) / (k1 + k2));
  const scale = (4 * h ** 3) / 3;
  return (x) => {
    // the start phases -lnA/2 make the picture symmetric about t = 0
    const p = 2 * k1 * (x - 4 * k1 * k1 * s * t) - lnA / 2;
    const q = 2 * k2 * (x - 4 * k2 * k2 * s * t) - lnA / 2;
    const top = Math.max(0, p, q, p + q + lnA);
    const [w0, w1, w2, w3] = [Math.exp(-top), Math.exp(p - top), Math.exp(q - top), Math.exp(p + q + lnA - top)];
    const F = w0 + w1 + w2 + w3;
    const F1 = 2 * (k1 * w1 + k2 * w2 + (k1 + k2) * w3);
    const F2 = 4 * (k1 * k1 * w1 + k2 * k2 * w2 + (k1 + k2) ** 2 * w3);
    return scale * (F2 / F - (F1 / F) ** 2);
  };
}
/** How far the collision moves the tall wave forward and the low wave back, m. */
export function shifts(h: number, tall: number, low: number): { ahead: number; back: number } {
  const [k1, k2] = [kappa(h, tall), kappa(h, low)];
  const ln = Math.log((k1 + k2) / (k1 - k2));
  return { ahead: ln / k1, back: ln / k2 };
}

// ---- Chain of pendulums joined by a twisting band: phi_tt = c^2 phi_xx - (g/l) sin phi ----

/** Example chain: signals cannot run faster than this, m/s (set by the band and the pendulums' inertia). */
export const CHAIN_LIMIT = 1;
export const CHAIN_STEP = 0.02; // m between pendulums
export const lorentz = (v: number) => 1 / Math.sqrt(1 - v * v);
/** Width of a twist at rest, m; l is the pendulum length. */
export const restWidth = (l: number) => CHAIN_LIMIT / Math.sqrt(G / l);
/** Twist angle, rad: v is the speed as a share of the limit, x in m, t in s. */
export const kink = (l: number, v: number, x: number, t: number) => 4 * Math.atan(Math.exp((lorentz(v) * (x - v * CHAIN_LIMIT * t)) / restWidth(l)));
/** A twist and an opposite twist that meet at t = 0. */
export const kinkPair = (l: number, v: number, x: number, t: number) => {
  const g = lorentz(v) / restWidth(l);
  return 4 * Math.atan(Math.sinh(g * v * CHAIN_LIMIT * t) / (v * Math.cosh(g * x)));
};

// ---- Light pulse in a fibre: i u_z = -(1/2) u_tt - N^2 |u|^2 u, z in dispersion lengths, t in T0 ----

/** Example values of a common single-mode fibre near 1,550 nm. */
export const FIBRE = { beta2: 21.7, gamma: 1.3 }; // |beta2| in ps^2/km (anomalous), gamma in 1/(W km)
/** T0 of a sech^2 pulse from its full width at half maximum. */
export const pulseT0 = (fwhm: number) => fwhm / HALF_WIDTH;
export const dispersionLength = (fwhm: number) => pulseT0(fwhm) ** 2 / FIBRE.beta2; // km
export const nonlinearLength = (power: number) => 1 / (FIBRE.gamma * power); // km
export const solitonOrder = (fwhm: number, power: number) => Math.sqrt(dispersionLength(fwhm) / nonlinearLength(power));
export const solitonPower = (fwhm: number) => 1 / (FIBRE.gamma * dispersionLength(fwhm)); // W

const tables = new Map<number, { cos: Float64Array; sin: Float64Array }>();
/** Fourier transform in place (length a power of two), not scaled. */
function fft(re: Float64Array, im: Float64Array, sign: 1 | -1): void {
  const n = re.length;
  let table = tables.get(n);
  if (!table) { table = { cos: Float64Array.from({ length: n / 2 }, (_, k) => Math.cos((2 * Math.PI * k) / n)), sin: Float64Array.from({ length: n / 2 }, (_, k) => Math.sin((2 * Math.PI * k) / n)) }; tables.set(n, table); }
  const { cos, sin } = table;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { const a = re[i]; re[i] = re[j]; re[j] = a; const b = im[i]; im[i] = im[j]; im[j] = b; }
  }
  for (let half = 1; half < n; half <<= 1) {
    const jump = n / (2 * half);
    for (let k = 0; k < half; k += 1) {
      const c = cos[k * jump];
      const s = sign * sin[k * jump];
      for (let i = k; i < n; i += 2 * half) {
        const j = i + half;
        const x = re[j] * c - im[j] * s;
        const y = re[j] * s + im[j] * c;
        re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y;
      }
    }
  }
}

export const PULSE = { points: 512, span: 48, length: 4, frames: 48 };
export interface PulseRun { /** intensity (start peak = 1) per frame and grid point */ shapes: Float64Array[]; /** full width at half maximum in units of the start width */ widths: number[] }
/** Split-step Fourier solution for soliton order N over PULSE.length dispersion lengths. */
export function pulseRun(N: number, steps = 768): PulseRun {
  const { points, span, length, frames } = PULSE;
  const dt = span / points;
  const dz = length / steps;
  const re = Float64Array.from({ length: points }, (_, i) => 1 / Math.cosh((i - points / 2) * dt));
  const im = new Float64Array(points);
  const wave = Float64Array.from({ length: points }, (_, i) => { const w = ((i < points / 2 ? i : i - points) * 2 * Math.PI) / span; return (-w * w * dz) / 2; });
  const turns = [0.5, 1].map((part) => ({ c: wave.map((w) => Math.cos(w * part) / points), s: wave.map((w) => Math.sin(w * part) / points) }));
  // dispersion over half a step, or over a whole step between two saved shapes
  const disperse = ({ c, s }: { c: Float64Array; s: Float64Array }) => {
    fft(re, im, -1);
    for (let i = 0; i < points; i += 1) { const [a, b] = [re[i], im[i]]; re[i] = a * c[i] - b * s[i]; im[i] = a * s[i] + b * c[i]; }
    fft(re, im, 1);
  };
  const run: PulseRun = { shapes: [], widths: [] };
  const save = () => { const shape = re.map((a, i) => a * a + im[i] * im[i]); run.shapes.push(shape); run.widths.push(halfWidth(shape)); };
  save();
  disperse(turns[0]);
  for (let n = 1; n <= steps; n += 1) {
    for (let i = 0; i < points; i += 1) {
      const [a, b] = [re[i], im[i]];
      const f = N * N * (a * a + b * b) * dz;
      const [c, s] = [Math.cos(f), Math.sin(f)];
      re[i] = a * c - b * s; im[i] = a * s + b * c;
    }
    const saved = n % (steps / frames) === 0;
    disperse(turns[saved ? 0 : 1]);
    if (saved) { save(); disperse(turns[0]); }
  }
  const first = run.widths[0];
  run.widths = run.widths.map((w) => w / first);
  return run;
}
/** Full width at half maximum around the highest point, in grid steps. */
function halfWidth(shape: Float64Array): number {
  let top = 0;
  shape.forEach((y, i) => { if (y > shape[top]) top = i; });
  const edge = (dir: 1 | -1) => { let i = top; while (i > 0 && i < shape.length - 1 && shape[i] > shape[top] / 2) i += dir; const [a, b] = [shape[i - dir], shape[i]]; return Math.abs(i - dir - top) + (a - shape[top] / 2) / (a - b); };
  return edge(1) + edge(-1);
}
