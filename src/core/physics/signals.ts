// Radio wavelength, sampling and quantisation.
import { SPEED_OF_LIGHT } from './constants';

export const radioWavelength = (hertz: number): number => SPEED_OF_LIGHT / hertz;
export const quantLevels = (bits: number): number => 2 ** bits;
/** Frequency seen after sampling a sine of frequency f at rate fs. */
export const aliasFrequency = (f: number, fs: number): number => Math.abs(f - fs * Math.round(f / fs));
/** Nearest of the equally spaced levels covering -1..1. */
export function quantize(value: number, bits: number): number {
  const step = 2 / quantLevels(bits);
  const index = Math.min(quantLevels(bits) - 1, Math.max(0, Math.floor((value + 1) / step)));
  return -1 + (index + 0.5) * step;
}
