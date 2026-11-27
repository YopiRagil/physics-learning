// Sound and standing waves in SI units: the speed of sound in air, waves on a fixed string and resonance in air columns
// (pipes open at both ends or closed at one end). Pure functions, no DOM access. Ideal models (dry air as an ideal gas,
// ideal string, no end correction).

/** Kind of air column: open at both ends or closed at one end. */
export type TubeKind = 'terbuka' | 'tertutup';

/** Input of stringHarmonic: length in m, wave speed in m/s, harmonic number n >= 1. */
export interface StringHarmonicParams {
  length: number;
  speed: number;
  n: number;
}

/** Result of stringHarmonic. */
export interface StringHarmonic {
  frequency: number;
  wavelength: number;
  nodes: number;
  antinodes: number;
}

/** Input of tubeResonance: length in m, sound speed in m/s, mode number n >= 1. */
export interface TubeParams {
  kind: TubeKind;
  length: number;
  speed: number;
  n: number;
}

/** Result of tubeResonance. */
export interface TubeResonance {
  harmonic: number;
  frequency: number;
  wavelength: number;
  fundamental: number;
}

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

function requireLevel(n: number, name: string): void {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`${name} must be a whole number of at least 1, got ${n}`);
}

/**
 * Speed of sound (m/s) in dry air at temperature tempC (degrees Celsius): v = 331.3 * sqrt(1 + T / 273.15), the usual
 * ideal-gas approximation (331.3 m/s at 0 degrees C, about 343.2 m/s at 20 degrees C). A physics reviewer must confirm the constant.
 */
export function speedOfSound(tempC: number): number {
  if (typeof tempC !== 'number' || !Number.isFinite(tempC) || tempC <= -273.15) {
    throw new RangeError(`tempC must be a finite number above -273.15, got ${tempC}`);
  }
  return 331.3 * Math.sqrt(1 + tempC / 273.15);
}

/** Wavelength (m) of a wave of the given speed (m/s) and frequency (Hz): lambda = v / f. */
export function wavelengthOf(speed: number, frequency: number): number {
  requirePositive(speed, 'speed');
  requirePositive(frequency, 'frequency');
  return speed / frequency;
}

/** Speed (m/s) of a transverse wave on a string with tension (N) and linear density (kg/m): v = sqrt(T / mu). */
export function stringWaveSpeed(tension: number, linearDensity: number): number {
  requirePositive(tension, 'tension');
  requirePositive(linearDensity, 'linearDensity');
  return Math.sqrt(tension / linearDensity);
}

/**
 * Harmonic n of a string of the given length (m) fixed at both ends, for wave speed (m/s): f_n = n v / (2 L),
 * lambda_n = 2 L / n, with n + 1 nodes (the two ends included) and n antinodes.
 */
export function stringHarmonic({ length, speed, n }: StringHarmonicParams): StringHarmonic {
  requirePositive(length, 'length');
  requirePositive(speed, 'speed');
  requireLevel(n, 'n');
  return { frequency: (n * speed) / (2 * length), wavelength: (2 * length) / n, nodes: n + 1, antinodes: n };
}

/**
 * Resonance of an air column of the given length (m) for sound speed (m/s). kind 'terbuka' (open at both ends): the
 * n-th mode is the n-th harmonic, f = n v / (2 L). kind 'tertutup' (closed at one end): the n-th mode is the (2n - 1)-th
 * harmonic, f = (2n - 1) v / (4 L). Returns { harmonic, frequency, wavelength, fundamental } (displacement antinodes at open
 * ends, a displacement node at the closed end). n = 1, 2, 3, ...
 */
export function tubeResonance({ kind, length, speed, n }: TubeParams): TubeResonance {
  requirePositive(length, 'length');
  requirePositive(speed, 'speed');
  requireLevel(n, 'n');
  if (kind !== 'terbuka' && kind !== 'tertutup') throw new RangeError(`kind must be 'terbuka' or 'tertutup', got ${kind}`);
  const harmonic = kind === 'terbuka' ? n : 2 * n - 1;
  const fundamental = kind === 'terbuka' ? speed / (2 * length) : speed / (4 * length);
  return { harmonic, frequency: harmonic * fundamental, wavelength: speed / (harmonic * fundamental), fundamental };
}
