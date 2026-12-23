// Tones as sums of harmonics: instrument recipes, Fourier series of simple shapes, and the plucked string. SI units.
// The recipes are rounded examples, not measurements; see docs/specs/2026-12-23-timbre-design.md.

export const SOUND = 343; // m/s, air at 20 degrees Celsius

/** Strength of harmonic 1, 2, 3, ... */
export const RECIPES: Record<string, { name: string; parts: number[] }> = {
  fork: { name: 'garpu tala', parts: [1] },
  flute: { name: 'seruling', parts: [1, 0.4, 0.12, 0.05] },
  clarinet: { name: 'klarinet', parts: [1, 0.03, 0.6, 0.03, 0.3, 0.02, 0.15] },
  violin: { name: 'biola', parts: [1, 0.7, 0.6, 0.5, 0.4, 0.3, 0.25, 0.2, 0.15, 0.1] },
};

/** Sum of harmonics at a phase in radians, scaled so that every recipe carries the same power as a sine of height 1. */
export function tone(parts: number[], phase: number): number {
  const power = Math.hypot(...parts);
  return parts.reduce((sum, part, i) => sum + part * Math.sin((i + 1) * phase), 0) / power;
}

/** Shift of the air for that same tone; its slope gives the pressure. */
export function shift(parts: number[], phase: number): number {
  const power = Math.hypot(...parts);
  return parts.reduce((sum, part, i) => sum + (part / (i + 1)) * Math.cos((i + 1) * phase), 0) / power;
}

const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

/** Nearest note in equal temperament with A4 = 440 Hz. */
export function noteName(frequency: number): string {
  const steps = Math.round(12 * Math.log2(frequency / 440)) + 57; // from C0
  return `${NAMES[((steps % 12) + 12) % 12]}${Math.floor(steps / 12)}`;
}

export type Shape = 'square' | 'saw' | 'triangle';
export interface Term {
  n: number;
  height: number;
}

/** The first `count` harmonics that are not zero, for a wave between -1 and 1. */
export function series(shape: Shape, count: number): Term[] {
  return Array.from({ length: count }, (_, i) => {
    const n = shape === 'saw' ? i + 1 : 2 * i + 1;
    if (shape === 'square') return { n, height: 4 / (Math.PI * n) };
    if (shape === 'saw') return { n, height: ((n % 2 === 1 ? 1 : -1) * 2) / (Math.PI * n) };
    return { n, height: ((i % 2 === 0 ? 1 : -1) * 8) / (Math.PI * n) ** 2 };
  });
}

export const sumOf = (terms: Term[], phase: number) => terms.reduce((sum, { n, height }) => sum + height * Math.sin(n * phase), 0);

/** The shape that the series approaches. */
export function ideal(shape: Shape, phase: number): number {
  const turn = (((phase / (2 * Math.PI)) % 1) + 1) % 1;
  if (shape === 'square') return turn < 0.5 ? 1 : -1;
  if (shape === 'saw') return turn < 0.5 ? 2 * turn : 2 * turn - 2;
  return turn < 0.25 ? 4 * turn : turn < 0.75 ? 2 - 4 * turn : 4 * turn - 4;
}

/** Part of the power of the full shape that these harmonics carry. */
export const powerShare = (shape: Shape, terms: Term[]) => terms.reduce((sum, { height }) => sum + (height * height) / 2, 0) / (shape === 'square' ? 1 : 1 / 3);

export const STRING = { length: 0.65, density: 0.0039 }; // m, kg/m

export const soundingLength = (fret: number) => STRING.length / 2 ** (fret / 12);
export const stringFrequency = (tension: number, length: number) => Math.sqrt(tension / STRING.density) / (2 * length);

/** Height of harmonic n of a string pulled up by 1 at a share `place` of its length and let go. */
export const pluckPart = (n: number, place: number) => (2 * Math.sin(n * Math.PI * place)) / (n * n * Math.PI * Math.PI * place * (1 - place));
