// Human voice: vocal fold pitch from a string model, resonances of the vocal tract as a tube, and the source-filter model of
// vowels. SI units. Sources and derivations: docs/specs/2026-12-28-voice-design.md.
import { AVOGADRO_CONSTANT, BOLTZMANN_CONSTANT } from './constants';

export const TISSUE_DENSITY = 1040; // kg/m3, soft tissue
const BODY = 310.15; // K, 37 degrees Celsius

/** Lowest frequency of a stretched string that stands for the vibrating edge of a vocal fold, Hz. */
export const foldPitch = (length: number, force: number, section: number): number => Math.sqrt(force / (TISSUE_DENSITY * section)) / (2 * length);

export type Gas = 'air' | 'helium';
/** Speed of sound at body temperature, m/s: 331.3 sqrt(T / 273.15) for air, sqrt(gamma R T / M) for pure helium. */
export const soundSpeed = (gas: Gas): number => (gas === 'air' ? 331.3 * Math.sqrt(BODY / 273.15) : Math.sqrt(((5 / 3) * AVOGADRO_CONSTANT * BOLTZMANN_CONSTANT * BODY) / 4.002602e-3));
/** Resonance n of a tube closed at one end, Hz. */
export const tubeResonance = (n: number, length: number, speed: number): number => ((2 * n - 1) * speed) / (4 * length);

export type VowelId = 'a' | 'i' | 'u' | 'e' | 'o';
/** Average first three formants of male speakers of American English, Hz (Peterson and Barney 1952): father, beet, boot, bet, bought. */
export const VOWELS: Record<VowelId, readonly [number, number, number]> = {
  a: [730, 1090, 2440],
  i: [270, 2290, 3010],
  u: [300, 870, 2240],
  e: [530, 1840, 2480],
  o: [570, 840, 2410],
};
export const VOWEL_IDS = Object.keys(VOWELS) as VowelId[];

/** Example values: higher resonances and bandwidths, Hz. */
const HIGHER = [3500, 4500];
const WIDTHS = [60, 90, 150, 200, 250];

/** Complex gain of the vocal tract at `f`, a chain of resonators with gain 1 at zero frequency. */
export function tract(f: number, formants: readonly number[]): { re: number; im: number } {
  let [re, im] = [1, 0];
  [...formants, ...HIGHER].forEach((peak, k) => {
    const [a, b] = [1 - (f / peak) ** 2, (f * WIDTHS[k]) / peak ** 2];
    const size = a * a + b * b;
    [re, im] = [(re * a + im * b) / size, (im * a - re * b) / size];
  });
  return { re, im };
}
export const tractGain = (f: number, formants: readonly number[]): number => {
  const { re, im } = tract(f, formants);
  return Math.hypot(re, im);
};
export const toDecibel = (ratio: number): number => 20 * Math.log10(ratio);

export interface Harmonic {
  n: number;
  f: number;
  /** Source with the radiation at the lips included: 1/n, -6 dB per octave. */
  source: number;
  /** Source times tract gain. */
  result: number;
}
export const harmonics = (pitch: number, formants: readonly number[], top: number): Harmonic[] =>
  Array.from({ length: Math.floor(top / pitch + 1e-9) }, (_, k) => {
    const n = k + 1;
    return { n, f: n * pitch, source: 1 / n, result: tractGain(n * pitch, formants) / n };
  });

/** Sound wave at the lips over one cycle, scaled to a largest value of 1. Phases of the source are all taken as equal. */
export function mouthWave(pitch: number, formants: readonly number[]): (phase: number) => number {
  const parts = harmonics(pitch, formants, 4000).map(({ n, f }) => ({ n, ...tract(f, formants) }));
  const at = (phase: number) => parts.reduce((sum, { n, re, im }) => sum + (re * Math.sin(2 * Math.PI * n * phase) + im * Math.cos(2 * Math.PI * n * phase)) / n, 0);
  const peak = Array.from({ length: 200 }, (_, k) => Math.abs(at(k / 200))).reduce((a, b) => Math.max(a, b), 0);
  return (phase) => at(phase) / peak;
}

/** Opening between the folds during one cycle (0 closed, 1 widest): opens slowly, closes fast, then stays shut. */
export function opening(phase: number): number {
  const p = phase - Math.floor(phase);
  if (p < 0.4) return 0.5 * (1 - Math.cos((Math.PI * p) / 0.4));
  return p < 0.56 ? Math.cos((Math.PI * (p - 0.4)) / 0.32) : 0;
}

/** Usual speaking pitch of adults, Hz: men 90 to 155, women 165 to 255. */
export function pitchRange(pitch: number): string {
  if (pitch < 90) return 'Lebih rendah daripada bicara orang dewasa umumnya';
  if (pitch <= 155) return 'Di kisaran bicara pria dewasa';
  if (pitch < 165) return 'Di antara kisaran pria dan perempuan dewasa';
  if (pitch <= 255) return 'Di kisaran bicara perempuan dewasa';
  return 'Lebih tinggi daripada bicara orang dewasa umumnya';
}

/** Vowels by distance on a chart with logarithmic axes. */
export const nearestVowels = (f1: number, f2: number): { id: VowelId; distance: number }[] =>
  VOWEL_IDS.map((id) => ({ id, distance: Math.hypot(Math.log(f1 / VOWELS[id][0]), Math.log(f2 / VOWELS[id][1])) })).sort((a, b) => a.distance - b.distance);
