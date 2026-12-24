// Spin and the Stern-Gerlach experiment: deflection of silver atoms, the image on the plate, and magnets in a row.
// Sources: docs/specs/2026-12-24-spin-design.md.
import { BOLTZMANN_CONSTANT } from './constants';
import { BOHR_MAGNETON, chanceAlong, SILVER_MASS } from './qubit';

export { BOHR_MAGNETON, chanceAlong, SILVER_MASS };

/** Repeatable random number between 0 and 1 for atom `i`, so every run shows the same atoms. */
export function draws(i: number, series: number): number {
  let t = (i * 0x9e3779b1 + series * 0x85ebca6b + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Typical speed of an atom from an oven, sqrt(3kT/m), m/s. */
export const ovenSpeed = (temperature: number): number => Math.sqrt((3 * BOLTZMANN_CONSTANT * temperature) / SILVER_MASS);

export interface Setup {
  gradient: number; // T/m
  length: number; // m, inside the magnet
  drift: number; // m, from the magnet to the plate
}

/** Force on an atom whose moment along the field is `share` Bohr magnetons, N. */
export const force = (gradient: number, share = 1): number => share * BOHR_MAGNETON * gradient;

/** Height of an atom at distance `x` from the start of the magnet, m: a parabola inside, a straight line behind it. */
export function height({ gradient, length }: Setup, speed: number, x: number, share = 1): number {
  const bend = force(gradient, share) / (SILVER_MASS * speed * speed);
  return x <= length ? (bend * x * x) / 2 : bend * length * (x - length / 2);
}

/** Deflection on the plate, m. */
export const deflection = (setup: Setup, speed: number, share = 1): number => height(setup, speed, setup.length + setup.drift, share);

/** Speed of atom `i` in a beam that leaks out of an oven (flux weighted, density v^3 exp(-mv^2/2kT)), m/s. */
export function beamSpeed(i: number, temperature: number): number {
  const energy = -Math.log(Math.max(1e-9, draws(i, 3)) * Math.max(1e-9, draws(i, 4))); // mv^2/2kT
  return Math.sqrt((2 * BOLTZMANN_CONSTANT * temperature * energy) / SILVER_MASS);
}

/** Moment along the field in Bohr magnetons: silver gives +1 or -1, a small classical magnet any value in between. */
export const share = (i: number, kind: 'silver' | 'classical'): number => (kind === 'silver' ? (draws(i, 1) < 0.5 ? 1 : -1) : 2 * draws(i, 1) - 1);

/** Plate right behind the example magnet. The beam is a flat strip; its ends (|s| near 1) miss the sharp part of the field. */
export const PLATE: Setup = { gradient: 1000, length: 0.035, drift: 0 };
export const PLATE_SPEED = 550; // m/s
const SLIT = 1.2e-5; // m, half height of the strip
export const stripGradient = (s: number): number => Math.max(0, 1 - s * s);
/** Where atom `i` lands: s along the strip (-1..1) and height in m. `strength` 0..1 is the magnet setting. */
export function landing(i: number, kind: 'silver' | 'classical', strength: number): { s: number; z: number; share: number } {
  const s = 2 * draws(i, 2) - 1;
  const part = share(i, kind);
  return { s, share: part, z: deflection(PLATE, PLATE_SPEED, part) * strength * stripGradient(s) + SLIT * (2 * draws(i, 5) - 1) };
}

/** Rim speed a solid ball would need to have the electron's spin hbar/2, m/s. */
export const rimSpeed = (radius: number): number => 1.054571817e-34 / 2 / (0.4 * 9.1093837e-31 * radius);

/** What happens to the two beams behind magnet 2. */
export type Middle = 'plus' | 'minus' | 'join' | 'seen';
const RAD = Math.PI / 180;

/** Chances for an atom that left magnet 1 "up": passing magnet 2, then along / against magnet 3 (directions in degrees). */
export function chain(middle: Middle, second: number, third: number): { pass: number; along: number; against: number } {
  const plus = chanceAlong(second * RAD);
  const near = chanceAlong((third - second) * RAD);
  if (middle === 'join') return { pass: 1, along: chanceAlong(third * RAD), against: 1 - chanceAlong(third * RAD) };
  if (middle === 'seen') {
    const along = plus * near + (1 - plus) * (1 - near);
    return { pass: 1, along, against: 1 - along };
  }
  const pass = middle === 'plus' ? plus : 1 - plus;
  const along = pass * (middle === 'plus' ? near : 1 - near);
  return { pass, along, against: pass - along };
}

/** Results of atom `i`: at magnet 2 (0 when nobody can know) and at magnet 3 (0 when it was stopped). */
export function follow(i: number, middle: Middle, second: number, third: number): { two: 1 | -1 | 0; three: 1 | -1 | 0 } {
  if (middle === 'join') return { two: 0, three: draws(i, 7) < chanceAlong(third * RAD) ? 1 : -1 };
  const two = draws(i, 6) < chanceAlong(second * RAD) ? 1 : -1;
  if ((middle === 'plus' && two < 0) || (middle === 'minus' && two > 0)) return { two, three: 0 };
  const near = chanceAlong((third - second) * RAD);
  return { two, three: draws(i, 7) < (two > 0 ? near : 1 - near) ? 1 : -1 };
}
