/** Dams and hydroelectric plants: water pressure on the wall, power of the falling water, and stability of a gravity dam. */
import { STANDARD_GRAVITY as G } from './constants';

export const WATER = 1000; // kg/m³
export const CONCRETE = 2400; // kg/m³, example
export const EFFICIENCY = 0.9; // turbine and generator together, example
export const PIPE_FRICTION = 0.015; // Darcy friction factor, example
export const HOME_POWER = 200; // W, average use of one home, example
export const DAM_HEIGHT = 50; // m, dam of the stability level
export const ROCK_FRICTION = 0.7; // concrete on rock, example

/** Gauge pressure in Pa at a depth in m. */
export const waterPressure = (depth: number) => WATER * G * Math.max(0, depth);

/** Ideal jet from a hole: speed in m/s and distance in m at which it reaches the ground. */
export function jet(depth: number, height: number) {
  const speed = Math.sqrt(2 * G * Math.max(0, depth));
  return { speed, range: speed * Math.sqrt((2 * height) / G) };
}

/** Plant with a penstock twice as long as the head; head in m, flow in m³/s, pipe diameter in m. */
export function plant(head: number, flow: number, diameter: number) {
  const speed = flow / ((Math.PI * diameter ** 2) / 4);
  const loss = ((PIPE_FRICTION * 2 * head) / diameter) * (speed ** 2 / (2 * G));
  const ideal = EFFICIENCY * WATER * G * flow * head;
  const power = EFFICIENCY * WATER * G * flow * (head - loss);
  return { speed, loss, ideal, power, homes: power / HOME_POWER };
}

/** Turbine types with the range of heads in m in which they are used. */
export const TURBINES = [
  { name: 'Kaplan', min: 2, max: 70 },
  { name: 'Francis', min: 10, max: 300 },
  { name: 'Pelton', min: 80, max: 1600 },
];
export const turbinesFor = (head: number) => TURBINES.filter((t) => head >= t.min && head <= t.max).map((t) => t.name);

/**
 * Triangular gravity dam with a vertical upstream face, per metre of width. Water height and base in m;
 * `uplift` is the part of the full triangular uplift that is left (0 to 1). Forces in N, moments about the toe in N·m.
 */
export function stability(water: number, base: number, uplift: number) {
  const thrust = 0.5 * WATER * G * water ** 2;
  const weight = 0.5 * CONCRETE * G * base * DAM_HEIGHT;
  const lift = 0.5 * uplift * WATER * G * water * base;
  const holding = (weight * 2 * base) / 3;
  const tipping = (thrust * water) / 3 + (lift * 2 * base) / 3;
  return {
    thrust,
    weight,
    lift,
    holding,
    tipping,
    overturn: tipping === 0 ? Infinity : holding / tipping,
    slide: thrust === 0 ? Infinity : (ROCK_FRICTION * (weight - lift)) / thrust,
    /** Distance in m from the toe at which the net force crosses the base. */
    foot: (holding - tipping) / (weight - lift),
  };
}

/** Lowest water height in m, up to `water`, at which the dam slides or tips; null when it holds. */
export function failure(water: number, base: number, uplift: number, keyed: boolean): { level: number; mode: 'slide' | 'tip' } | null {
  for (let level = 0.1; level <= water + 1e-9; level += 0.1) {
    const s = stability(level, base, uplift);
    if (!keyed && s.slide < 1) return { level, mode: 'slide' };
    if (s.overturn < 1) return { level, mode: 'tip' };
  }
  return null;
}
