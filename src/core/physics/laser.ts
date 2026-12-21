// Laser and stimulated emission: photon processes, population inversion in a three-level (ruby) and a four-level (Nd:YAG) medium,
// and the threshold and output of a simple cavity. SI units (m, s, J, W). Idealized steady-state rate model with a uniform pump
// and a uniform field; the media data are rounded textbook values, not data for a specific device. Pure functions.

import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

export interface LaserMedium {
  id: string;
  name: string;
  /** 3: the lower laser level is the ground level; 4: the lower laser level is practically empty. */
  levels: 3 | 4;
  /** Laser wavelength in vacuum, m. */
  wavelength: number;
  /** Spontaneous lifetime of the upper laser level, s. */
  lifetime: number;
  /** Stimulated emission cross-section, m^2. */
  crossSection: number;
  /** Density of the active atoms (ions), m^-3. */
  density: number;
}

/** Media offered by the module (rounded textbook values: ruby 694,3 nm, 3 ms, 2,5e-20 cm^2, 1,58e19 cm^-3; Nd:YAG 1064 nm, 230 us, 2,8e-19 cm^2, 1,38e20 cm^-3). */
export const MEDIA: Record<string, LaserMedium> = {
  ruby: { id: 'ruby', name: 'Rubi (tiga tingkat)', levels: 3, wavelength: 694.3e-9, lifetime: 3e-3, crossSection: 2.5e-24, density: 1.58e25 },
  yag: { id: 'yag', name: 'Nd:YAG (empat tingkat)', levels: 4, wavelength: 1064e-9, lifetime: 230e-6, crossSection: 2.8e-23, density: 1.38e26 },
};

/** Cavity defaults: first mirror reflectivity, internal loss, rod cross-section radius, and the reference cavity for the pump scale. */
export const MIRROR_1_REFLECTIVITY = 1;
export const INTERNAL_LOSS = 1; // m^-1, absorption and scattering in the medium
export const ROD_RADIUS = 3e-3; // m
export const REFERENCE_REFLECTIVITY = 0.9;
export const REFERENCE_LENGTH = 0.1; // m

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
}

function requireFraction(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) throw new RangeError(`${name} must be between 0 and 1, got ${value}`);
}

/** Photon energy E = h c / lambda, in J. */
export function photonEnergy(wavelength: number): number {
  requirePositive(wavelength, 'wavelength');
  return (PLANCK_CONSTANT * SPEED_OF_LIGHT) / wavelength;
}

/** Photon energy of the laser transition, in eV. */
export function photonEnergyEv(wavelength: number): number {
  return photonEnergy(wavelength) / ELEMENTARY_CHARGE;
}

/**
 * Two-level atoms (equal statistical weights): a photon meets one atom. A lower-level atom absorbs it (0 photons out), an
 * upper-level atom emits a second, identical photon by stimulated emission (2 photons out). Expected photons out per photon in = 2 f2.
 */
export function expectedPhotonsOut(upperFraction: number): number {
  requireFraction(upperFraction, 'upperFraction');
  return 2 * upperFraction;
}

/** Thermal equilibrium (Boltzmann) ratio N2/N1 of two levels with energy gap deltaE (eV) at temperature T (K), equal weights. */
export function thermalRatio(gapEv: number, temperature: number): number {
  requirePositive(gapEv, 'gapEv');
  requirePositive(temperature, 'temperature');
  return Math.exp((-gapEv * ELEMENTARY_CHARGE) / (BOLTZMANN_CONSTANT * temperature));
}

/**
 * Steady-state fraction of the active atoms in the upper laser level when each ground atom is pumped at rate W and the upper level
 * decays at rate 1/tau: f2 = x / (1 + x) with x = W tau (weak field, no stimulated emission).
 */
export function upperFraction(pumpParameter: number): number {
  requireNonNegative(pumpParameter, 'pumpParameter');
  return pumpParameter / (1 + pumpParameter);
}

/** Inversion density as a fraction of all active atoms: (N2 - N1)/N for ruby (N1 = ground), N2/N for Nd:YAG (N1 = 0). */
export function inversionFraction(medium: LaserMedium, pumpParameter: number): number {
  const f2 = upperFraction(pumpParameter);
  return medium.levels === 3 ? 2 * f2 - 1 : f2;
}

/** Small-signal gain coefficient g = sigma (N2 - N1), in 1/m (negative = net absorption). */
export function gainCoefficient(medium: LaserMedium, inversion: number): number {
  return medium.crossSection * inversion * medium.density;
}

/** Threshold gain coefficient g_th = alpha + ln(1/(R1 R2)) / (2 L), in 1/m. */
export function thresholdGain(reflectivity2: number, length: number, reflectivity1: number = MIRROR_1_REFLECTIVITY, loss: number = INTERNAL_LOSS): number {
  requireFraction(reflectivity1, 'reflectivity1');
  requireFraction(reflectivity2, 'reflectivity2');
  if (reflectivity1 === 0 || reflectivity2 === 0) throw new RangeError('reflectivities must be greater than 0');
  requirePositive(length, 'length');
  requireNonNegative(loss, 'loss');
  return loss + Math.log(1 / (reflectivity1 * reflectivity2)) / (2 * length);
}

/** Threshold inversion as a fraction of all active atoms, g_th / (sigma N). Values of 1 or more cannot be reached. */
export function thresholdInversionFraction(medium: LaserMedium, reflectivity2: number, length: number): number {
  return thresholdGain(reflectivity2, length) / (medium.crossSection * medium.density);
}

/** Pump parameter x = W tau at threshold. */
export function thresholdPumpParameter(medium: LaserMedium, reflectivity2: number, length: number): number {
  const d = thresholdInversionFraction(medium, reflectivity2, length);
  if (d >= 1) return Infinity;
  return medium.levels === 3 ? (1 + d) / (1 - d) : d / (1 - d);
}

/** Pump rate per ground atom at threshold, W_th = x_th / tau, in 1/s. */
export function thresholdPumpRate(medium: LaserMedium, reflectivity2: number, length: number): number {
  return thresholdPumpParameter(medium, reflectivity2, length) / medium.lifetime;
}

/** Round-trip gain of the field without saturation: R1 R2 exp(2 (g - alpha) L). Equal to 1 at threshold. */
export function roundTripGain(medium: LaserMedium, pumpRate: number, reflectivity2: number, length: number): number {
  requireNonNegative(pumpRate, 'pumpRate');
  const g = gainCoefficient(medium, inversionFraction(medium, pumpRate * medium.lifetime));
  return MIRROR_1_REFLECTIVITY * reflectivity2 * Math.exp(2 * (g - INTERNAL_LOSS) * length);
}

/** Fraction of the stimulated photons that leave through the output mirror: ln(1/R2) / (ln(1/R2) + 2 alpha L). */
export function outputCoupling(reflectivity2: number, length: number): number {
  const mirror = Math.log(1 / reflectivity2);
  return mirror / (mirror + 2 * INTERNAL_LOSS * length);
}

/** Volume of the rod, m^3. */
export function rodVolume(length: number): number {
  requirePositive(length, 'length');
  return Math.PI * ROD_RADIUS * ROD_RADIUS * length;
}

/**
 * Output power in W above threshold. Gain is clamped at its threshold value, so N2 stays at N2_th and every extra pumped atom
 * emits one stimulated photon: S = (W - W_th)(N - N2_th) V. P_out = S h nu * coupling. Zero at and below threshold.
 */
export function outputPower(medium: LaserMedium, pumpRate: number, reflectivity2: number, length: number): number {
  requireNonNegative(pumpRate, 'pumpRate');
  const xth = thresholdPumpParameter(medium, reflectivity2, length);
  if (!Number.isFinite(xth)) return 0;
  const wth = xth / medium.lifetime;
  if (pumpRate <= wth) return 0;
  const n2th = upperFraction(xth) * medium.density;
  const rate = (pumpRate - wth) * (medium.density - n2th) * rodVolume(length);
  return rate * photonEnergy(medium.wavelength) * outputCoupling(reflectivity2, length);
}

/** Pump rate of the reference cavity threshold (R2 = 0,9, L = 0,1 m): the scale of the pump slider (100 % = this rate). */
export function referencePumpRate(medium: LaserMedium): number {
  return thresholdPumpRate(medium, REFERENCE_REFLECTIVITY, REFERENCE_LENGTH);
}
