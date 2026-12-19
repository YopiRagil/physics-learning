// Doppler effect, sound level and beats in SI units (Hz, m/s, W, W/m^2, dB). The Doppler formula is for a source and an observer
// moving along the line joining them, in still air. Sound intensity is for a point source radiating equally in all directions with
// no absorption. Pure functions, no DOM access.

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Threshold of hearing reference intensity, W/m^2 (the usual 10^-12 reference for the decibel scale). */
export const REFERENCE_INTENSITY = 1e-12;

/**
 * Frequency heard by the observer, Hz: f' = f (v + vo) / (v - vs). `sourceSpeed` is positive when the source moves toward the
 * observer, `observerSpeed` is positive when the observer moves toward the source (m/s, along the joining line). The source
 * must stay slower than sound (a source at or above v makes shock waves, not covered).
 */
export function dopplerFrequency(frequency: number, soundSpeed: number, sourceSpeed: number, observerSpeed: number): number {
  requirePositive(frequency, 'frequency');
  requirePositive(soundSpeed, 'soundSpeed');
  if (!(sourceSpeed < soundSpeed)) throw new RangeError(`sourceSpeed must be below the speed of sound, got ${sourceSpeed}`);
  if (!(observerSpeed > -soundSpeed)) throw new RangeError(`observerSpeed must be above -soundSpeed, got ${observerSpeed}`);
  return (frequency * (soundSpeed + observerSpeed)) / (soundSpeed - sourceSpeed);
}

/** Wavelength between wavefronts in the direction of travel, m: (v - vs) / f. */
export function wavelengthAhead(frequency: number, soundSpeed: number, sourceSpeed: number): number {
  requirePositive(frequency, 'frequency');
  requirePositive(soundSpeed, 'soundSpeed');
  if (!(sourceSpeed < soundSpeed)) throw new RangeError('sourceSpeed must be below the speed of sound');
  return (soundSpeed - sourceSpeed) / frequency;
}

/** Intensity at distance r from a point source of power P, W/m^2: P / (4 pi r^2). */
export function pointIntensity(power: number, distance: number): number {
  requirePositive(power, 'power');
  requirePositive(distance, 'distance');
  return power / (4 * Math.PI * distance * distance);
}

/** Sound level, dB: 10 log10(I / I0), I0 = 1e-12 W/m^2. */
export function soundLevel(intensity: number): number {
  requirePositive(intensity, 'intensity');
  return 10 * Math.log10(intensity / REFERENCE_INTENSITY);
}

/** Sound level of `count` identical incoherent sources, dB: the intensities add. */
export function combinedLevel(intensity: number, count: number): number {
  if (!Number.isInteger(count) || count < 1) throw new RangeError(`count must be a positive integer, got ${count}`);
  return soundLevel(intensity * count);
}

/** Beat frequency of two tones, Hz: |f1 - f2|. */
export function beatFrequency(f1: number, f2: number): number {
  requirePositive(f1, 'f1');
  requirePositive(f2, 'f2');
  return Math.abs(f1 - f2);
}

/** Largest and smallest amplitude of the sum of two tones with amplitudes a1 and a2: a1 + a2 and |a1 - a2|. */
export function beatEnvelope(a1: number, a2: number): { max: number; min: number } {
  requirePositive(a1, 'a1');
  requirePositive(a2, 'a2');
  return { max: a1 + a2, min: Math.abs(a1 - a2) };
}

/** Displacement of the sum of two tones at time t, in units of amplitude: a1 sin(2 pi f1 t) + a2 sin(2 pi f2 t). */
export function twoToneSum(a1: number, f1: number, a2: number, f2: number, time: number): number {
  return a1 * Math.sin(2 * Math.PI * f1 * time) + a2 * Math.sin(2 * Math.PI * f2 * time);
}
