// Dry and wet grains: heaps, flow through a hole, pressure in a silo, effective stress, liquefaction and slopes. SI units, angles in degrees.
// Sources and the list of example values: docs/specs/2026-12-28-granular-design.md.
import { STANDARD_GRAVITY as g } from './constants';

const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** Angle of repose, deg. Example values; real ones change with grain shape, moisture and method. */
export const REPOSE = { sand: 34, rice: 37, marble: 22 } as const;
export type Grain = keyof typeof REPOSE;

/** Cone with the slope of the angle of repose that holds `volume` m³. */
export function heap(volume: number, angle: number) {
  const slope = Math.tan(rad(angle));
  const radius = Math.cbrt((3 * volume) / (Math.PI * slope));
  return { radius, height: radius * slope };
}

export const BEVERLOO = { c: 0.58, k: 1.5 };
/** Below this many grain diameters the hole tends to clog and the rule is not used. */
export const CLOG = 6;

/** Volume of loose grains through a round hole, m³/s (Beverloo; the bulk density cancels). */
export const grainFlow = (hole: number, grain: number): number => BEVERLOO.c * Math.sqrt(g) * Math.max(0, hole - BEVERLOO.k * grain) ** 2.5;

/** Part of the hole that a water jet fills (contraction at a sharp edge). */
export const JET = 0.6;
const area = (diameter: number) => (Math.PI * diameter ** 2) / 4;

/** Two equal tubes, one with fine sand and one with water, emptying through equal holes. */
export function tubes(height: number, tube: number, hole: number, grain: number) {
  const volume = area(tube) * height;
  const sandFlow = grainFlow(hole, grain);
  const waterFlow = JET * area(hole) * Math.sqrt(2 * g * height);
  return { volume, sandFlow, waterFlow, sandTime: volume / sandFlow, waterTime: (2 * volume) / waterFlow };
}
/** Fraction of the height left after the fraction `s` of the emptying time. */
export const levelLeft = { sand: (s: number) => 1 - s, water: (s: number) => (1 - s) ** 2 };

/** Example grain in the silo: loose wheat. `ratio` is sideways pressure divided by downward pressure. */
export const SILO = { density: 800, ratio: 0.5 };
/** Pressure under the same depth of a liquid with the same density, Pa. */
export const liquidPressure = (depth: number): number => SILO.density * g * depth;
/** Depth at which the pressure would reach its limit if it kept its first slope, m. */
export const janssenDepth = (diameter: number, friction: number): number => diameter / (4 * friction * SILO.ratio);
/** Downward pressure in the grains at `depth`, Pa (Janssen). */
export function siloPressure(depth: number, diameter: number, friction: number): number {
  const scale = janssenDepth(diameter, friction);
  return SILO.density * g * scale * (1 - Math.exp(-depth / scale));
}

/** Example sand below the water table. */
export const SOIL = { saturated: 2000, water: 1000, moist: 1700, friction: 34, cohesion: 1000 };
/** Exponent of the pore pressure curve for clean sand. */
export const PORE_SHAPE = 0.7;

/** Share of the effective stress already taken over by the water after `n` of the `limit` cycles that liquefy the sand. */
export const poreRatio = (n: number, limit: number): number => (2 / Math.PI) * Math.asin(Math.min(1, Math.max(0, n / limit)) ** (1 / (2 * PORE_SHAPE)));

/** Stresses at `depth` m with the water table at the surface, Pa. */
export function groundStress(depth: number, ratio: number) {
  const total = SOIL.saturated * g * depth;
  const still = SOIL.water * g * depth;
  const effective = (total - still) * (1 - ratio);
  return { total, water: total - effective, effective, strength: effective * Math.tan(rad(SOIL.friction)) };
}

export type Wetness = 'dry' | 'damp' | 'soaked';
/** Factor of safety of a long slope with a sliding layer `thick` m (measured vertically). */
export function slopeSafety(angle: number, thick: number, wet: Wetness): number {
  const plain = Math.tan(rad(SOIL.friction)) / Math.tan(rad(angle));
  if (wet === 'soaked') return ((SOIL.saturated - SOIL.water) / SOIL.saturated) * plain;
  if (wet === 'damp') return plain + SOIL.cohesion / (SOIL.moist * g * thick * Math.sin(rad(angle)) * Math.cos(rad(angle)));
  return plain;
}

/** Steepest angle that still stands, deg, searched between 10° and 80°. */
export function steepest(thick: number, wet: Wetness): number {
  let [low, high] = [10, 80];
  for (let i = 0; i < 40; i += 1) {
    const middle = (low + high) / 2;
    if (slopeSafety(middle, thick, wet) >= 1) low = middle;
    else high = middle;
  }
  return low;
}
