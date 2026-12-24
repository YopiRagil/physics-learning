/** Coupled oscillators: two pendulums joined by a spring, normal modes of two masses, and a chain of masses. */
import { STANDARD_GRAVITY as G } from './constants';

export const FIRST_LENGTH = 1; // m, pendulum that is pulled aside
export const START = 0.35; // m, about 20 degrees

/** Two pendulums of equal mass (kg) with a spring (N/m) between the bobs; small angles. Released with only the first one pulled aside. */
export function pendulums(spring: number, length: number, mass: number) {
  const link = spring / mass;
  const [p, q] = [G / FIRST_LENGTH + link, G / length + link];
  const middle = (p + q) / 2;
  const spread = Math.hypot((p - q) / 2, link);
  const [slow, fast] = [Math.sqrt(middle - spread), Math.sqrt(middle + spread)];
  const lean = spread === 0 ? 0 : (q - p) / 2 / spread; // 0 when both are tuned alike
  const cross = spread === 0 ? 0 : link / spread;
  /** Displacements (m) and the share of the starting energy in each pendulum; the rest is in the spring. */
  const at = (t: number) => {
    const [a, b] = [((1 + lean) / 2) * START, ((1 - lean) / 2) * START];
    const c = (cross / 2) * START;
    const x1 = a * Math.cos(slow * t) + b * Math.cos(fast * t);
    const x2 = c * (Math.cos(slow * t) - Math.cos(fast * t));
    const v1 = -a * slow * Math.sin(slow * t) - b * fast * Math.sin(fast * t);
    const v2 = -c * (slow * Math.sin(slow * t) - fast * Math.sin(fast * t));
    const whole = p * START ** 2;
    return { x1, x2, first: (v1 ** 2 + (G / FIRST_LENGTH) * x1 ** 2) / whole, second: (v2 ** 2 + (G / length) * x2 ** 2) / whole };
  };
  const handover = fast - slow < 1e-9 ? Infinity : Math.PI / (fast - slow); // s
  let most = 0;
  if (link > 0) for (let i = 0; i <= 600; i += 1) most = Math.max(most, at((i / 300) * handover).second);
  return { slow, fast, handover, most, at };
}

/** Two equal masses (kg) on outer springs and a middle spring (N/m). `one` and `two` are the starting positions. */
export function pair(outer: number, middle: number, mass: number, one: number, two: number) {
  const together = Math.sqrt(outer / mass);
  const against = Math.sqrt((outer + 2 * middle) / mass);
  const [p, q] = [(one + two) / 2, (one - two) / 2];
  return {
    together,
    against,
    p,
    q,
    beat: (2 * Math.PI) / (against - together),
    at: (t: number) => {
      const [a, b] = [p * Math.cos(together * t), q * Math.cos(against * t)];
      return { a, b, x1: a + b, x2: a - b };
    },
  };
}

export const SPACING = 0.1; // m between neighbours in the chain

/** Mode n of a chain of `count` masses between fixed walls. Spring in N/m, mass in kg. */
export function chain(count: number, n: number, spring: number, mass: number) {
  const phase = (n * Math.PI) / (count + 1); // phase step from one mass to the next
  const top = 2 * Math.sqrt(spring / mass);
  const omega = top * Math.sin(phase / 2);
  const wavelength = (2 * Math.PI * SPACING) / phase;
  return {
    phase,
    omega,
    frequency: omega / (2 * Math.PI),
    highest: top / (2 * Math.PI),
    wavelength,
    speed: (omega * SPACING) / phase, // of the crests
    slowWave: SPACING * Math.sqrt(spring / mass), // of long waves
    energySpeed: SPACING * Math.sqrt(spring / mass) * Math.cos(phase / 2),
    shape: (j: number) => Math.sin(phase * j),
  };
}
