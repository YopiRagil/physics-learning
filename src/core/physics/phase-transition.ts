// Two-dimensional Ising model on a square lattice with periodic edges: Metropolis steps, exact results for the infinite lattice
// (Onsager, Yang) and for finite ones (Kaufman), clusters and mean field. Energies are in units of the coupling J and
// temperatures T mean kT/J. Sources: docs/specs/2026-12-24-phase-transition-design.md.

/** Repeatable random numbers between 0 and 1. */
export function random(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Critical temperature kT_c/J = 2 / ln(1 + sqrt 2) = 2.269. */
export const CRITICAL = 2 / Math.log(1 + Math.SQRT2);

// --- Metropolis simulation --------------------------------------------------------------------------------------------------

export type Start = 'random' | 'up';

/** Sum of the four neighbours of site i on an n by n lattice with periodic edges. */
export function neighbours(s: Int8Array, n: number, i: number): number {
  const [row, col] = [Math.floor(i / n), i % n];
  return s[row * n + ((col + 1) % n)] + s[row * n + ((col + n - 1) % n)] + s[((row + 1) % n) * n + col] + s[((row + n - 1) % n) * n + col];
}

/** Chance that Metropolis accepts an energy change dE (in J): 1 when the energy falls, e^(-dE/kT) otherwise. */
export const accept = (dE: number, temperature: number): number => (dE <= 0 ? 1 : Math.exp(-dE / temperature));
/** Energy change (in J) when spin s flips: 2 s (sum of the neighbours + h). */
export const flipCost = (s: number, sum: number, field = 0): number => 2 * s * (sum + field);

/** One sweep: n * n randomly chosen spins each get one chance to flip. */
function sweep(s: Int8Array, n: number, temperature: number, field: number, next: () => number): void {
  const chance = new Float64Array(10); // [(s + 1) / 2 * 5 + (sum + 4) / 2]
  for (const spin of [-1, 1]) for (let sum = -4; sum <= 4; sum += 2) chance[((spin + 1) / 2) * 5 + (sum + 4) / 2] = accept(flipCost(spin, sum, field), temperature);
  for (let step = 0; step < n * n; step += 1) {
    const i = Math.floor(next() * n * n);
    const p = chance[((s[i] + 1) / 2) * 5 + (neighbours(s, n, i) + 4) / 2];
    if (p >= 1 || next() < p) s[i] = -s[i] as -1 | 1;
  }
}

export interface Run {
  n: number;
  sweeps: number;
  /** All spins after k sweeps, at [k * n * n + i]. */
  spins: Int8Array;
  /** Magnetisation per spin after k sweeps. */
  m: Float64Array;
}

const average = (s: Int8Array) => s.reduce((sum, x) => sum + x, 0) / s.length;

export function simulate(first: Int8Array, n: number, sweeps: number, temperature: (k: number) => number, field = 0, seed = 11): Run {
  const spins = new Int8Array((sweeps + 1) * n * n);
  const m = new Float64Array(sweeps + 1);
  const now = Int8Array.from(first);
  const next = random(seed);
  for (let k = 0; k <= sweeps; k += 1) {
    if (k > 0) sweep(now, n, temperature(k), field, next);
    spins.set(now, k * n * n);
    m[k] = average(now);
  }
  return { n, sweeps, spins, m };
}

export function initial(n: number, start: Start, seed = 5): Int8Array {
  const next = random(seed);
  return Int8Array.from({ length: n * n }, () => (start === 'up' || next() < 0.5 ? 1 : -1));
}

/** One Wolff cluster flip: grows a cluster of equal spins with bond chance 1 - e^(-2J/kT) and turns it over. */
function wolff(s: Int8Array, n: number, temperature: number, next: () => number): void {
  const p = 1 - Math.exp(-2 / temperature);
  const from = Math.floor(next() * n * n);
  const spin = s[from];
  s[from] = -spin as -1 | 1;
  const todo = [from];
  while (todo.length > 0) {
    const i = todo.pop() as number;
    const [row, col] = [Math.floor(i / n), i % n];
    for (const j of [row * n + ((col + 1) % n), row * n + ((col + n - 1) % n), ((row + 1) % n) * n + col, ((row + n - 1) % n) * n + col]) {
      if (s[j] === spin && next() < p) {
        s[j] = -spin as -1 | 1;
        todo.push(j);
      }
    }
  }
}

/** A lattice in thermal equilibrium: Wolff clusters for the large scales and Metropolis sweeps for the small ones. */
export function equilibrium(n: number, temperature: number, seed = 3, rounds = 60): Int8Array {
  const s = initial(n, temperature < CRITICAL ? 'up' : 'random', seed);
  const next = random(seed + 100);
  for (let r = 0; r < rounds; r += 1) {
    wolff(s, n, temperature, next);
    if (r % 2 === 0) sweep(s, n, temperature, 0, next);
  }
  return s;
}

/** Mean |m| of the n by n lattice, measured with Wolff clusters. Used once to make the table MEASURED. */
export function measure(n: number, temperature: number, rounds: number, seed = 1): number {
  const s = equilibrium(n, temperature, seed, 300);
  const next = random(seed + 1);
  let sum = 0;
  for (let r = 0; r < rounds; r += 1) {
    wolff(s, n, temperature, next);
    if (r % 4 === 0) sweep(s, n, temperature, 0, next);
    sum += Math.abs(average(s));
  }
  return sum / rounds;
}

/** Energy per spin in J: -(sum over bonds) / N - h m. */
export function energy(s: Int8Array, n: number, field = 0): number {
  let bonds = 0;
  for (let i = 0; i < n * n; i += 1) bonds += (s[i] * neighbours(s, n, i)) / 2;
  return -bonds / (n * n) - field * average(s);
}

/** Share of neighbour pairs that point in opposite directions. */
export const brokenShare = (s: Int8Array, n: number): number => (1 + energy(s, n) / 2) / 2;

// --- clusters ---------------------------------------------------------------------------------------------------------------

export interface Clusters {
  /** Cluster number of every site. */
  label: Int32Array;
  sizes: number[];
  /** Number of the largest cluster. */
  largest: number;
}

/** Fortuin-Kasteleyn clusters: equal neighbours are joined with chance 1 - e^(-2J/kT), across the periodic edges as well. Unlike
 *  plain groups of touching equal spins, their size follows the correlation length. `seed` fixes the joints. */
export function clusters(s: Int8Array, n: number, temperature: number, seed: number): Clusters {
  const next = random(seed);
  const p = 1 - Math.exp(-2 / temperature);
  const joints = Uint8Array.from({ length: 2 * n * n }, () => (next() < p ? 1 : 0)); // to the right and downward neighbour
  const label = new Int32Array(n * n).fill(-1);
  const sizes: number[] = [];
  const todo: number[] = [];
  for (let from = 0; from < n * n; from += 1) {
    if (label[from] >= 0) continue;
    const id = sizes.length;
    label[from] = id;
    todo.push(from);
    let size = 0;
    while (todo.length > 0) {
      const i = todo.pop() as number;
      size += 1;
      const [row, col] = [Math.floor(i / n), i % n];
      const [right, left, down, above] = [row * n + ((col + 1) % n), row * n + ((col + n - 1) % n), ((row + 1) % n) * n + col, ((row + n - 1) % n) * n + col];
      for (const [j, joint] of [[right, 2 * i], [left, 2 * left], [down, 2 * i + 1], [above, 2 * above + 1]]) {
        if (label[j] < 0 && s[j] === s[i] && joints[joint] === 1) {
          label[j] = id;
          todo.push(j);
        }
      }
    }
    sizes.push(size);
  }
  return { label, sizes, largest: sizes.indexOf(Math.max(...sizes)) };
}

/** Average number of clusters per snapshot in the size classes 1, 2-3, 4-7, ..., over `samples` states a few cluster flips apart. */
export function clusterCounts(first: Int8Array, n: number, temperature: number, classes: number, samples = 20): number[] {
  const s = Int8Array.from(first);
  const next = random(77);
  const count = new Array<number>(classes).fill(0);
  for (let k = 0; k < samples; k += 1) {
    for (let r = 0; r < 3; r += 1) wolff(s, n, temperature, next);
    sweep(s, n, temperature, 0, next);
    for (const size of clusters(s, n, temperature, 1000 + k).sizes) count[Math.floor(Math.log2(size))] += 1;
  }
  return count.map((c) => c / samples);
}

// --- exact results without a field ------------------------------------------------------------------------------------------

/** Spontaneous magnetisation of the infinite lattice: [1 - sinh^-4(2J/kT)]^(1/8) below T_c, 0 above. */
export const spontaneous = (temperature: number): number => (temperature >= CRITICAL ? 0 : (1 - Math.sinh(2 / temperature) ** -4) ** 0.125);

/** Mean-field magnetisation m = tanh(m T_c / T) for a temperature given as T / T_c. */
export function meanField(t: number): number {
  if (t >= 1) return 0;
  let [low, high] = [1e-9, 1];
  for (let i = 0; i < 60; i += 1) {
    const mid = (low + high) / 2;
    if (Math.tanh(mid / t) > mid) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

/** Correlation length along a lattice axis, in lattice spacings: 1/xi = |ln coth K - 2K| above T_c and twice that below. */
export function correlationLength(temperature: number): number {
  const K = 1 / temperature;
  const rate = Math.abs(Math.log(1 / Math.tanh(K)) - 2 * K);
  return rate < 1e-12 ? Infinity : 1 / (temperature < CRITICAL ? 2 * rate : rate);
}

/** Complete elliptic integrals K(k) and E(k), from the arithmetic-geometric mean. */
function elliptic(k: number): [number, number] {
  let [a, b, c, sum, power] = [1, Math.sqrt(1 - k * k), k, (k * k) / 2, 1];
  while (Math.abs(c) > 1e-15) {
    [a, b, c] = [(a + b) / 2, Math.sqrt(a * b), (a - b) / 2];
    sum += power * c * c;
    power *= 2;
  }
  const first = Math.PI / (2 * a);
  return [first, first * (1 - sum)];
}

/** Heat capacity per spin of the infinite lattice in units of k (Onsager); grows like -ln|T - T_c|. */
export function heatInfinite(temperature: number): number {
  const K = 1 / temperature;
  const modulus = Math.min(1 - 1e-15, (2 * Math.sinh(2 * K)) / Math.cosh(2 * K) ** 2);
  const other = 2 * Math.tanh(2 * K) ** 2 - 1;
  const [K1, E1] = elliptic(modulus);
  return (2 / Math.PI) * (K / Math.tanh(2 * K)) ** 2 * (2 * K1 - 2 * E1 - (1 - other) * (Math.PI / 2 + other * K1));
}

/** ln Z of the n by n lattice with periodic edges, n even (Kaufman). */
export function logPartition(n: number, K: number): number {
  const gamma = (l: number) => (l === 0 ? 2 * K + Math.log(Math.tanh(K)) : Math.acosh(Math.cosh(2 * K) / Math.tanh(2 * K) - Math.cos((Math.PI * l) / n)));
  // ln of the four products, keeping the sign of the last one
  const logs = [0, 0, 0, 0];
  let sign = 1;
  for (let r = 0; r < n; r += 1) {
    const [odd, even] = [(n * gamma(2 * r + 1)) / 2, (n * gamma(2 * r)) / 2];
    logs[0] += odd + Math.log1p(Math.exp(-2 * odd));
    logs[1] += odd + Math.log1p(-Math.exp(-2 * odd));
    const size = Math.abs(even);
    logs[2] += size + Math.log1p(Math.exp(-2 * size));
    logs[3] += size + Math.log1p(-Math.exp(-2 * size));
    if (even < 0) sign = -sign;
  }
  const top = Math.max(...logs);
  const sum = Math.exp(logs[0] - top) + Math.exp(logs[1] - top) + Math.exp(logs[2] - top) + sign * Math.exp(logs[3] - top);
  return -Math.LN2 + ((n * n) / 2) * Math.log(2 * Math.sinh(2 * K)) + top + Math.log(sum);
}

/** Heat capacity per spin of the n by n lattice in units of k: K^2 d2(ln Z)/dK2 / N. */
export function heatFinite(n: number, temperature: number): number {
  const K = 1 / temperature;
  const d = 5e-4;
  // the step is moved off K_c, where one factor of the formula passes through zero
  const at = (x: number) => logPartition(n, x + 1.3e-9);
  return (K * K * (at(K + d) - 2 * at(K) + at(K - d))) / (d * d) / (n * n);
}

// --- measured finite lattices -----------------------------------------------------------------------------------------------

export const SIZES = [8, 16, 32, 64] as const;
export type Size = (typeof SIZES)[number];
/** T / T_c of the first and last entry of MEASURED, and the step between them. */
export const TABLE = { from: 0.8, to: 1.2, step: 0.02 };
/** Mean |m| of finite lattices from `measure` (20.000 clusters per value, 60.000 for n = 8 and 16). */
export const MEASURED: Record<Size, number[]> = {
  8: [0.955, 0.946, 0.936, 0.925, 0.912, 0.897, 0.879, 0.86, 0.834, 0.808, 0.777, 0.745, 0.712, 0.674, 0.639, 0.609, 0.575, 0.544, 0.509, 0.482, 0.455],
  16: [0.954, 0.946, 0.937, 0.926, 0.912, 0.896, 0.875, 0.849, 0.815, 0.772, 0.71, 0.647, 0.578, 0.511, 0.446, 0.392, 0.347, 0.314, 0.284, 0.261, 0.242],
  32: [0.954, 0.946, 0.937, 0.926, 0.913, 0.896, 0.875, 0.849, 0.809, 0.75, 0.655, 0.523, 0.401, 0.31, 0.243, 0.208, 0.175, 0.156, 0.139, 0.131, 0.117],
  64: [0.954, 0.946, 0.937, 0.926, 0.913, 0.896, 0.876, 0.849, 0.81, 0.747, 0.596, 0.363, 0.215, 0.155, 0.121, 0.104, 0.086, 0.076, 0.073, 0.066, 0.058],
};

/** Mean |m| of a finite lattice at T / T_c = t, between the measured points along a straight line. */
export function measured(n: Size, t: number): number {
  const list = MEASURED[n];
  const place = Math.min(list.length - 1, Math.max(0, (t - TABLE.from) / TABLE.step));
  const i = Math.min(list.length - 2, Math.floor(place + 1e-9));
  return list[i] + (list[i + 1] - list[i]) * (place - i);
}
