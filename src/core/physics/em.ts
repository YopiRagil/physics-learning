// Electromagnetic waves in SI units (Hz, m, s, J, V/m, T, W/m^2, W): the spectrum, photon energy, the field amplitudes of a plane
// wave, and the intensity of a point source. Pure functions, no DOM access.

import { ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT, VACUUM_PERMEABILITY, VACUUM_PERMITTIVITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** A named band of the electromagnetic spectrum, frequencies in Hz. Boundaries are conventional and approximate. */
export interface Band {
  id: string;
  name: string;
  minFrequency: number;
  maxFrequency: number;
}

/** Conventional spectrum bands, lowest frequency first. The edges are a convention (they differ a little between sources). */
export const BANDS: Band[] = [
  { id: 'radio', name: 'Gelombang radio', minFrequency: 0, maxFrequency: 3e8 },
  { id: 'microwave', name: 'Gelombang mikro', minFrequency: 3e8, maxFrequency: 3e11 },
  { id: 'infrared', name: 'Inframerah', minFrequency: 3e11, maxFrequency: 4e14 },
  { id: 'visible', name: 'Cahaya tampak', minFrequency: 4e14, maxFrequency: 7.5e14 },
  { id: 'ultraviolet', name: 'Ultraungu', minFrequency: 7.5e14, maxFrequency: 3e16 },
  { id: 'xray', name: 'Sinar-X', minFrequency: 3e16, maxFrequency: 3e19 },
  { id: 'gamma', name: 'Sinar gamma', minFrequency: 3e19, maxFrequency: Infinity },
];

/** The band that contains the frequency (lower edge included). */
export function bandAt(frequency: number): Band {
  requirePositive(frequency, 'frequency');
  return BANDS.find((band) => frequency >= band.minFrequency && frequency < band.maxFrequency) ?? BANDS[BANDS.length - 1];
}

/** Wavelength in vacuum, m: c / f. */
export function wavelength(frequency: number): number {
  requirePositive(frequency, 'frequency');
  return SPEED_OF_LIGHT / frequency;
}

/** Frequency in vacuum, Hz: c / lambda. */
export function frequencyFromWavelength(lambda: number): number {
  requirePositive(lambda, 'wavelength');
  return SPEED_OF_LIGHT / lambda;
}

/** Photon energy, J: h f. */
export function photonEnergy(frequency: number): number {
  requirePositive(frequency, 'frequency');
  return PLANCK_CONSTANT * frequency;
}

/** Photon energy, eV. */
export function photonEnergyEv(frequency: number): number {
  return photonEnergy(frequency) / ELEMENTARY_CHARGE;
}

/** Approximate color name of visible light by wavelength (m); returns null outside 380-750 nm. */
export function visibleColor(lambda: number): string | null {
  requirePositive(lambda, 'wavelength');
  const nm = lambda * 1e9;
  if (nm < 380 || nm > 750) return null;
  if (nm < 450) return 'ungu';
  if (nm < 495) return 'biru';
  if (nm < 570) return 'hijau';
  if (nm < 590) return 'kuning';
  if (nm < 620) return 'jingga';
  return 'merah';
}

/** Speed of light from the vacuum constants, m/s: 1 / sqrt(mu0 eps0). */
export function speedFromConstants(): number {
  return 1 / Math.sqrt(VACUUM_PERMEABILITY * VACUUM_PERMITTIVITY);
}

/** Magnetic field amplitude of a plane wave, T: E0 / c. */
export function magneticAmplitude(electricAmplitude: number): number {
  requirePositive(electricAmplitude, 'electricAmplitude');
  return electricAmplitude / SPEED_OF_LIGHT;
}

/** Time-average intensity of a plane wave, W/m^2: (1/2) eps0 c E0^2. */
export function intensityFromField(electricAmplitude: number): number {
  requirePositive(electricAmplitude, 'electricAmplitude');
  return 0.5 * VACUUM_PERMITTIVITY * SPEED_OF_LIGHT * electricAmplitude * electricAmplitude;
}

/** Electric field amplitude of a plane wave of the given intensity, V/m: sqrt(2 I / (eps0 c)). */
export function fieldFromIntensity(intensity: number): number {
  requirePositive(intensity, 'intensity');
  return Math.sqrt((2 * intensity) / (VACUUM_PERMITTIVITY * SPEED_OF_LIGHT));
}

/** Intensity at distance r (m) from a point source of power P (W) radiating equally in all directions, W/m^2: P / (4 pi r^2). */
export function pointSourceIntensity(power: number, distance: number): number {
  requirePositive(power, 'power');
  requirePositive(distance, 'distance');
  return power / (4 * Math.PI * distance * distance);
}

/** Time for light to travel a distance (m), s. */
export function travelTime(distance: number): number {
  requirePositive(distance, 'distance');
  return distance / SPEED_OF_LIGHT;
}

/** Electric field of a plane wave travelling in +x at position x and time t, V/m: E0 sin(k x - w t) with k = 2 pi / lambda, w = 2 pi f. */
export function electricFieldAt(electricAmplitude: number, frequency: number, x: number, t: number): number {
  requirePositive(electricAmplitude, 'electricAmplitude');
  requirePositive(frequency, 'frequency');
  const k = (2 * Math.PI * frequency) / SPEED_OF_LIGHT;
  return electricAmplitude * Math.sin(k * x - 2 * Math.PI * frequency * t);
}
