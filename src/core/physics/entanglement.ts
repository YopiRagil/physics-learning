// Entangled photon pairs and Bell tests: match chances, a simple hidden-instruction model, and the CHSH number S.
// Angles are polariser directions in degrees; results are +1 (passes) or -1 (rejected). Sources: docs/specs/2026-12-24-entanglement-design.md.
export type Source = 'quantum' | 'hidden';

const RAD = Math.PI / 180;
/** Largest |S| for any local hidden-variable description, and the quantum (Tsirelson) limit. */
export const CLASSICAL_LIMIT = 2;
export const QUANTUM_LIMIT = 2 * Math.SQRT2;
/** Visibility above which S can exceed the classical limit at the best angles. */
export const THRESHOLD_VISIBILITY = CLASSICAL_LIMIT / QUANTUM_LIMIT;

/** Angle between two polariser directions, 0..90 degrees (a direction repeats after half a turn). */
export function between(a: number, b: number): number {
  const d = Math.abs(a - b) % 180;
  return d > 90 ? 180 - d : d;
}

/** Mean of the product of both results. `visibility` 1 is a perfect pair source, 0 is pure noise. */
export function correlation(source: Source, a: number, b: number, visibility = 1): number {
  const d = between(a, b);
  return visibility * (source === 'quantum' ? Math.cos(2 * d * RAD) : 1 - d / 45);
}

/** Chance that both sides give the same result. */
export const matchChance = (source: Source, a: number, b: number, visibility = 1): number => (1 + correlation(source, a, b, visibility)) / 2;

/** Repeatable random number between 0 and 1 for pair `i`, so every run shows the same pairs. */
export function draws(i: number, series: number): number {
  let t = (i * 0x9e3779b1 + series * 0x85ebca6b + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Direction written on both photons of pair `i` in the hidden-instruction model, degrees. */
export const instruction = (i: number): number => 180 * draws(i, 1);

/** The instruction rule: pass when the written direction is less than 45 degrees from the polariser. */
export const obeys = (written: number, setting: number): 1 | -1 => (between(written, setting) < 45 ? 1 : -1);

/** Results of pair `i` on both sides. */
export function measure(source: Source, i: number, a: number, b: number, visibility = 1): [1 | -1, 1 | -1] {
  if (source === 'quantum') {
    const first = draws(i, 1) < 0.5 ? 1 : -1;
    return [first, draws(i, 2) < matchChance('quantum', a, b, visibility) ? first : (-first as 1 | -1)];
  }
  const written = instruction(i);
  const noisy = draws(i, 2) >= visibility;
  return [obeys(written, a), noisy ? (draws(i, 3) < 0.5 ? 1 : -1) : obeys(written, b)];
}

/** Statistical uncertainty (one standard deviation) of a correlation from `count` pairs. */
export const correlationError = (e: number, count: number): number => Math.sqrt(Math.max(0, 1 - e * e) / count);

/** The four settings a, a', b, b' for one step angle. */
export const settings = (step: number) => ({ a: [0, 2 * step], b: [step, 3 * step] });

/** Setting combinations [index of a, index of b] with their sign in S. */
export const COMBINATIONS: readonly { a: 0 | 1; b: 0 | 1; sign: 1 | -1 }[] = [
  { a: 0, b: 0, sign: 1 },
  { a: 0, b: 1, sign: -1 },
  { a: 1, b: 0, sign: 1 },
  { a: 1, b: 1, sign: 1 },
];

/** Expected S = E(a,b) - E(a,b') + E(a',b) + E(a',b'). */
export function expectedS(source: Source, step: number, visibility = 1): number {
  const set = settings(step);
  return COMBINATIONS.reduce((sum, c) => sum + c.sign * correlation(source, set.a[c.a], set.b[c.b], visibility), 0);
}

/** Which combination pair `i` meets; both sides choose at random and separately. */
export const chosen = (i: number): number => (draws(i, 5) < 0.5 ? 0 : 2) + (draws(i, 6) < 0.5 ? 0 : 1);

export interface Tally {
  count: number[];
  sum: number[];
  /** Pairs where B gave +1, per combination. */
  passB: number[];
}

export const emptyTally = (): Tally => ({ count: [0, 0, 0, 0], sum: [0, 0, 0, 0], passB: [0, 0, 0, 0] });

/** Adds pair `i` to the tally. */
export function addPair(tally: Tally, source: Source, i: number, step: number, visibility: number): void {
  const k = chosen(i);
  const set = settings(step);
  const [x, y] = measure(source, i, set.a[COMBINATIONS[k].a], set.b[COMBINATIONS[k].b], visibility);
  tally.count[k] += 1;
  tally.sum[k] += x * y;
  if (y > 0) tally.passB[k] += 1;
}

/** Measured S with its uncertainty; null until every combination has been used. */
export function measuredS({ count, sum }: Tally): { s: number; error: number } | null {
  if (count.some((n) => n === 0)) return null;
  const e = sum.map((total, k) => total / count[k]);
  return {
    s: COMBINATIONS.reduce((total, c, k) => total + c.sign * e[k], 0),
    error: Math.sqrt(e.reduce((total, value, k) => total + correlationError(value, count[k]) ** 2, 0)),
  };
}
