// Bows and slingshots: energy stored while drawing, the share that reaches the arrow, and the draw curves of three bow types. SI units.
import { STANDARD_GRAVITY as g } from './constants';

/** Share of the stored energy that reaches the projectile in the simplest level (example value). */
export const SIMPLE_EFFICIENCY = 0.7;
export const TARGET_DISTANCE = 10; // m
export const LAUNCH_HEIGHT = 1.4; // m

/** Energy (J) stored in a spring-like bow or band: the force grows evenly from 0 to `stiffness` × `draw`. */
export const springEnergy = (stiffness: number, draw: number) => 0.5 * stiffness * draw * draw;

/** Speed (m/s) of a mass (kg) that holds this kinetic energy (J). */
export const speedOf = (energy: number, mass: number) => Math.sqrt((2 * energy) / mass);

/** Level throw without air drag: time (s) and drop (m) when it has covered `distance`, or null when it lands first. */
export function flight(speed: number, distance = TARGET_DISTANCE, height = LAUNCH_HEIGHT) {
  const time = distance / speed;
  const drop = 0.5 * g * time * time;
  const landing = speed * Math.sqrt((2 * height) / g);
  return { time, drop, landing, arrives: drop < height };
}

/** The moving limbs and string act like extra mass that travels with the arrow (the "virtual mass"). */
export const efficiency = (arrow: number, limbs: number) => arrow / (arrow + limbs);

export type BowKind = 'long' | 'recurve' | 'compound';

/** Virtual mass of each kind (kg), example values. */
export const LIMB_MASS: Record<BowKind, number> = { long: 0.012, recurve: 0.008, compound: 0.005 };

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Draw force divided by the peak force at the fraction `u` (0–1) of the full draw. Shapes are examples. `letOff` is a fraction. */
export function drawShape(kind: BowKind, u: number, letOff: number): number {
  if (kind === 'long') return 0.85 * u + 0.15 * u ** 3; // rises faster near full draw ("stacking")
  if (kind === 'recurve') return 1.25 * u - 0.25 * u * u; // fuller at the start
  if (u < 0.25) return smooth(u / 0.25);
  if (u < 0.7) return 1;
  return 1 - letOff * smooth((u - 0.7) / 0.3);
}

/** Area under drawShape from 0 to `u`, by Simpson's rule; multiply by peak force × full draw for joules. */
export function drawArea(kind: BowKind, u: number, letOff: number): number {
  const n = 200;
  const h = u / n;
  let sum = drawShape(kind, 0, letOff) + drawShape(kind, u, letOff);
  for (let i = 1; i < n; i += 1) sum += (i % 2 ? 4 : 2) * drawShape(kind, i * h, letOff);
  return (sum * h) / 3;
}

export interface StrokeState {
  /** Remaining draw as a fraction of the full draw. */
  u: number;
  speed: number;
}

/** The release from full draw, sampled at `count` equal time steps: the string pulls `mass` with `peak` × drawShape. */
export function powerStroke(kind: BowKind, peak: number, draw: number, letOff: number, mass: number, count = 60) {
  const states: StrokeState[] = [{ u: 1, speed: 0 }];
  const dt = 1e-5;
  let [u, speed, time] = [1, 0, 0];
  const push = (at: number) => (peak * drawShape(kind, Math.max(0, at), letOff)) / mass;
  while (u > 0 && time < 0.2) {
    const middle = speed + (push(u) * dt) / 2;
    u -= (middle * dt) / draw;
    speed = middle + (push(u) * dt) / 2;
    time += dt;
    states.push({ u: Math.max(0, u), speed });
  }
  const last = states.length - 1;
  return { time, states: Array.from({ length: count + 1 }, (_, i) => states[Math.round((i / count) * last)]) };
}
