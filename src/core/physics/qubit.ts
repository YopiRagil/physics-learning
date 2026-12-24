// Spin and qubits: Stern-Gerlach splitting, one qubit on the Bloch sphere, and Grover's search on a few qubits.
// Sources: docs/specs/2026-12-24-qubit-design.md.
export const BOHR_MAGNETON = 9.274e-24; // J/T
export const SILVER_MASS = 1.791e-25; // kg, 107.87 u
export const MAGNET = { length: 0.035, speed: 550 }; // example magnet (m) and atom speed (m/s)

/** Distance between the two spots right behind the magnet, m, for a field gradient in T/m. The moment of silver is one Bohr magneton. */
export function splitting(gradient: number): number {
  const time = MAGNET.length / MAGNET.speed;
  return ((BOHR_MAGNETON * gradient) / SILVER_MASS) * time * time;
}

/** Chance that a spin found along one direction is found along a direction turned by `angle` rad. */
export const chanceAlong = (angle: number): number => Math.cos(angle / 2) ** 2;

/** Arrow on the Bloch sphere; z = 1 is state 0, z = -1 is state 1. */
export type Bloch = readonly [number, number, number];

/** Turns `v` by `angle` rad about the unit vector `axis` (right-hand rule). */
export function rotate([x, y, z]: Bloch, [a, b, c]: Bloch, angle: number): Bloch {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const along = (a * x + b * y + c * z) * (1 - cos);
  return [x * cos + (b * z - c * y) * sin + a * along, y * cos + (c * x - a * z) * sin + b * along, z * cos + (a * y - b * x) * sin + c * along];
}

const HALF = Math.SQRT1_2;

/** Each gate is half a turn about an axis; the global phase does not show on the sphere. */
export const GATES: Record<string, { name: string; axis: Bloch } | null> = {
  none: null,
  x: { name: 'X', axis: [1, 0, 0] },
  z: { name: 'Z', axis: [0, 0, 1] },
  h: { name: 'H', axis: [HALF, 0, HALF] },
};

export const chanceZero = ([, , z]: Bloch): number => (1 + z) / 2;

/** Grover: the angle whose sine is the start amplitude of one item out of `n`. */
export const stepAngle = (n: number): number => Math.asin(1 / Math.sqrt(n));

export const chanceFound = (n: number, rounds: number): number => Math.sin((2 * rounds + 1) * stepAngle(n)) ** 2;

/** First number of rounds at which the chance is largest. */
export const bestRounds = (n: number): number => Math.round(Math.PI / (4 * stepAngle(n)) - 0.5);

export interface Amplitudes {
  /** Amplitude of the item that is searched. */
  wanted: number;
  /** Amplitude of each other item. */
  other: number;
}

export const average = (n: number, { wanted, other }: Amplitudes): number => (wanted + (n - 1) * other) / n;

/** One round, step by step: flip the sign of the wanted item, then mirror every amplitude in the average. */
export function round(n: number, before: Amplitudes): { marked: Amplitudes; mean: number; after: Amplitudes } {
  const marked = { wanted: -before.wanted, other: before.other };
  const mean = average(n, marked);
  return { marked, mean, after: { wanted: 2 * mean - marked.wanted, other: 2 * mean - marked.other } };
}

/** Amplitudes after `rounds` rounds, starting from equal ones. */
export function search(n: number, rounds: number): Amplitudes {
  let now: Amplitudes = { wanted: 1 / Math.sqrt(n), other: 1 / Math.sqrt(n) };
  for (let i = 0; i < rounds; i += 1) now = round(n, now).after;
  return now;
}
