// Pressure in living things: blood pressure along a standing body, flow through a narrow vessel, and water climbing a tree.
// SI units unless the name says otherwise. Example values and sources: docs/specs/2026-12-23-body-pressure-design.md.
import { STANDARD_GRAVITY } from './constants';
import { PASCAL_PER_MMHG } from './air-pressure';

export const BLOOD_DENSITY = 1060; // kg/m^3
export const BLOOD_VISCOSITY = 3.5e-3; // Pa s, middle of 3-4 mPa s at 37 C
export const [SYSTOLIC, DIASTOLIC] = [120, 80]; // mmHg at heart level, textbook example
/** Mean over a heartbeat: the low pressure plus a third of the difference. */
export const MEAN = DIASTOLIC + (SYSTOLIC - DIASTOLIC) / 3;
/** Height of the heart as a share of the body height (example). */
export const HEART = 0.72;

/** Extra pressure, mmHg, at a point `rise` metres above the heart (negative = below it). */
export const heightEffect = (rise: number) => (-BLOOD_DENSITY * STANDARD_GRAVITY * rise) / PASCAL_PER_MMHG;

/** Hagen-Poiseuille: flow, m^3/s, through a round vessel. */
export const flow = (drop: number, radius: number, length: number, viscosity = BLOOD_VISCOSITY) => (Math.PI * drop * radius ** 4) / (8 * viscosity * length);
export const meanSpeed = (q: number, radius: number) => q / (Math.PI * radius ** 2);
export const reynolds = (speed: number, radius: number) => (BLOOD_DENSITY * speed * 2 * radius) / BLOOD_VISCOSITY;

export const WATER_TENSION = 0.0728; // N/m at 20 C
const WATER_DENSITY = 1000;
const WATER_VISCOSITY = 1.0e-3; // Pa s at 20 C
/** Rise, m, in a clean narrow tube (Jurin, contact angle 0). */
export const capillaryRise = (radius: number) => (2 * WATER_TENSION) / (WATER_DENSITY * STANDARD_GRAVITY * radius);
/** Pull, Pa, that lifts water to a height and drives it through vessels of this radius at a mean speed in m/s. */
export function treePull(height: number, radius: number, speed: number) {
  const weight = WATER_DENSITY * STANDARD_GRAVITY * height;
  const friction = (8 * WATER_VISCOSITY * height * speed) / radius ** 2;
  return { weight, friction, total: weight + friction };
}
/** Widest pore, m, whose curved water surface can hold this pull. */
export const poreFor = (pull: number) => (2 * WATER_TENSION) / pull;
