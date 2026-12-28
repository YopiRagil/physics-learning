// Accelerometer in a phone: a mass on springs reads the proper acceleration f = a - g (vectors) along the axes of the phone.
// Sources and simplifications: docs/specs/2026-12-28-accelerometer-design.md.

/** Standard gravity, m/s^2 (rounded). */
export const G = 9.81;
export const BOLTZMANN = 1.380649e-23; // J/K
export const VACUUM = 8.8541878128e-12; // F/m
const TAU = 2 * Math.PI;

/** Reading of a phone at rest, in g, that is turned by `angle` rad counter-clockwise from upright: along its right (X) and top (Y). */
export const restReading = (angle: number): [number, number] => [Math.sin(angle), Math.cos(angle)];

/** Turn, rad, that follows from both readings of a phone at rest. */
export const tiltFrom = (x: number, y: number): number => Math.atan2(x, y);

// ---- Dasar ----
export const PUSH_TIME = 1; // s, from standing still to standing still

/** Sideways push and stop with the largest acceleration `peak`, m/s^2. Place in parts of the whole way, 0..1. */
export function push(peak: number, t: number): { acceleration: number; part: number; distance: number } {
  const u = Math.min(1, Math.max(0, t / PUSH_TIME));
  return { acceleration: peak * Math.sin(TAU * u), part: u - Math.sin(TAU * u) / TAU, distance: (peak * PUSH_TIME ** 2) / TAU };
}

export const HOLD = 0.2; // s before the release
export const CUSHION = 0.5; // m, way in which the cushion stops the phone
export const FALL_END = 1.2; // s

export interface Fall {
  phase: 'hold' | 'fall' | 'land' | 'rest';
  /** Height above the final place, m. */
  height: number;
  /** Reading along the upright phone, g. */
  reading: number;
}

/** Free fall over `drop` m without air drag, then a constant braking force over CUSHION. */
export function fall(drop: number, t: number): Fall {
  const speed = Math.sqrt(2 * G * drop);
  const fallTime = speed / G;
  const brake = speed ** 2 / (2 * CUSHION);
  const brakeTime = speed / brake;
  const s = t - HOLD;
  if (s < 0) return { phase: 'hold', height: drop + CUSHION, reading: 1 };
  if (s < fallTime) return { phase: 'fall', height: drop + CUSHION - (G * s * s) / 2, reading: 0 };
  const b = s - fallTime;
  if (b < brakeTime) return { phase: 'land', height: CUSHION - speed * b + (brake * b * b) / 2, reading: 1 + brake / G };
  return { phase: 'rest', height: 0, reading: 1 };
}

// ---- Menengah ----
/** Stretch of the spring, m, from m a = k x. */
export const stretch = (mass: number, stiffness: number, acceleration: number): number => (mass * acceleration) / stiffness;
/** Natural frequency, Hz. */
export const naturalFrequency = (mass: number, stiffness: number): number => Math.sqrt(stiffness / mass) / TAU;
/** Slope, rad, on which a car at rest gives the same reading along its length as `acceleration` on a flat road. */
export const twinSlope = (acceleration: number): number => Math.asin(Math.min(1, acceleration / G));

// ---- Lanjut (example sensor) ----
export const GAP = 2e-6; // m
export const PLATES = 2e-7; // m^2, all finger faces of one side together
export const PROOF_MASS = 5e-9; // kg
export const TEMPERATURE = 300; // K
export const REST_CAPACITANCE = (VACUUM * PLATES) / GAP;

/** Displacement, m, far below the natural frequency `f0`, Hz. */
export const sag = (acceleration: number, f0: number): number => acceleration / (TAU * f0) ** 2;

/** Capacitances, F, of the side that closes and the side that opens when the mass has moved by `x` m toward the first. */
export const combs = (x: number): [number, number] => [(VACUUM * PLATES) / (GAP - x), (VACUUM * PLATES) / (GAP + x)];

/** Motion of the mass for a shaking frequency `ratio` times f0, compared with a slow motion: size and lag, rad. */
export function response(ratio: number, quality: number): { gain: number; lag: number } {
  const real = 1 - ratio ** 2;
  const loss = ratio / quality;
  return { gain: 1 / Math.hypot(real, loss), lag: Math.atan2(loss, real) };
}

/** Highest frequency ratio up to which the reading stays within `part` of the true value. */
export function flatUpTo(quality: number, part = 0.1): number {
  let r = 0;
  while (r < 10 && Math.abs(response(r + 0.001, quality).gain - 1) <= part) r += 0.001;
  return r;
}

/** Thermal noise of the mass, m/s^2 per root hertz. */
export const thermalNoise = (f0: number, quality: number): number => Math.sqrt((4 * BOLTZMANN * TEMPERATURE * TAU * f0) / (PROOF_MASS * quality));

/** Position error, m, after `t` s for a constant wrong reading `bias`, m/s^2. */
export const drift = (bias: number, t: number): number => (bias * t * t) / 2;
