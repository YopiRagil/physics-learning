// Hydrogen orbitals: radial and (real) angular wave functions, probabilities, repeatable samples of |psi|^2, and the beat
// between two states. Lengths in Bohr radii a0, energies in eV, times in fs. No spin, no fine structure.
// Sources: docs/specs/2026-12-24-hydrogen-orbitals-design.md.
import { ELEMENTARY_CHARGE, HYDROGEN_IONIZATION_EV, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';
import { BOHR_RADIUS, HC_EV_NM } from './atom';

/** Bohr radius in pm. */
export const A0_PM = BOHR_RADIUS * 1e12;

export interface State {
  n: number;
  l: number;
  /** Real orbitals: m > 0 uses cos(m phi), m < 0 uses sin(|m| phi). */
  m: number;
}

const factorial = (k: number): number => (k <= 1 ? 1 : k * factorial(k - 1));

/** Nearest allowed state: l <= n - 1 and |m| <= l. */
export function allowed({ n, l, m }: State): State {
  const L = Math.min(l, n - 1);
  return { n, l: L, m: Math.max(-L, Math.min(L, m)) };
}

/** Generalised Laguerre polynomial L_k^a(x). */
function laguerre(k: number, a: number, x: number): number {
  let [previous, value] = [0, 1];
  for (let i = 0; i < k; i += 1) [previous, value] = [value, ((2 * i + 1 + a - x) * value - (i + a) * previous) / (i + 1)];
  return value;
}

/** Radial wave function R_nl(r), a0^(-3/2). */
export function radial(n: number, l: number, r: number): number {
  const rho = (2 * r) / n;
  return Math.sqrt((2 / n) ** 3 * (factorial(n - l - 1) / (2 * n * factorial(n + l)))) * Math.exp(-rho / 2) * rho ** l * laguerre(n - l - 1, 2 * l + 1, rho);
}

/** Chance per a0 of finding the electron at distance r: r^2 R^2. */
export const radialChance = (n: number, l: number, r: number): number => (r * radial(n, l, r)) ** 2;

/** Associated Legendre function P_l^m(x) for m >= 0, without the (-1)^m sign. */
function legendre(l: number, m: number, x: number): number {
  let value = 1;
  for (let k = 1; k <= m; k += 1) value *= (2 * k - 1) * Math.sqrt(1 - x * x);
  let previous = 0;
  for (let k = m; k < l; k += 1) [previous, value] = [value, ((2 * k + 1) * x * value - (k + m) * previous) / (k + 1 - m)];
  return value;
}

/** Real spherical harmonic; `c` is the cosine of the angle to the axis. */
export function angular(l: number, m: number, c: number, phi: number): number {
  const k = Math.abs(m);
  const scale = Math.sqrt((((2 * l + 1) / (4 * Math.PI)) * factorial(l - k)) / factorial(l + k)) * (k ? Math.SQRT2 : 1);
  return scale * legendre(l, k, c) * (m >= 0 ? Math.cos(k * phi) : Math.sin(k * phi));
}

export const psi = (s: State, r: number, c: number, phi: number): number => radial(s.n, s.l, r) * angular(s.l, s.m, c, phi);

export const energy = (n: number): number => -HYDROGEN_IONIZATION_EV / n ** 2;
/** Mean distance from the nucleus, a0. */
export const meanRadius = (n: number, l: number): number => (3 * n * n - l * (l + 1)) / 2;
/** Number of states with this n, both spin directions counted. */
export const statesIn = (n: number): number => 2 * n * n;
export const radialNodes = (s: State): number => s.n - s.l - 1;

/** Farthest distance kept in the tables, a0. */
const reach = (n: number): number => 2 * n * n + 10 * n;
const STEPS = 2400;

/** Running total of the radial chance on an even grid. */
function cumulative(n: number, l: number): number[] {
  const h = reach(n) / STEPS;
  const out = [0];
  for (let i = 1; i <= STEPS; i += 1) out.push(out[i - 1] + (h / 2) * (radialChance(n, l, (i - 1) * h) + radialChance(n, l, i * h)));
  return out;
}
const tables = new Map<string, number[]>();
export function table(n: number, l: number): number[] {
  const key = `${n},${l}`;
  if (!tables.has(key)) tables.set(key, cumulative(n, l));
  return tables.get(key) as number[];
}

/** Chance of finding the electron within distance r. */
export function chanceWithin(n: number, l: number, r: number): number {
  const at = Math.min(STEPS, (r / reach(n)) * STEPS);
  const i = Math.min(STEPS - 1, Math.floor(at));
  const t = table(n, l);
  return t[i] + (at - i) * (t[i + 1] - t[i]);
}

/** Distance within which the electron is found with chance `share`. */
export function radiusFor(n: number, l: number, share: number): number {
  const t = table(n, l);
  let [low, high] = [0, STEPS];
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (t[mid] < share) low = mid;
    else high = mid;
  }
  return ((low + (share - t[low]) / Math.max(1e-12, t[high] - t[low])) * reach(n)) / STEPS;
}

/** Places where f changes sign between a and b. */
function zeros(f: (x: number) => number, a: number, b: number, parts = 2000): number[] {
  const out: number[] = [];
  for (let i = 0; i < parts; i += 1) {
    let [x0, x1] = [a + ((b - a) * (i + 0.37)) / parts, a + ((b - a) * (i + 1.37)) / parts];
    if (x1 >= b || f(x0) * f(x1) >= 0) continue;
    for (let k = 0; k < 40; k += 1) {
      const mid = (x0 + x1) / 2;
      if (f(x0) * f(mid) <= 0) x1 = mid;
      else x0 = mid;
    }
    out.push((x0 + x1) / 2);
  }
  return out;
}
/** Radii of the empty spheres, a0. */
export const nodeRadii = (n: number, l: number): number[] => zeros((r) => radial(n, l, r) * Math.exp(r / n), 0, reach(n) * 0.9);
/** Cosines of the empty cones (0 is the flat plane through the nucleus). */
export const nodeCosines = (l: number, m: number): number[] => zeros((c) => legendre(l, Math.abs(m), c), -1, 1);

/** Distance where the radial chance is largest, a0. */
export function likeliestRadius(n: number, l: number): number {
  let best = 0;
  for (let r = 0; r < reach(n); r += 0.005) if (radialChance(n, l, r) > radialChance(n, l, best)) best = r;
  return best;
}

/** Repeatable random number between 0 and 1. */
export function draws(i: number, series: number): number {
  let t = (i * 0x9e3779b1 + series * 0x85ebca6b + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export interface Found {
  /** Position in a0; the quantum axis is y (up). */
  p: [number, number, number];
  r: number;
  c: number;
  phi: number;
  /** Sign of the wave function there. */
  sign: 1 | -1;
}

/** The i-th measured position for a state, drawn from the true |psi|^2. */
export function find(s: State, i: number): Found {
  const r = radiusFor(s.n, s.l, draws(i, 1) * 0.9999);
  // (2l + 1) / 4pi * 2 is above the largest value of a real spherical harmonic squared
  const top = (2 * (2 * s.l + 1)) / (4 * Math.PI);
  let c = 0;
  let phi = 0;
  for (let k = 0; k < 200; k += 1) {
    c = 2 * draws(i, 10 + 3 * k) - 1;
    phi = 2 * Math.PI * draws(i, 11 + 3 * k);
    if (draws(i, 12 + 3 * k) * top < angular(s.l, s.m, c, phi) ** 2) break;
  }
  const side = r * Math.sqrt(1 - c * c);
  return { p: [side * Math.cos(phi), r * c, side * Math.sin(phi)], r, c, phi, sign: psi(s, r, c, phi) < 0 ? -1 : 1 };
}

const clouds = new Map<string, Found[]>();
/** First `count` measured positions, kept between frames. */
export function cloud(s: State, count: number): Found[] {
  const key = `${s.n},${s.l},${s.m}`;
  const points = clouds.get(key) ?? [];
  while (points.length < count) points.push(find(s, points.length));
  clouds.set(key, points);
  return points;
}

// ---- two states at once: psi = sqrt(1 - p) psi_1s + sqrt(p) psi_other

export const GROUND: State = { n: 1, l: 0, m: 0 };

/** Integral of f(r) R1 R2 r^2 dr. */
function overlap(a: State, b: State, power: number): number {
  const h = 0.01;
  let sum = 0;
  for (let r = h; r < reach(Math.max(a.n, b.n)); r += h) sum += radial(a.n, a.l, r) * radial(b.n, b.l, r) * r ** (2 + power) * h;
  return sum;
}
/** <1s| z |other>, a0: only l = 1, m = 0 gives anything (angular part 1/sqrt 3). */
export const dipole = (other: State): number => (other.l === 1 && other.m === 0 ? overlap(GROUND, other, 1) / Math.sqrt(3) : 0);

export const gap = (other: State): number => energy(other.n) - energy(1); // eV
/** Period of the beat, fs. */
export const beatPeriod = (other: State): number => (PLANCK_CONSTANT / (gap(other) * ELEMENTARY_CHARGE)) * 1e15;
export const photonNm = (other: State): number => HC_EV_NM / gap(other);
/** Mean height of the cloud, a0, `turn` in periods. */
export const meanHeight = (other: State, share: number, turn: number): number => 2 * Math.sqrt(share * (1 - share)) * dipole(other) * Math.cos(2 * Math.PI * turn);
/** Mean distance from the nucleus; states with the same l also swing in size. */
export const mixedRadius = (other: State, share: number, turn: number): number =>
  (1 - share) * meanRadius(1, 0) + share * meanRadius(other.n, other.l) + (other.l === 0 ? 2 * Math.sqrt(share * (1 - share)) * overlap(GROUND, other, 1) * Math.cos(2 * Math.PI * turn) : 0);

const FINE_STRUCTURE = 0.0072973525693; // CODATA 2018
/** Mean life of a state that can only fall to 1s by one photon, ns (A = 4 alpha omega^3 |<r>|^2 / 3c^2). */
export function lifetime(other: State): number {
  const omega = (2 * Math.PI) / (beatPeriod(other) * 1e-15);
  return 1e9 / ((4 * FINE_STRUCTURE * omega ** 3 * (dipole(other) * BOHR_RADIUS) ** 2) / (3 * SPEED_OF_LIGHT ** 2));
}

export interface Candidate extends Found {
  /** Shown while threshold < swing * cos(2 pi turn): this keeps the shown points distributed as |psi(t)|^2. */
  threshold: number;
  swing: number;
}

/** Points for the mixed state. Drawn from the mean of both clouds, then thinned by the beat; on average half are shown. */
export function candidates(other: State, share: number, count: number): Candidate[] {
  return Array.from({ length: count }, (_, i) => {
    const f = find(draws(i, 5) < share ? other : GROUND, i);
    const [a, b] = [psi(GROUND, f.r, f.c, f.phi), psi(other, f.r, f.c, f.phi)];
    const mean = (1 - share) * a * a + share * b * b;
    return { ...f, threshold: 2 * draws(i, 6) - 1, swing: (2 * Math.sqrt(share * (1 - share)) * a * b) / mean };
  });
}
export const shown = (q: Candidate, turn: number): boolean => q.threshold < q.swing * Math.cos(2 * Math.PI * turn);
