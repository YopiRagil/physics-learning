// Hearing: place of a tone in the cochlea, pressure gain of the middle ear, and the delay between two ears. SI units.
// See docs/specs/2026-12-23-ear-design.md for the sources.
export const SOUND_SPEED = 343;
export const COCHLEA_MM = 35;
const Z_AIR = 413;
const Z_FLUID = 1.5e6;

/** Greenwood function: best frequency (Hz) at a share of the length from the far end (apex). */
export const toneAt = (share: number) => 165.4 * (10 ** (2.1 * share) - 0.88);
/** The other way round: 0 at the apex, 1 at the entrance. */
export const placeOf = (frequency: number) => Math.min(1, Math.max(0, Math.log10(frequency / 165.4 + 0.88) / 2.1));

export const pressureOf = (level: number) => 20e-6 * 10 ** (level / 20);
/** Share of the sound energy that enters a fluid, when the fluid seems `gain` squared times softer. */
export function transmitted(gain = 1): number {
  const z = Z_FLUID / gain ** 2;
  return (4 * Z_AIR * z) / (Z_AIR + z) ** 2;
}
export const decibel = (ratio: number) => 20 * Math.log10(ratio);

/** Extra path to the far ear divided by the speed of sound (Woodworth), s; angle from straight ahead. */
export const earDelay = (radius: number, angle: number) => (radius / SOUND_SPEED) * (angle + Math.sin(angle));
/** Above this tone one cycle fits in the largest delay, so the phase no longer tells the side, Hz. */
export const phaseLimit = (radius: number) => 1 / (2 * earDelay(radius, Math.PI / 2));
