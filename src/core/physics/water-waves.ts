// Gravity waves on water (linear theory): dispersion, orbits, shoaling, refraction and breaking. SI units, angles in rad.
// See docs/specs/2026-12-23-water-waves-design.md for the sources.
import { STANDARD_GRAVITY } from './constants';

export const GRAVITY = STANDARD_GRAVITY;

/** Wave number k from omega^2 = g k tanh(k h), Newton's method. */
export function waveNumber(period: number, depth: number): number {
  const deep = (2 * Math.PI / period) ** 2 / GRAVITY;
  let k = deep / Math.sqrt(Math.tanh(deep * depth)); // close to the answer at every depth
  for (let i = 0; i < 12; i += 1) {
    const t = Math.tanh(k * depth);
    k -= (k * t - deep) / (t + k * depth * (1 - t * t));
  }
  return k;
}

export const wavelength = (period: number, depth: number) => (2 * Math.PI) / waveNumber(period, depth);
export const phaseSpeed = (period: number, depth: number) => wavelength(period, depth) / period;

/** Speed of the energy: c/2 in deep water, c in shallow water. */
export function groupSpeed(period: number, depth: number): number {
  const x = 2 * waveNumber(period, depth) * depth;
  return (phaseSpeed(period, depth) / 2) * (1 + (x > 50 ? 0 : x / Math.sinh(x)));
}

/** Largest height before the wave breaks (Miche): 0.142 L tanh(k h). */
export function breakingHeight(period: number, depth: number): number {
  const k = waveNumber(period, depth);
  return ((0.142 * 2 * Math.PI) / k) * Math.tanh(k * depth);
}

/** Half axes of the orbit of a water particle at height z (0 at the surface, -h at the bottom) for wave height H. */
export function orbit(height: number, period: number, depth: number, z: number): { across: number; up: number } {
  const k = waveNumber(period, depth);
  const [kz, kh] = [k * (z + depth), k * depth];
  // written with exponentials, so that deep water does not overflow
  const scale = (height / 2) * Math.exp(kz - kh) / (1 - Math.exp(-2 * kh));
  return { across: scale * (1 + Math.exp(-2 * kz)), up: scale * (1 - Math.exp(-2 * kz)) };
}

/** Example sea for the tsunami: a flat ocean floor, then an even slope up to water 10 m deep. */
export const SEA = { flat: 300e3, slope: 200e3, shore: 10 };
export const seaDepth = (x: number, ocean: number) => (x <= SEA.flat ? ocean : ocean + ((SEA.shore - ocean) * Math.min(1, (x - SEA.flat) / SEA.slope)));
export const longWaveSpeed = (depth: number) => Math.sqrt(GRAVITY * depth);

/** Time for a long wave to reach x, s (exact integral of dx / sqrt(g h)). */
export function tsunamiTime(x: number, ocean: number): number {
  if (x <= SEA.flat) return x / longWaveSpeed(ocean);
  const fall = (ocean - SEA.shore) / SEA.slope;
  return SEA.flat / longWaveSpeed(ocean) + (2 * (Math.sqrt(ocean) - Math.sqrt(seaDepth(x, ocean)))) / (fall * Math.sqrt(GRAVITY));
}

/** Green's law: height grows as depth^(-1/4). */
export const greenHeight = (height: number, ocean: number, depth: number) => height * (ocean / depth) ** 0.25;

export interface BeachPoint {
  /** Distance from the outer edge toward the beach, m. */
  x: number;
  depth: number;
  /** Phase from the outer edge, rad. */
  phase: number;
  /** Angle between the wave direction and the straight way to the beach. */
  angle: number;
  height: number;
  broken: boolean;
}

/** Example beach: the water gets shallower by 3 m every 100 m. */
export const BEACH = { length: 600, slope: 0.03, edge: 0.3 };

/** Waves that come from deep water under `angle` and run onto the beach: Snell's law, steady energy flow and the breaking limit. */
export function beachWaves(period: number, deepHeight: number, angle: number, steps = 300): BeachPoint[] {
  const omega = (2 * Math.PI) / period;
  const deepSpeed = GRAVITY / omega;
  const along = Math.sin(angle) / deepSpeed; // sin(angle) / c stays the same everywhere
  const points: BeachPoint[] = [];
  let phase = 0;
  let last = 0;
  let broken = false;
  const length = BEACH.length - BEACH.edge / BEACH.slope;
  for (let i = 0; i <= steps; i += 1) {
    const x = (length * i) / steps;
    const depth = (BEACH.length - x) * BEACH.slope;
    const k = waveNumber(period, depth);
    const local = Math.asin(Math.min(1, (along * omega) / k));
    const forward = k * Math.cos(local);
    if (i > 0) phase += ((forward + last) / 2) * (length / steps);
    last = forward;
    const free = deepHeight * Math.sqrt((deepSpeed / 2 / groupSpeed(period, depth)) * (Math.cos(angle) / Math.cos(local)));
    const limit = breakingHeight(period, depth);
    broken = broken || free > limit;
    points.push({ x, depth, phase, angle: local, height: broken ? Math.min(free, limit) : free, broken });
  }
  return points;
}
