// Equilibrium tide of the Moon and the Sun on a water-covered Earth. SI units.
import { G } from './constants';

export const EARTH_R = 6.371e6;
const EARTH_M = 5.972e24;
export const MOON = { mass: 7.342e22, distance: 3.844e8 };
export const SUN = { mass: 1.989e30, distance: 1.496e11 };

export interface Body {
  mass: number;
  distance: number;
}

/** Amplitude factor of the equilibrium tide, m: the height under the body. */
export const tideAmplitude = (b: Body): number => (b.mass / EARTH_M) * (EARTH_R ** 4 / b.distance ** 3);

/** Water height at angle psi (rad) from the body: amplitude times P2(cos psi). */
export const tideHeight = (b: Body, psi: number): number => tideAmplitude(b) * (1.5 * Math.cos(psi) ** 2 - 0.5);

/** Tidal acceleration on the line to the body, m/s^2. */
export const tidalAcceleration = (b: Body): number => (2 * G * b.mass * EARTH_R) / b.distance ** 3;
