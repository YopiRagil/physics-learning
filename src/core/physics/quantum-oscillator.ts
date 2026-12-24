// Quantum harmonic oscillator: levels, wave functions, vibrating diatomic molecules and Gaussian packets.
// Lengths are in x0 = sqrt(hbar / (m omega)), momenta in hbar / x0 and energies in h f unless a name says otherwise.
// Formulas and constants: docs/specs/2026-12-24-quantum-oscillator-design.md.
import { ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

/** Atomic mass constant, kg (CODATA 2018). */
export const ATOMIC_MASS = 1.6605390666e-27;

/** Energy of level n in units of h f. */
export const level = (n: number): number => n + 0.5;
/** Classical turning point of level n, in x0: where E = x^2 / 2. */
export const turningPoint = (n: number): number => Math.sqrt(2 * n + 1);
/** Highest level whose energy is at most `offered` (in h f); the lowest level when even that is too little. */
export const levelFor = (offered: number): number => Math.max(0, Math.floor(offered - 0.5 + 1e-9));

/** Normalised wave function of level n (real), by the stable three-term recurrence. */
export function psi(n: number, x: number): number {
  let before = 0;
  let now = Math.PI ** -0.25 * Math.exp((-x * x) / 2);
  for (let k = 1; k <= n; k += 1) [before, now] = [now, Math.sqrt(2 / k) * x * now - Math.sqrt((k - 1) / k) * before];
  return now;
}
export const chance = (n: number, x: number): number => psi(n, x) ** 2;
/** Classical chance per x0 for a swing of amplitude a (0 outside). */
export const classicalChance = (a: number, x: number): number => (Math.abs(x) < a ? 1 / (Math.PI * Math.sqrt(a * a - x * x)) : 0);

/** Chance to be found outside the classical turning points. */
export function chanceOutside(n: number): number {
  const a = turningPoint(n);
  const steps = 4000;
  let inside = 0;
  for (let i = 0; i < steps; i += 1) inside += chance(n, -a + ((i + 0.5) * 2 * a) / steps);
  return 1 - (inside * 2 * a) / steps;
}

/** Repeatable measured positions of level n, in the order they are found: [x, a second number from 0 to 1]. */
export function found(n: number, count: number): [number, number][] {
  const edge = turningPoint(n) + 3;
  const parts = 1200;
  const sums = [0];
  for (let i = 0; i < parts; i += 1) sums.push(sums[i] + chance(n, -edge + ((i + 0.5) * 2 * edge) / parts));
  let seed = 7 + n;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: count }, () => {
    const goal = random() * sums[parts];
    let [low, high] = [0, parts];
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (sums[mid] <= goal) low = mid;
      else high = mid;
    }
    return [-edge + ((low + 0.5) * 2 * edge) / parts, random()];
  });
}

export interface Molecule {
  name: string;
  /** Masses of the left and right atom, u (most common isotope, or deuterium). */
  masses: [number, number];
  /** Harmonic wavenumber omega_e, 1/cm, and equilibrium distance, pm. Source: NIST Chemistry WebBook (Huber and Herzberg). */
  wavenumber: number;
  bond: number;
  /** Do the two ends differ, so that the vibration can take up infrared light? */
  active: boolean;
}

const [H, D, C, O, CL] = [1.00782503, 2.01410178, 12, 15.99491462, 34.96885268];
export const MOLECULES: Record<string, Molecule> = {
  co: { name: 'CO', masses: [C, O], wavenumber: 2169.81, bond: 112.83, active: true },
  hcl: { name: 'HCl', masses: [H, CL], wavenumber: 2990.95, bond: 127.46, active: true },
  dcl: { name: 'DCl', masses: [D, CL], wavenumber: 2145.16, bond: 127.46, active: true },
  h2: { name: 'H₂', masses: [H, H], wavenumber: 4401.21, bond: 74.14, active: false },
  d2: { name: 'D₂', masses: [D, D], wavenumber: 3115.5, bond: 74.15, active: false },
};

/** Reduced mass, u. */
export const reducedMass = ({ masses: [a, b] }: Molecule): number => (a * b) / (a + b);
/** Vibration frequency, Hz. */
export const frequency = (m: Molecule): number => m.wavenumber * 100 * SPEED_OF_LIGHT;
/** Energy between neighbouring levels, eV. */
export const stepEnergy = (m: Molecule): number => (PLANCK_CONSTANT * frequency(m)) / ELEMENTARY_CHARGE;
/** Wavelength whose photon matches one step, micrometre. */
export const matchWavelength = (m: Molecule): number => 1e4 / m.wavenumber;
/** Stiffness of the bond, N/m: k = mu (2 pi f)^2. */
export const stiffness = (m: Molecule): number => reducedMass(m) * ATOMIC_MASS * (2 * Math.PI * frequency(m)) ** 2;
/** x0 of the molecule, pm. */
export const lengthUnit = (m: Molecule): number => 1e12 * Math.sqrt(PLANCK_CONSTANT / (4 * Math.PI ** 2 * reducedMass(m) * ATOMIC_MASS * frequency(m)));

/** Centre and spread of a state in the plane of position and momentum. */
export interface Spread {
  x: number;
  p: number;
  xx: number;
  pp: number;
  xp: number;
}
export const product = (s: Spread): number => Math.sqrt(s.xx * s.pp);

/** A complex number as [real, imaginary]. */
export type Complex = [number, number];
const turnBy = (size: number, angle: number): Complex => [size * Math.cos(angle), size * Math.sin(angle)];

/** One level; its phase turns, its chances stay. `t` is the phase omega t. */
export const pureWave = (n: number, x: number, t: number): Complex => turnBy(psi(n, x), -level(n) * t);
export const pureSpread = (n: number): Spread => ({ x: 0, p: 0, xx: level(n), pp: level(n), xp: 0 });

/** Equal mixture of the levels n and n + 1. */
export function pairWave(n: number, x: number, t: number): Complex {
  const a = pureWave(n, x, t);
  const b = pureWave(n + 1, x, t);
  return [(a[0] + b[0]) / Math.SQRT2, (a[1] + b[1]) / Math.SQRT2];
}
export function pairSpread(n: number, t: number): Spread {
  const x = Math.sqrt((n + 1) / 2) * Math.cos(t);
  const p = -Math.sqrt((n + 1) / 2) * Math.sin(t);
  return { x, p, xx: n + 1 - x * x, pp: n + 1 - p * p, xp: -x * p };
}

/** Gaussian packet let go at `start` with `width` times the ground state spread; width 1 is a coherent state. */
export function packetWave(start: number, width: number, x: number, t: number): Complex {
  const a = 1 / width ** 2;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  const size = c * c + a * a * s * s;
  // A = (a cos t + i sin t) / (cos t + i a sin t)
  const [re, im] = [a / size, (c * s * (1 - a * a)) / size];
  const [centre, momentum] = [start * c, -start * s];
  const u = x - centre;
  const turn = t + Math.atan2((a - 1) * s * c, c * c + a * s * s);
  return turnBy((re / Math.PI) ** 0.25 * Math.exp((-re * u * u) / 2), (-im * u * u) / 2 + momentum * x - (momentum * centre) / 2 - turn / 2);
}
export function packetSpread(start: number, width: number, t: number): Spread {
  const [c, s] = [Math.cos(t), Math.sin(t)];
  const [x0, p0] = [width ** 2 / 2, 1 / (2 * width ** 2)];
  return { x: start * c, p: -start * s, xx: x0 * c * c + p0 * s * s, pp: p0 * c * c + x0 * s * s, xp: (p0 - x0) * s * c };
}
/** Mean energy of the packet, in h f. */
export const packetEnergy = (start: number, width: number): number => start ** 2 / 2 + (width ** 2 + 1 / width ** 2) / 4;
/** Chance of level n in a coherent state (Poisson) let go at `start`. */
export function coherentShare(start: number, n: number): number {
  const mean = start ** 2 / 2;
  let share = Math.exp(-mean);
  for (let k = 1; k <= n; k += 1) share *= mean / k;
  return share;
}

/** Wigner function (a map over position and momentum) of level n: a ring-shaped wave that can be negative. */
export function levelMap(n: number, x: number, p: number): number {
  const r2 = x * x + p * p;
  const u = 2 * r2;
  let before = 0;
  let laguerre = 1;
  for (let k = 0; k < n; k += 1) [before, laguerre] = [laguerre, ((2 * k + 1 - u) * laguerre - k * before) / (k + 1)];
  return ((n % 2 ? -1 : 1) / Math.PI) * Math.exp(-r2) * laguerre;
}
/** Wigner function of a pure Gaussian packet: one hill around its centre. */
export function packetMap(s: Spread, x: number, p: number): number {
  const [u, w] = [x - s.x, p - s.p];
  const det = s.xx * s.pp - s.xp * s.xp; // 1/4 for every pure packet
  return Math.exp(-(s.pp * u * u - 2 * s.xp * u * w + s.xx * w * w) / (2 * det)) / (2 * Math.PI * Math.sqrt(det));
}
/** Chance of level n in the packet let go at `start` with the given width; it stays the same during the swing. */
export function packetShare(start: number, width: number, n: number): number {
  let sum = 0;
  const h = 0.02;
  for (let x = -12; x <= 12; x += h) sum += psi(n, x) * packetWave(start, width, x, 0)[0] * h;
  return sum * sum;
}
