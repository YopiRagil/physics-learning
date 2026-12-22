// Compton scattering of a photon by a free electron at rest: wavelength shift, scattered photon energy, electron recoil (energy,
// angle, speed) and the limits (Compton edge, backscatter energy). SI units unless the name says otherwise; energies in joules
// unless the name ends in Ev. The electron is treated as free and initially at rest, and the angular distribution of the scattering
// (Klein-Nishina) is not modelled. Pure functions.

import { ELECTRON_MASS, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

/** Joules in one electronvolt (exact since 2019). */
export const JOULE_PER_EV = 1.602176634e-19;

/** Compton wavelength of the electron, m: h / (m c) (about 2.4263e-12 m). */
export const COMPTON_WAVELENGTH = PLANCK_CONSTANT / (ELECTRON_MASS * SPEED_OF_LIGHT);

/** Rest energy of the electron, J, and in eV (about 511 keV). */
export const ELECTRON_REST_ENERGY = ELECTRON_MASS * SPEED_OF_LIGHT * SPEED_OF_LIGHT;

const DEG = Math.PI / 180;

/** Photon energy, J, for a wavelength in m: h c / lambda. */
export function photonEnergy(wavelength: number): number {
  return (PLANCK_CONSTANT * SPEED_OF_LIGHT) / wavelength;
}

/** Photon wavelength, m, for an energy in J. */
export function photonWavelength(energy: number): number {
  return (PLANCK_CONSTANT * SPEED_OF_LIGHT) / energy;
}

/** Wavelength shift, m, for a scattering angle in degrees: lambda_C (1 - cos theta). */
export function wavelengthShift(theta: number): number {
  return COMPTON_WAVELENGTH * (1 - Math.cos(theta * DEG));
}

/** Scattered wavelength, m. */
export function scatteredWavelength(wavelength: number, theta: number): number {
  return wavelength + wavelengthShift(theta);
}

/** Energy of the scattered photon, J, for an incident photon energy in J: E / (1 + (E / m c^2)(1 - cos theta)). */
export function scatteredEnergy(energy: number, theta: number): number {
  return energy / (1 + (energy / ELECTRON_REST_ENERGY) * (1 - Math.cos(theta * DEG)));
}

/** Kinetic energy given to the electron, J: E - E'. */
export function electronKineticEnergy(energy: number, theta: number): number {
  return energy - scatteredEnergy(energy, theta);
}

/**
 * Recoil angle of the electron relative to the incident photon direction, degrees (0..90): cot(phi) = (1 + E / m c^2) tan(theta / 2).
 * At theta = 0 the electron is not struck (returns 90 by convention, no recoil); at 180 the electron moves straight ahead (0).
 */
export function recoilAngle(energy: number, theta: number): number {
  const eps = energy / ELECTRON_REST_ENERGY;
  if (theta <= 0) return 90;
  if (theta >= 180) return 0;
  return (Math.atan(1 / ((1 + eps) * Math.tan((theta * DEG) / 2))) / DEG);
}

/** Speed of the electron as a fraction of c from its kinetic energy (relativistic): beta = sqrt(1 - 1 / gamma^2). */
export function electronBeta(kinetic: number): number {
  const gamma = 1 + kinetic / ELECTRON_REST_ENERGY;
  return Math.sqrt(1 - 1 / (gamma * gamma));
}

/** Fraction of the photon energy given to the electron, 0..1. */
export function transferredFraction(energy: number, theta: number): number {
  return electronKineticEnergy(energy, theta) / energy;
}

/** Largest electron kinetic energy (backscatter, theta = 180), J: E 2 eps / (1 + 2 eps), the Compton edge. */
export function comptonEdge(energy: number): number {
  const eps = energy / ELECTRON_REST_ENERGY;
  return (energy * 2 * eps) / (1 + 2 * eps);
}

/** Energy of a photon scattered straight back, J: E / (1 + 2 eps); tends to m c^2 / 2 (about 255.5 keV) for very high E. */
export function backscatterEnergy(energy: number): number {
  return scatteredEnergy(energy, 180);
}

/** Relative wavelength change Delta lambda / lambda for a wavelength in m and scattering angle in degrees. */
export function relativeShift(wavelength: number, theta: number): number {
  return wavelengthShift(theta) / wavelength;
}

/** Convert energy in J to eV and back. */
export function toEv(joule: number): number {
  return joule / JOULE_PER_EV;
}
export function fromEv(ev: number): number {
  return ev * JOULE_PER_EV;
}

/**
 * Momentum balance check along and across the incident direction (kg m/s), returns the residuals that must be zero:
 * photon in = photon out + electron. p_e is taken from the relativistic energy-momentum relation.
 */
export function momentumResiduals(energy: number, theta: number): { along: number; across: number } {
  const c = SPEED_OF_LIGHT;
  const pIn = energy / c;
  const eOut = scatteredEnergy(energy, theta);
  const pOut = eOut / c;
  const kinetic = energy - eOut;
  const pe = Math.sqrt(kinetic * kinetic + 2 * kinetic * ELECTRON_REST_ENERGY) / c;
  const phi = recoilAngle(energy, theta) * DEG;
  const along = pIn - pOut * Math.cos(theta * DEG) - pe * Math.cos(phi);
  const across = pOut * Math.sin(theta * DEG) - pe * Math.sin(phi);
  return { along, across };
}
