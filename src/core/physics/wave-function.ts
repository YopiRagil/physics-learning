/** Uncertainty, wave packets and the harmonic well of quantum mechanics. Lengths in nm, times in fs unless stated. */
import { ELECTRON_MASS, ELEMENTARY_CHARGE, PLANCK_CONSTANT } from './constants';

export const HBAR = PLANCK_CONSTANT / (2 * Math.PI); // J s
export const PARTICLES: Record<string, { name: string; mass: number }> = {
  electron: { name: 'Elektron', mass: ELECTRON_MASS },
  proton: { name: 'Proton', mass: 1.67262192e-27 },
};

/** Smallest spread that a slit leaves; position spread in nm, speed in m/s, screen distance in nm. */
export function slit(kind: string, spread: number, speed: number, distance: number) {
  const mass = PARTICLES[kind].mass;
  const momentum = HBAR / (2 * spread * 1e-9); // kg m/s
  const sideways = momentum / mass; // m/s
  const turn = sideways / speed; // rad, small angle
  return { momentum, sideways, turn, trace: Math.hypot(spread, turn * distance) };
}

const DRIFT = (HBAR / ELECTRON_MASS) * 1e3; // ħ/m of the electron in nm²/fs

/** Width in nm of a free electron packet after a time. */
export const packetWidth = (start: number, time: number) => start * Math.hypot(1, (DRIFT * time) / (2 * start ** 2));
export const doublingTime = (start: number) => (Math.sqrt(3) * 2 * start ** 2) / DRIFT;
/** Wave number in 1/nm for a speed in nm/fs (1 nm/fs is 1000 km/s). */
export const waveNumber = (speed: number) => speed / DRIFT;

export interface Part { k: number; weight: number }

/** Plane waves within three spreads around the middle; the weights add up to 1. */
export function packetParts(start: number, speed: number, count: number): Part[] {
  const middle = waveNumber(speed);
  const spread = 1 / (2 * start);
  const list = Array.from({ length: count }, (_, i) => {
    const off = count === 1 ? 0 : -3 + (6 * i) / (count - 1);
    return { k: middle + off * spread, weight: Math.exp(-(off ** 2) / 4) };
  });
  const total = list.reduce((sum, part) => sum + part.weight, 0);
  return list.map((part) => ({ ...part, weight: part.weight / total }));
}

/** Distance in nm after which a finite sum of waves repeats itself. */
export const repeatLength = (start: number, count: number) => (count === 1 ? 0 : (2 * Math.PI * (count - 1) * 2 * start) / 6);

export function packetWave(parts: Part[], x: number, time: number) {
  let [re, im] = [0, 0];
  for (const { k, weight } of parts) {
    const phase = k * x - (DRIFT * k * k * time) / 2;
    re += weight * Math.cos(phase);
    im += weight * Math.sin(phase);
  }
  return { re, im, size: Math.hypot(re, im) };
}

/** Length unit in nm and period in fs of an electron in a harmonic well with a level spacing in eV. */
export function well(spacing: number) {
  const energy = spacing * ELEMENTARY_CHARGE;
  return { unit: (HBAR / Math.sqrt(ELECTRON_MASS * energy)) * 1e9, period: (PLANCK_CONSTANT / energy) * 1e15 };
}

/** Stationary states 0..top at a position in length units. */
export function wellStates(x: number, top: number): number[] {
  const list = [Math.PI ** -0.25 * Math.exp((-x * x) / 2)];
  if (top > 0) list.push(Math.SQRT2 * x * list[0]);
  for (let n = 2; n <= top; n += 1) list.push(Math.sqrt(2 / n) * x * list[n - 1] - Math.sqrt((n - 1) / n) * list[n - 2]);
  return list;
}

export type Mix = 'one' | 'two' | 'swing';

/** Amount of every stationary state: one state n, equal parts of n and n + 1, or the swinging packet with mean n. */
export function mixture(kind: Mix, n: number): number[] {
  if (kind === 'one') return Array.from({ length: n + 1 }, (_, k) => (k === n ? 1 : 0));
  if (kind === 'two') return Array.from({ length: n + 2 }, (_, k) => (k >= n ? Math.SQRT1_2 : 0));
  const list = [Math.exp(-n / 2)];
  for (let k = 1; k <= 28; k += 1) list.push(list[k - 1] * Math.sqrt(n / k));
  return list;
}

/** Wave function at a position in length units and a phase ωt. */
export function wellWave(amounts: number[], x: number, phase: number) {
  const states = wellStates(x, amounts.length - 1);
  let [re, im] = [0, 0];
  amounts.forEach((amount, k) => {
    if (amount === 0) return;
    re += amount * states[k] * Math.cos((k + 0.5) * phase);
    im -= amount * states[k] * Math.sin((k + 0.5) * phase);
  });
  return { re, im, chance: re * re + im * im };
}

/** Largest swing of the mean position, in length units. */
export const swing = (kind: Mix, n: number) => (kind === 'one' ? 0 : kind === 'two' ? Math.sqrt((n + 1) / 2) : Math.sqrt(2 * n));
/** Mean energy in level spacings. */
export const meanLevel = (kind: Mix, n: number) => (kind === 'two' ? n + 1 : n + 0.5);
