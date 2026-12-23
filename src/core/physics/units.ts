// Quantities and units: metric steps for length, area and volume, km/h and m/s, and a dimension check for the period of a pendulum.
// See docs/specs/2026-12-23-units-design.md.
export type Kind = 'length' | 'area' | 'volume';
export const POWER: Record<Kind, 1 | 2 | 3> = { length: 1, area: 2, volume: 3 };

/** How many of the smaller unit fit in one of the larger, when the length unit is `ratio` times smaller: ratio, ratio^2 or ratio^3. */
export const factor = (kind: Kind, ratio: number) => ratio ** POWER[kind];

export const toMetresPerSecond = (kmh: number) => (kmh * 1000) / 3600;
/** Way, m, for a speed in km/h and a time in minutes. */
export const wayOf = (kmh: number, minutes: number) => toMetresPerSecond(kmh) * minutes * 60;

/** Exponents of m and s in l^a g^b, with l in m and g in m/s^2. */
export const dimension = (a: number, b: number) => ({ length: a + b, time: b === 0 ? 0 : -2 * b });
export const isTime = (a: number, b: number) => a + b === 0 && -2 * b === 1;

export const EARTH_G = 9.81;
export const MOON_G = 1.62;
/** Period of a simple pendulum with small swings, s. */
export const period = (length: number, g: number) => 2 * Math.PI * Math.sqrt(length / g);
/** Guess C l^a g^b, with C chosen so that a 1 m pendulum on Earth comes out right. */
export const guessedPeriod = (length: number, g: number, a: number, b: number) => period(1, EARTH_G) * length ** a * (g / EARTH_G) ** b;
