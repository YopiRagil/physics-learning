// Boltzmann distribution: random sharing of energy packets, the factor e^(-E/kT), activation, and the partition function of a
// two-level system and of an evenly spaced ladder. Sources: docs/specs/2026-12-24-boltzmann-design.md.
import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE } from './constants';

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

// --- random sharing ---------------------------------------------------------------------------------------------------------

export const PARTICLES = 60;
export const MOVES = 24000;
export type Start = 'equal' | 'one';

export interface Sharing {
  /** Packets of particle i after k moves, at [k * PARTICLES + i]. */
  held: Uint16Array;
  /** Giver and receiver of move k (0-based), or -1 when the chosen giver had nothing. */
  givers: Int8Array;
  takers: Int8Array;
}

/** Each move picks a giver and another particle at random; the giver hands over one packet if it has any. Every division of the
 *  packets is then equally likely in the long run. */
export function share(mean: number, start: Start): Sharing {
  const next = random(7);
  const held = new Uint16Array((MOVES + 1) * PARTICLES);
  const givers = new Int8Array(MOVES).fill(-1);
  const takers = new Int8Array(MOVES).fill(-1);
  for (let i = 0; i < PARTICLES; i += 1) held[i] = start === 'equal' ? mean : i === 0 ? mean * PARTICLES : 0;
  for (let k = 0; k < MOVES; k += 1) {
    const [from, to] = [k * PARTICLES, (k + 1) * PARTICLES];
    held.copyWithin(to, from, to);
    const a = Math.floor(next() * PARTICLES);
    const b = (a + 1 + Math.floor(next() * (PARTICLES - 1))) % PARTICLES;
    if (held[to + a] === 0) continue;
    held[to + a] -= 1;
    held[to + b] += 1;
    givers[k] = a;
    takers[k] = b;
  }
  return { held, givers, takers };
}

export const SNAPSHOTS = 100;
/** Average number of particles with n packets (0..top - 1) over evenly spaced snapshots of the last third of the run. */
export function averages(run: Sharing, top: number): number[] {
  const sum = new Array<number>(top).fill(0);
  for (let s = 0; s < SNAPSHOTS; s += 1) {
    const from = Math.round(MOVES - (s * MOVES) / 3 / SNAPSHOTS) * PARTICLES;
    for (let i = 0; i < PARTICLES; i += 1) if (run.held[from + i] < top) sum[run.held[from + i]] += 1;
  }
  return sum.map((n) => n / SNAPSHOTS);
}

/** Share of particles with n packets when many particles hold `mean` packets on average. */
export const packetShare = (n: number, mean: number): number => (mean / (1 + mean)) ** n / (1 + mean);

// --- the factor -------------------------------------------------------------------------------------------------------------

/** kT in eV. */
export const thermalEnergy = (kelvin: number): number => (BOLTZMANN_CONSTANT * kelvin) / ELEMENTARY_CHARGE;
/** e^(-E/kT), energy in eV. */
export const factor = (energy: number, kelvin: number): number => Math.exp(-energy / thermalEnergy(kelvin));
/** Population of the upper level over the lower one; the upper level has g states. */
export const ratio = (gap: number, g: number, kelvin: number): number => g * factor(gap, kelvin);
export const upperShare = (gap: number, g: number, kelvin: number): number => ratio(gap, g, kelvin) / (1 + ratio(gap, g, kelvin));
/** How many times faster a reaction runs at `to` than at `from`, with the same prefactor (Arrhenius). */
export const speedUp = (barrier: number, from: number, to: number): number => factor(barrier, to) / factor(barrier, from);

export const ATOMS = 100;
export const JUMPS = 900;

/** Upper-level state (1..g) of every atom, 0 for the lower level, after k jumps at [k * ATOMS + i]. One random atom at a time
 *  is given a new state with the Boltzmann chances. All atoms start in the lower level. */
export function hop(upper: number, g: number): Uint8Array {
  const next = random(11);
  const state = new Uint8Array((JUMPS + 1) * ATOMS);
  for (let k = 0; k < JUMPS; k += 1) {
    const to = (k + 1) * ATOMS;
    state.copyWithin(to, k * ATOMS, to);
    const i = Math.floor(next() * ATOMS);
    const u = next();
    state[to + i] = u < upper ? 1 + Math.min(g - 1, Math.floor((u / upper) * g)) : 0;
  }
  return state;
}

// --- partition function; temperature x = kT / step, energies in steps, heat capacity and entropy in k ------------------------

export type System = 'two' | 'ladder';

export interface Thermal {
  z: number;
  energy: number;
  heat: number;
  entropy: number;
}

export function thermal(system: System, x: number, g = 1): Thermal {
  const w = Math.exp(-1 / x);
  if (system === 'two') {
    const z = 1 + g * w;
    const energy = (g * w) / z;
    return { z, energy, heat: (energy * (1 - energy)) / x ** 2, entropy: Math.log(z) + energy / x };
  }
  const z = 1 / (1 - w);
  const energy = w * z;
  return { z, energy, heat: (w * z * z) / x ** 2, entropy: Math.log(z) + energy / x };
}

/** Relative weight of the state n steps up. */
export const weight = (n: number, x: number): number => Math.exp(-n / x);

/** Temperature of the largest heat capacity of a two-level system. */
export function peak(g: number): number {
  let [low, high] = [0.1, 1];
  for (let i = 0; i < 60; i += 1) {
    const [a, b] = [low + (high - low) / 3, high - (high - low) / 3];
    if (thermal('two', a, g).heat < thermal('two', b, g).heat) low = a;
    else high = b;
  }
  return (low + high) / 2;
}

/** ln(N! / (n! (N - n)!)): number of ways to raise n of N two-level particles. */
export function lnWays(total: number, raised: number): number {
  let sum = 0;
  for (let i = 1; i <= raised; i += 1) sum += Math.log((total - raised + i) / i);
  return sum;
}
