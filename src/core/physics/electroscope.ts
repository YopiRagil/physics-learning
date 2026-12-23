// Charging by rubbing, the three ways to use an electroscope, and the angle of its leaves. SI units unless the name says otherwise.
// Charges of the rod and the shares that move are example values; see docs/specs/2026-12-23-electroscope-design.md.
import { COULOMB_CONSTANT, ELEMENTARY_CHARGE, VACUUM_PERMITTIVITY } from './constants';

const G = 9.81;

/** Size of the charge on the rod after some strokes, nC: it levels off (example values). */
export const rubbedCharge = (strokes: number) => 50 * (1 - Math.exp(-strokes / 6));
export const electronsIn = (nanocoulomb: number) => (Math.abs(nanocoulomb) * 1e-9) / ELEMENTARY_CHARGE;

/** Mass of ordinary paper per area, kg/m^2. */
const PAPER = 0.08;
/** Field, V/m, at which the electric pull eps0 E^2 / 2 on a flat scrap of paper equals its weight. */
export const LIFT_FIELD = Math.sqrt((2 * PAPER * G) / VACUUM_PERMITTIVITY);
export const fieldAt = (nanocoulomb: number, metres: number) => (COULOMB_CONSTANT * Math.abs(nanocoulomb) * 1e-9) / metres ** 2;
/** Largest distance, m, from which the rod (as a point charge) lifts the paper. */
export const liftDistance = (nanocoulomb: number) => Math.sqrt((COULOMB_CONSTANT * Math.abs(nanocoulomb) * 1e-9) / LIFT_FIELD);

/** Angle of each leaf from the vertical, rad: tan(t) sin^2(t) = k q^2 / (4 l^2 m g), charge and mass of a leaf taken at its tip. */
export function leafAngle(charge: number, length: number, mass: number): number {
  const right = (COULOMB_CONSTANT * charge ** 2) / (4 * length ** 2 * mass * G);
  let [low, high] = [0, Math.PI / 2 - 1e-9];
  for (let i = 0; i < 60; i += 1) {
    const middle = (low + high) / 2;
    if (Math.tan(middle) * Math.sin(middle) ** 2 < right) low = middle;
    else high = middle;
  }
  return low;
}

export type Way = 'near' | 'touch' | 'ground';
export const ROD_CHARGE = 20; // nC, example
export const FAR = 16; // cm
/** Charge pushed to the leaves by the rod at a distance in cm, nC (example: 2 nC at 2 cm, falling as 1/d). */
export const induced = (distance: number) => 4 / distance;

export interface Moment {
  step: 0 | 1 | 2 | 3;
  /** cm between rod and knob. */
  distance: number;
  /** Charge on the knob, on both leaves together, nC; positive or negative. */
  knob: number;
  leaves: number;
  grounded: boolean;
}

/** State at a part u (0..1) of the demonstration; `sign` is the sign of the rod's charge. */
export function momentOf(way: Way, sign: 1 | -1, nearest: number, u: number): Moment {
  const glide = (from: number, to: number) => {
    const t = Math.min(1, Math.max(0, (u - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };
  if (way === 'touch') {
    const distance = FAR * (1 - glide(0, 0.3) + glide(0.5, 0.8));
    const after = u >= 0.3;
    // touching: the whole electroscope takes 4 nC, half of it on the leaves (example); before that the rod only pushes charge
    const push = after ? 0 : Math.min(2, induced(Math.max(distance, 2))) * glide(0, 0.05);
    return { step: u < 0.3 ? 0 : u < 0.5 ? 1 : u < 0.8 ? 2 : 3, distance, knob: after ? sign * 2 : -sign * push, leaves: after ? sign * 2 : sign * push, grounded: false };
  }
  const near = way === 'near' ? [0, 0.3, 0.6, 0.85] : [0, 0.25, 0.65, 0.88];
  const distance = FAR - (FAR - nearest) * (glide(near[0], near[1]) - glide(near[2], near[3]));
  const push = induced(distance) * glide(0, 0.05) * (1 - glide(near[3], near[3] + 0.05));
  if (way === 'near') return { step: u < 0.3 ? 0 : u < 0.6 ? 1 : u < 0.9 ? 2 : 3, distance, knob: -sign * push, leaves: sign * push, grounded: false };
  // grounding lets the leaves lose their charge; what stays on the knob spreads out once the rod has gone
  const drain = glide(0.35, 0.42);
  const kept = drain * induced(nearest);
  const spread = -sign * kept;
  return {
    step: u < 0.35 ? 0 : u < 0.55 ? 1 : u < 0.65 ? 2 : 3,
    distance,
    knob: u < 0.65 ? -sign * push : -sign * push + (spread + sign * push) / 2,
    leaves: u < 0.65 ? sign * push * (1 - drain) : (spread + sign * push) / 2,
    grounded: u >= 0.35 && u < 0.55,
  };
}
