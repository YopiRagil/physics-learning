// Non-rotating, uncharged (Schwarzschild) black holes. SI units. Formulas: horizon radius 2GM/c^2, static-observer time dilation,
// photon sphere 1.5 r_s, innermost stable circular orbit 3 r_s, weak-field light bending, Newtonian estimate of the tidal stretch,
// Hawking temperature. Real astrophysical black holes rotate, which changes these radii.

import { BOLTZMANN_CONSTANT, G, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

/** Solar gravitational parameter, m^3/s^2 (IAU 2015 nominal). */
export const MU_SUN = 1.3271244e20;
export const SOLAR_MASS = MU_SUN / G;

export function schwarzschildRadius(mass: number): number {
  return (2 * G * mass) / (SPEED_OF_LIGHT * SPEED_OF_LIGHT);
}

/** Newtonian escape speed, m/s; equals c exactly at the Schwarzschild radius. */
export function escapeSpeed(mass: number, radius: number): number {
  return Math.sqrt((2 * G * mass) / radius);
}

/** Clock rate of an observer at rest at r = x r_s compared with a clock far away: sqrt(1 - 1/x), for x > 1. */
export function timeDilation(x: number): number {
  return Math.sqrt(1 - 1 / x);
}

/** Newtonian difference of gravitational acceleration between two points h apart along the radius, m/s^2: 2GMh/r^3. */
export function tidalAcceleration(mass: number, radius: number, height: number): number {
  return (2 * G * mass * height) / radius ** 3;
}

/** Weak-field deflection angle of light passing at impact distance b (much larger than r_s), radians: 4GM/(c^2 b). */
export function lightBending(mass: number, impact: number): number {
  return (4 * G * mass) / (SPEED_OF_LIGHT * SPEED_OF_LIGHT * impact);
}

/** Hawking temperature, K: h c^3 / (16 pi^2 G M k). */
export function hawkingTemperature(mass: number): number {
  return (PLANCK_CONSTANT * SPEED_OF_LIGHT ** 3) / (16 * Math.PI ** 2 * G * mass * BOLTZMANN_CONSTANT);
}
