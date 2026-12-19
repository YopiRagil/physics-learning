// Bohr model of hydrogen and energy bands of solids. Energies in eV, lengths in m, wavelengths in nm. The Bohr model is a
// simple picture that only works for hydrogen-like atoms with one electron. Pure functions, no DOM access.

import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE, HYDROGEN_IONIZATION_EV } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireLevel(n: number, name: string): void {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`${name} must be an integer >= 1, got ${n}`);
}

/** Bohr radius, m (CODATA 2018, infinite nuclear mass). */
export const BOHR_RADIUS = 5.29177210903e-11;

/** h c in eV·nm (CODATA 2018). */
export const HC_EV_NM = 1239.84198;

/** Radius of the n-th Bohr orbit, m: n^2 a0. */
export function orbitRadius(n: number): number {
  requireLevel(n, 'n');
  return n * n * BOHR_RADIUS;
}

/** Energy of the n-th level of hydrogen, eV: -13.6 / n^2 (zero at ionisation). Uses the ionisation energy from constants.ts. */
export function levelEnergy(n: number): number {
  requireLevel(n, 'n');
  return -HYDROGEN_IONIZATION_EV / (n * n);
}

/** Photon energy of a jump from level `from` to level `to`, eV (positive for emission when from > to, negative for absorption). */
export function jumpEnergy(from: number, to: number): number {
  requireLevel(from, 'from');
  requireLevel(to, 'to');
  return levelEnergy(from) - levelEnergy(to);
}

/** Wavelength of a photon of the given energy, nm: h c / E. */
export function photonWavelength(energyEv: number): number {
  requirePositive(energyEv, 'energyEv');
  return HC_EV_NM / energyEv;
}

/** Name of the spectral series ending on level `to` (1 Lyman, 2 Balmer, 3 Paschen), or '' for others. */
export function seriesName(to: number): string {
  return to === 1 ? 'Lyman' : to === 2 ? 'Balmer' : to === 3 ? 'Paschen' : '';
}

/** A solid with its band gap (eV) at about 300 K; rounded textbook values. */
export interface Solid {
  id: string;
  name: string;
  gap: number;
}

export const SOLIDS: Solid[] = [
  { id: 'germanium', name: 'Germanium', gap: 0.66 },
  { id: 'silicon', name: 'Silikon', gap: 1.12 },
  { id: 'gaas', name: 'Galium arsenida', gap: 1.42 },
  { id: 'diamond', name: 'Intan', gap: 5.47 },
];

/** Thermal energy k T, eV. */
export function thermalEnergyEv(temperature: number): number {
  requirePositive(temperature, 'temperature');
  return (BOLTZMANN_CONSTANT * temperature) / ELEMENTARY_CHARGE;
}

/** Relative number of thermally excited carriers, exp(-Eg / (2 k T)): proportional to the intrinsic carrier density up to a slowly varying factor. */
export function carrierFactor(gap: number, temperature: number): number {
  requirePositive(gap, 'gap');
  return Math.exp(-gap / (2 * thermalEnergyEv(temperature)));
}

/** Longest wavelength of light that can lift an electron across the gap, nm: h c / Eg. */
export function cutoffWavelength(gap: number): number {
  requirePositive(gap, 'gap');
  return HC_EV_NM / gap;
}
