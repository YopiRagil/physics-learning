// Early quantum physics in SI units (energies also in eV): photons and the photoelectric effect, the Bohr model of
// hydrogen, and de Broglie waves. Pure functions, no DOM access. Non-relativistic, ideal models.
import {
  ELECTRON_MASS,
  ELEMENTARY_CHARGE,
  HYDROGEN_IONIZATION_EV,
  PLANCK_CONSTANT,
  SPEED_OF_LIGHT,
} from './constants';

/** Input of photoelectric: wavelength in m, work function in eV. */
export interface PhotoelectricParams {
  wavelength: number;
  workFunctionEv: number;
}

/** Result of photoelectric (energies in eV unless noted). */
export interface PhotoelectricResult {
  photonEv: number;
  frequency: number;
  thresholdFrequency: number;
  thresholdWavelength: number;
  emitted: boolean;
  maxKineticEv: number;
  stoppingPotential: number;
  maxSpeed: number;
}

/** Part of the spectrum a wavelength falls in. */
export type SpectralRegion = 'ultraungu' | 'tampak' | 'inframerah';

/** Result of hydrogenTransition. For no transition, kind is 'tidak ada' and region is ''. */
export interface HydrogenTransition {
  kind: 'emisi' | 'serapan' | 'tidak ada';
  energyChangeEv: number;
  photonEv: number;
  wavelength: number;
  frequency: number;
  series: string;
  region: SpectralRegion | '';
}

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

function requireLevel(n: number, name: string): void {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`${name} must be a whole number of at least 1, got ${n}`);
}

/** Energy of one photon (J) of wavelength lambda (m): E = h c / lambda. */
export function photonEnergy(wavelength: number): number {
  requirePositive(wavelength, 'wavelength');
  return (PLANCK_CONSTANT * SPEED_OF_LIGHT) / wavelength;
}

/** Frequency (Hz) of light of wavelength lambda (m): f = c / lambda. */
export function frequencyOf(wavelength: number): number {
  requirePositive(wavelength, 'wavelength');
  return SPEED_OF_LIGHT / wavelength;
}

/** Converts a photon energy in eV to its wavelength in m (lambda = h c / E). */
export function wavelengthOfPhotonEv(energyEv: number): number {
  requirePositive(energyEv, 'energyEv');
  return (PLANCK_CONSTANT * SPEED_OF_LIGHT) / (energyEv * ELEMENTARY_CHARGE);
}

/**
 * Photoelectric effect for light of wavelength (m) on a metal with the given work function (eV). One photon frees at
 * most one electron and gives it all its energy beyond the work function. Returns { photonEv, frequency, thresholdFrequency,
 * thresholdWavelength, emitted, maxKineticEv, stoppingPotential, maxSpeed } with emitted false (and zero energy) below threshold.
 */
export function photoelectric({ wavelength, workFunctionEv }: PhotoelectricParams): PhotoelectricResult {
  requirePositive(wavelength, 'wavelength');
  requirePositive(workFunctionEv, 'workFunctionEv');
  const photonEv = photonEnergy(wavelength) / ELEMENTARY_CHARGE;
  const maxKineticEv = Math.max(0, photonEv - workFunctionEv);
  const emitted = photonEv > workFunctionEv;
  return {
    photonEv,
    frequency: frequencyOf(wavelength),
    thresholdFrequency: (workFunctionEv * ELEMENTARY_CHARGE) / PLANCK_CONSTANT,
    thresholdWavelength: wavelengthOfPhotonEv(workFunctionEv),
    emitted,
    maxKineticEv,
    stoppingPotential: maxKineticEv, // volts: e V0 = Ek max
    maxSpeed: Math.sqrt((2 * maxKineticEv * ELEMENTARY_CHARGE) / ELECTRON_MASS),
  };
}

/** Energy (eV) of level n of hydrogen in the Bohr model: E_n = -13.5984 / n^2 (n = 1, 2, 3, ...). */
export function hydrogenLevel(n: number): number {
  requireLevel(n, 'n');
  return -HYDROGEN_IONIZATION_EV / (n * n);
}

const SERIES: Record<number, string> = { 1: 'Lyman', 2: 'Balmer', 3: 'Paschen', 4: 'Brackett', 5: 'Pfund' };

/** Visible light is taken as 380 to 780 nm. Returns 'ultraungu', 'tampak' or 'inframerah' for a wavelength in m. */
export function spectralRegion(wavelength: number): SpectralRegion {
  requirePositive(wavelength, 'wavelength');
  const nm = wavelength * 1e9;
  if (nm < 380) return 'ultraungu';
  if (nm > 780) return 'inframerah';
  return 'tampak';
}

/**
 * Jump of the hydrogen electron from level nInitial to nFinal. Emission when nInitial > nFinal, absorption when
 * nInitial < nFinal, none when equal. Returns { kind: 'emisi' | 'serapan' | 'tidak ada', energyChangeEv (E_f - E_i),
 * photonEv, wavelength (m, vacuum), frequency (Hz), series (name of the series by the lower level, or '' beyond 5), region }.
 * For no transition, photonEv, wavelength, frequency are 0 and region is ''.
 */
export function hydrogenTransition(nInitial: number, nFinal: number): HydrogenTransition {
  requireLevel(nInitial, 'nInitial');
  requireLevel(nFinal, 'nFinal');
  const energyChangeEv = hydrogenLevel(nFinal) - hydrogenLevel(nInitial);
  if (nInitial === nFinal) {
    return { kind: 'tidak ada', energyChangeEv: 0, photonEv: 0, wavelength: 0, frequency: 0, series: '', region: '' };
  }
  const photonEv = Math.abs(energyChangeEv);
  const wavelength = wavelengthOfPhotonEv(photonEv);
  return {
    kind: nInitial > nFinal ? 'emisi' : 'serapan',
    energyChangeEv,
    photonEv,
    wavelength,
    frequency: frequencyOf(wavelength),
    series: SERIES[Math.min(nInitial, nFinal)] ?? '',
    region: spectralRegion(wavelength),
  };
}

/** de Broglie wavelength (m) of a particle with momentum p (kg m/s): lambda = h / p. */
export function deBroglieWavelength(momentum: number): number {
  requirePositive(momentum, 'momentum');
  return PLANCK_CONSTANT / momentum;
}

/** Momentum (kg m/s) of a particle of mass (kg) and charge magnitude |q| (C) accelerated from rest through V (V), non-relativistic: sqrt(2 m |q| V). */
export function momentumFromPotential(charge: number, mass: number, voltage: number): number {
  requirePositive(mass, 'mass');
  requirePositive(voltage, 'voltage');
  if (typeof charge !== 'number' || !Number.isFinite(charge) || charge === 0) {
    throw new RangeError(`charge must be a finite nonzero number, got ${charge}`);
  }
  return Math.sqrt(2 * mass * Math.abs(charge) * voltage);
}
