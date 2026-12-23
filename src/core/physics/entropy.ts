// Entropy three ways: gas spreading through a box, heat between two blocks, and energy quanta shared by two solids. SI units.
// See docs/specs/2026-12-23-entropy-design.md.

export const BOLTZMANN = 1.380649e-23; // J/K
export const COPPER = 385; // J/(kg K)

/** Repeatable random numbers in [0, 1), so that every run shows the same motion. */
export function randomFrom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Position after bouncing between two walls. */
export function bounce(start: number, travelled: number, low: number, high: number): { at: number; forward: boolean } {
  const width = high - low;
  const s = (((start - low + travelled) % (2 * width)) + 2 * width) % (2 * width);
  return s < width ? { at: low + s, forward: true } : { at: high - (s - width), forward: false };
}

export interface Molecule {
  x: number; // -1..0, start in the left half
  y: number; // 0..1
  z: number; // 0..1
  vx: number; // half boxes per second
  vy: number;
  vz: number;
}

export function molecules(count: number): Molecule[] {
  const next = randomFrom(7);
  const speed = () => (0.1 + 1.5 * next()) * (next() < 0.5 ? -1 : 1);
  return Array.from({ length: count }, () => ({ x: -next(), y: next(), z: next(), vx: speed(), vy: speed(), vz: speed() }));
}

/** Where a molecule is along the box, when the wall in the middle is taken away at `open`. */
export function placeAt(m: Molecule, time: number, open: number): number {
  const before = bounce(m.x, m.vx * Math.min(time, open), -1, 0);
  if (time <= open) return before.at;
  const speed = before.forward ? m.vx : -m.vx;
  return bounce(before.at, speed * (time - open), -1, 1).at;
}

export interface Blocks {
  hot: number; // K
  cold: number; // K
  hotMass: number; // kg
  coldMass: number; // kg
}

export const balanceOf = (b: Blocks) => (b.hotMass * b.hot + b.coldMass * b.cold) / (b.hotMass + b.coldMass);

/** State after `heat` joules went from the hot to the cold copper block. */
export function afterHeat(b: Blocks, heat: number) {
  const hot = b.hot - heat / (b.hotMass * COPPER);
  const cold = b.cold + heat / (b.coldMass * COPPER);
  const lost = b.hotMass * COPPER * Math.log(hot / b.hot);
  const gained = b.coldMass * COPPER * Math.log(cold / b.cold);
  return { hot, cold, lost, gained, total: lost + gained };
}

const LOG_FACTORIAL = [0];
for (let n = 1; n <= 400; n += 1) LOG_FACTORIAL.push(LOG_FACTORIAL[n - 1] + Math.log(n));

/** ln of the number of ways to share `quanta` over `cells` oscillators (Einstein solid). */
export const logWays = (cells: number, quanta: number) => LOG_FACTORIAL[quanta + cells - 1] - LOG_FACTORIAL[quanta] - LOG_FACTORIAL[cells - 1];

/** Quanta per oscillator after a number of random hops; the first `left` oscillators belong to the left solid. */
export function hop(left: number, right: number, quanta: number, inLeft: number, hops: number): number[] {
  const cells = new Array<number>(left + right).fill(0);
  for (let i = 0; i < inLeft; i += 1) cells[i % left] += 1;
  for (let i = 0; i < quanta - inLeft; i += 1) cells[left + (i % right)] += 1;
  const next = randomFrom(11);
  for (let i = 0; i < hops; i += 1) {
    const from = Math.floor(next() * cells.length);
    const to = Math.floor(next() * cells.length);
    if (cells[from] > 0) {
      cells[from] -= 1;
      cells[to] += 1;
    }
  }
  return cells;
}
