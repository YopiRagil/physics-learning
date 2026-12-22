// Step-index optical fibre: critical angle, numerical aperture, acceptance angle, attenuation in decibels and the spread of a pulse
// between the straight and the most slanted guided ray (modal dispersion). Ray model, valid for multimode fibre; single-mode fibre
// needs wave optics. Lengths in metres unless a name says km, angles in degrees.

import { SPEED_OF_LIGHT } from './constants';

const DEG = 180 / Math.PI;

/** Critical angle at the core-cladding boundary, degrees from the normal (needs n1 > n2). */
export function criticalAngle(core: number, cladding: number): number {
  return Math.asin(cladding / core) * DEG;
}

export function numericalAperture(core: number, cladding: number): number {
  return Math.sqrt(core * core - cladding * cladding);
}

/** Largest entry angle in air (degrees from the fibre axis) that is still guided. */
export function acceptanceAngle(core: number, cladding: number): number {
  return Math.asin(Math.min(1, numericalAperture(core, cladding))) * DEG;
}

/** Output power after length (km) with loss alpha (dB/km). */
export function outputPower(inputPower: number, alpha: number, lengthKm: number): number {
  return inputPower * 10 ** ((-alpha * lengthKm) / 10);
}

/** Length (km) after which the power has fallen to half. */
export function halfPowerLength(alpha: number): number {
  return (10 * Math.log10(2)) / alpha;
}

/** Travel time of the straight ray, s. */
export function travelTime(core: number, length: number): number {
  return (core * length) / SPEED_OF_LIGHT;
}

/** Extra time of the most slanted guided ray compared with the straight one, s. */
export function modalSpread(core: number, cladding: number, length: number): number {
  return travelTime(core, length) * (core / cladding - 1);
}

/** Rough upper bit rate before neighbouring pulses overlap: 1 / (2 spread), bit/s. */
export function maxBitRate(spread: number): number {
  return 1 / (2 * spread);
}
