// Supersonic motion: Mach number, Mach cone and its half-angle, the sonic boom of an aircraft on a straight flight, the wavelengths of
// the wave fronts ahead of and behind a moving source, and the relations across a normal shock in an ideal gas with constant
// specific-heat ratio gamma (Rankine-Hugoniot). SI units; the speed of sound comes from `speedOfSound` of the sound module (air).
// The wave fronts are idealised as circles that expand at the speed of sound in a still medium; the shock relations assume a
// steady, one-dimensional, adiabatic flow of a calorically perfect gas. Pure functions.

import { speedOfSound } from './sound';

export { speedOfSound };

/** Mach number v / c. */
export function machNumber(speed: number, soundSpeed: number): number {
  if (!(soundSpeed > 0)) throw new RangeError(`soundSpeed must be positive, got ${soundSpeed}`);
  return speed / soundSpeed;
}

/** Half-angle of the Mach cone, degrees: asin(1 / M). Only defined for M > 1. */
export function machAngle(mach: number): number {
  if (!(mach > 1)) throw new RangeError(`the Mach cone exists only for M > 1, got ${mach}`);
  return (Math.asin(1 / mach) * 180) / Math.PI;
}

/** Wavelength of the wave fronts ahead of a source moving at subsonic Mach M, in units of the wavelength lambda0 of a source at rest: 1 - M. */
export function wavelengthAhead(mach: number): number {
  if (!(mach >= 0 && mach < 1)) throw new RangeError(`M must be in [0, 1), got ${mach}`);
  return 1 - mach;
}

/** Wavelength of the wave fronts behind a source moving at Mach M (any M >= 0), in units of lambda0: 1 + M. */
export function wavelengthBehind(mach: number): number {
  if (!(mach >= 0)) throw new RangeError(`M must be non-negative, got ${mach}`);
  return 1 + mach;
}

export interface FrontCircle {
  /** Distance of the circle centre behind the source, in units of c * period (positive = behind). */
  behind: number;
  /** Radius of the circle, in units of c * period. */
  radius: number;
}

/**
 * Wave fronts emitted once per period T by a source moving at Mach M, seen in the frame of the source. `phase` in [0, 1) is the time
 * since the last emission in units of T; the k-th front (k = 0 is the newest) has age (k + phase) T, radius (k + phase) c T and its
 * centre lies (k + phase) M c T behind the source. The pattern is stationary except for the growth of the circles.
 */
export function frontCircles(mach: number, count: number, phase: number): FrontCircle[] {
  const circles: FrontCircle[] = [];
  for (let k = 0; k < count; k++) {
    const age = k + phase;
    circles.push({ behind: mach * age, radius: age });
  }
  return circles;
}

export interface Boom {
  /** Speed of sound, m/s, at the given air temperature. */
  soundSpeed: number;
  /** Speed of the aircraft, m/s. */
  speed: number;
  /** Half-angle of the Mach cone, degrees. */
  angle: number;
  /** Horizontal distance behind the aircraft at which the cone reaches the ground, m: H sqrt(M^2 - 1). */
  distanceBehind: number;
  /** Time after the aircraft passed overhead until the boom reaches a listener on the ground below the path, s. */
  delay: number;
}

/** Sonic boom of an aircraft in level flight at altitude H (m), Mach number M > 1 and air temperature (deg C) of the speed of sound. */
export function sonicBoom(mach: number, altitude: number, tempC: number): Boom {
  const c = speedOfSound(tempC);
  const angle = machAngle(mach);
  const distanceBehind = altitude * Math.sqrt(mach * mach - 1);
  const speed = mach * c;
  return { soundSpeed: c, speed, angle, distanceBehind, delay: distanceBehind / speed };
}

export interface NormalShock {
  /** Static pressure ratio p2 / p1. */
  pressure: number;
  /** Density ratio rho2 / rho1. */
  density: number;
  /** Temperature ratio T2 / T1. */
  temperature: number;
  /** Mach number behind the shock (subsonic). */
  machAfter: number;
}

/** Normal shock in an ideal gas with specific-heat ratio gamma, upstream Mach number M1 >= 1. */
export function normalShock(mach1: number, gamma: number): NormalShock {
  if (!(mach1 >= 1)) throw new RangeError(`M1 must be at least 1, got ${mach1}`);
  if (!(gamma > 1)) throw new RangeError(`gamma must be above 1, got ${gamma}`);
  const m2 = mach1 * mach1;
  const pressure = 1 + ((2 * gamma) / (gamma + 1)) * (m2 - 1);
  const density = ((gamma + 1) * m2) / ((gamma - 1) * m2 + 2);
  const machAfter = Math.sqrt(((gamma - 1) * m2 + 2) / (2 * gamma * m2 - (gamma - 1)));
  return { pressure, density, temperature: pressure / density, machAfter };
}

/** Limit of the density ratio for M1 -> infinity: (gamma + 1) / (gamma - 1). */
export function densityLimit(gamma: number): number {
  return (gamma + 1) / (gamma - 1);
}
