// Identical particles: filling rules of fermions, bosons and classical particles, the electron gas in metals and Bose-Einstein
// condensation of an ideal gas. Sources and example values: docs/specs/2026-12-30-quantum-gases-design.md.
import { BOLTZMANN_CONSTANT as K, ELECTRON_MASS, ELEMENTARY_CHARGE, PLANCK_CONSTANT as H } from './constants';

const HBAR = H / (2 * Math.PI);
export type Kind = 'fermion' | 'boson' | 'classical';

// --- The theatre: row r (0 is the front) has r + 1 seats and energy r steps, like a two-dimensional harmonic trap. ---
export const ROWS = 8;
export interface Seat { row: number; place: number }
export const SEATS: Seat[] = Array.from({ length: ROWS }, (_, row) => Array.from({ length: row + 1 }, (_, place) => ({ row, place }))).flat();

const choose = (n: number, k: number): number => { let c = 1; for (let i = 1; i <= k; i += 1) c = (c * (n - k + i)) / i; return k > n ? 0 : c; };
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));
/** Ways to put `count` particles on the `seats` seats of one row. Classical: labelled particles, divided by count!. */
const ways = (kind: Kind, seats: number, count: number): number =>
  kind === 'fermion' ? choose(seats, count) : kind === 'boson' ? choose(seats + count - 1, count) : seats ** count / factorial(count);

/** Exact mean number per row for a fixed number of particles; `heat` is kT in row steps. */
export function rowMeans(kind: Kind, count: number, heat: number): number[] {
  if (heat <= 0) return groundRows(kind, count);
  const weight = (row: number, c: number) => ways(kind, row + 1, c) * Math.exp((-row * c) / heat);
  const add = (table: number[], row: number) => table.map((_, n) => { let s = 0; for (let c = 0; c <= n; c += 1) s += table[n - c] * weight(row, c); return s; });
  const empty: number[] = Array.from({ length: count + 1 }, (_, n) => (n === 0 ? 1 : 0));
  const before = [empty];
  for (let r = 0; r < ROWS; r += 1) before.push(add(before[r], r));
  const after: number[][] = Array.from({ length: ROWS + 1 }, () => empty);
  for (let r = ROWS - 1; r >= 0; r -= 1) after[r] = add(after[r + 1], r);
  const all = before[ROWS][count];
  return Array.from({ length: ROWS }, (_, r) => {
    let mean = 0;
    for (let c = 1; c <= count; c += 1) {
      let rest = 0;
      for (let n = 0; n <= count - c; n += 1) rest += before[r][n] * after[r + 1][count - c - n];
      mean += c * weight(r, c) * rest;
    }
    return mean / all;
  });
}
export function groundRows(kind: Kind, count: number): number[] {
  let left = count;
  return Array.from({ length: ROWS }, (_, r) => { const n = Math.min(left, kind === 'fermion' ? r + 1 : r === 0 ? left : 0); left -= n; return n; });
}
export const meanRow = (rows: number[]): number => rows.reduce((s, n, r) => s + n * r, 0) / rows.reduce((s, n) => s + n, 0);

/**
 * Metropolis moves with a fixed seed. Entry t of the result holds the seat index of every particle after t rounds. A boson move from
 * a seat with n to one with m particles carries the factor (m + 1)/n, which makes every occupation pattern count once.
 */
export function seatStory(kind: Kind, count: number, heat: number, rounds: number, tries: (round: number) => number): number[][] {
  let seed = 20261 + count;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const filled = SEATS.map(() => 0);
  const at = Array.from({ length: count }, () => {
    let s = Math.floor(random() * SEATS.length);
    while (kind === 'fermion' && filled[s]) s = (s + 1) % SEATS.length;
    filled[s] += 1;
    return s;
  });
  const story = [at.slice()];
  for (let t = 0; t < rounds; t += 1) {
    for (let k = 0; k < tries(t); k += 1) {
      const who = Math.floor(random() * count);
      const to = Math.floor(random() * SEATS.length);
      const luck = random();
      const from = at[who];
      if (to === from || (kind === 'fermion' && filled[to])) continue;
      const rise = SEATS[to].row - SEATS[from].row;
      const thermal = heat > 0 ? Math.exp(-rise / heat) : rise > 0 ? 0 : 1;
      if (luck >= thermal * (kind === 'boson' ? (filled[to] + 1) / filled[from] : 1)) continue;
      filled[from] -= 1;
      filled[to] += 1;
      at[who] = to;
    }
    story.push(at.slice());
  }
  return story;
}

// --- Electrons in a metal ---
export type MetalName = 'copper' | 'sodium' | 'aluminium';
/** Free electron densities from Ashcroft and Mermin (via HyperPhysics); melting points in K are common table values. */
export const FREE: Record<MetalName, { name: string; density: number; melts: number }> = {
  copper: { name: 'Tembaga', density: 8.47e28, melts: 1358 },
  sodium: { name: 'Natrium', density: 2.65e28, melts: 371 },
  aluminium: { name: 'Aluminium', density: 18.1e28, melts: 933 },
};
export const fermiEnergy = (density: number): number => ((HBAR ** 2 / (2 * ELECTRON_MASS)) * (3 * Math.PI ** 2 * density) ** (2 / 3)) / ELEMENTARY_CHARGE; // eV
export const thermalEv = (kelvin: number): number => (K * kelvin) / ELEMENTARY_CHARGE;
export const fermiSpeed = (ev: number): number => Math.sqrt((2 * ev * ELEMENTARY_CHARGE) / ELECTRON_MASS);

function simpson(f: (x: number) => number, a: number, b: number, n = 400): number {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i += 1) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
function solve(f: (x: number) => number, low: number, high: number): number {
  for (let i = 0; i < 60; i += 1) { const mid = (low + high) / 2; if (f(mid) < 0) low = mid; else high = mid; }
  return (low + high) / 2;
}
/** Occupancy at y = (E - mu)/kT. */
export const fermi = (y: number): number => (y > 0 ? Math.exp(-y) / (1 + Math.exp(-y)) : 1 / (1 + Math.exp(y)));
export const bose = (y: number): number => 1 / Math.expm1(y);

/** Chemical potential in eV that keeps the number of electrons fixed. */
export function chemicalPotential(ef: number, kt: number): number {
  const t = kt / ef;
  if (t < 0.03) return ef * (1 - (Math.PI ** 2 / 12) * t ** 2 - (Math.PI ** 4 / 80) * t ** 4);
  const need = (2 / 3) * ef ** 1.5;
  return solve((mu) => simpson((u) => 2 * u * u * fermi((u * u - mu) / kt), 0, Math.sqrt(Math.max(mu, 0) + 40 * kt)) - need, -20 * kt, ef);
}
/** Part of the electrons above the Fermi energy. */
export const liftedShare = (ef: number, kt: number, mu: number): number => (1.5 * simpson((e) => Math.sqrt(e) * fermi((e - mu) / kt), ef, ef + 40 * kt)) / ef ** 1.5;
/** Electron heat capacity divided by the classical 3/2 k per electron (low temperature form). */
export const heatShare = (ef: number, kt: number): number => ((Math.PI ** 2 / 2) * (kt / ef)) / 1.5;

// --- Uniform gas: the same number of particles under three rules. alpha = -mu/kT ---
export const ZETA_3_2 = 2.6123753487;
export const ZETA_3 = 1.2020569032;
/** Polylogarithm g_s(e^-alpha) for s = 3/2, with the expansion about alpha = 0 where the plain sum is slow. */
export function boseThreeHalves(alpha: number): number {
  if (alpha >= 1) { let s = 0; for (let k = 1; k <= 40; k += 1) s += Math.exp(-alpha * k) / k ** 1.5; return s; }
  const z = [ZETA_3_2, -1.4603545088, -0.2078862249, -0.0254852019, 0.0085169287, 0.0044410111];
  let s = -2 * Math.sqrt(Math.PI * alpha);
  let power = 1;
  z.forEach((value, k) => { s += value * power; power *= -alpha / (k + 1); });
  return s;
}
const fermiThreeHalves = (alpha: number): number => (4 / Math.sqrt(Math.PI)) * simpson((u) => u * u * fermi(u * u + alpha), 0, Math.sqrt(40 + Math.max(0, -alpha)));
/** alpha for each rule at the given n lambda^3 (below 2.612 for bosons). One spin state. */
export function alphas(crowding: number): Record<Kind, number> {
  return { classical: -Math.log(crowding), boson: solve((a) => crowding - boseThreeHalves(a), 0, 12), fermion: solve((a) => crowding - fermiThreeHalves(a), -12, 12) };
}
export const occupancy = (kind: Kind, x: number, alpha: number): number => (kind === 'fermion' ? fermi(x + alpha) : kind === 'boson' ? bose(x + alpha) : Math.exp(-x - alpha));

// --- Condensation of rubidium-87 ---
export const RUBIDIUM = 86.909180527 * 1.6605390666e-27; // kg
export const waveLength = (kelvin: number): number => H / Math.sqrt(2 * Math.PI * RUBIDIUM * K * kelvin);
/** Critical temperature of a uniform gas, density in m^-3. */
export const criticalUniform = (density: number): number => (H ** 2 / (2 * Math.PI * RUBIDIUM * K)) * (density / ZETA_3_2) ** (2 / 3);
/** Critical temperature in a harmonic trap with mean frequency f in Hz. */
export const criticalTrap = (atoms: number, frequency: number): number => (H * frequency * (atoms / ZETA_3) ** (1 / 3)) / K;
export const condensed = (ratio: number, power: number): number => (ratio >= 1 ? 0 : 1 - ratio ** power);

const poly = (s: number, z: number, terms: number): number => { let sum = 0; let p = 1; for (let k = 1; k <= terms; k += 1) { p *= z; sum += p / k ** s; } return sum; };
/** Spread of the thermal velocities, m/s. */
export const thermalSpeed = (kelvin: number): number => Math.sqrt((K * kelvin) / RUBIDIUM);
/** Velocity picture of a trapped gas seen from one side: parts per (mm/s)^2 at speed v (mm/s). `blur` is the drawn width of the peak. */
export function velocityPicture(ratio: number, kelvin: number, blur: number): (v: number) => number {
  const share = condensed(ratio, 3);
  const fugacity = ratio <= 1 ? 1 : solve((z) => poly(3, z, 80) - ZETA_3 / ratio ** 3, 0, 1);
  const wide = (thermalSpeed(kelvin) * 1e3) ** 2;
  const total = poly(3, fugacity, 80);
  return (v) => ((1 - share) * poly(2, fugacity * Math.exp((-v * v) / (2 * wide)), 60)) / (2 * Math.PI * wide * total) + (share * Math.exp((-v * v) / (2 * blur * blur))) / (2 * Math.PI * blur * blur);
}
