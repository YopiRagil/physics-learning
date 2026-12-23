// Magnetic resonance of protons: precession, relaxation after a pulse, and reading positions with a field gradient.
// See docs/specs/2026-12-23-magnetic-resonance-design.md for the sources.
import { BOLTZMANN_CONSTANT, PLANCK_CONSTANT } from './constants';

/** Proton gyromagnetic ratio over 2 pi, Hz/T (CODATA 2022). */
export const GAMMA_BAR = 42.577478461e6;
export const larmor = (field: number) => GAMMA_BAR * field;

/** Share of protons by which "along the field" outnumbers "against the field": tanh(h f / 2 k T). */
export const alignment = (field: number, temperature = 310) => Math.tanh((PLANCK_CONSTANT * larmor(field)) / (2 * BOLTZMANN_CONSTANT * temperature));

/** Example strength of the turning radio field, T. */
export const RADIO_FIELD = 10e-6;
/** Length of the pulse that tips the magnetization by `angle` rad, s. */
export const pulseLength = (angle: number) => angle / (2 * Math.PI * GAMMA_BAR * RADIO_FIELD);
/** Largest tip, rad, when the radio frequency misses the Larmor frequency by `offset` Hz. */
export const largestTip = (offset: number) => (offset === 0 ? Math.PI : 2 * Math.atan((GAMMA_BAR * RADIO_FIELD) / Math.abs(offset)));

/** Approximate relaxation times at 1.5 T, ms. */
export const MATERIALS = {
  fat: { name: 'Lemak', t1: 245, t2: 70 },
  white: { name: 'Materi putih otak', t1: 780, t2: 90 },
  gray: { name: 'Materi kelabu otak', t1: 920, t2: 100 },
  fluid: { name: 'Cairan otak (mirip air)', t1: 4350, t2: 2200 },
};
export type MaterialKey = keyof typeof MATERIALS;

/** Magnetization along and across the field, as parts of M0, t ms after a pulse of `flip` rad. */
export const along = (flip: number, t1: number, t: number) => 1 - (1 - Math.cos(flip)) * Math.exp(-t / t1);
export const across = (flip: number, t2: number, t: number) => Math.sin(flip) * Math.exp(-t / t2);

/** Two tubes of water, 1 cm wide; the second holds 60% as much. `centre` in m. */
export interface Tube {
  centre: number;
  amount: number;
}
export const TUBE_WIDTH = 0.01;
export const tubes = (gap: number): Tube[] => [{ centre: -gap / 2, amount: 1 }, { centre: gap / 2, amount: 0.6 }];

const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));

/** Signal at t s from the middle of the readout, relative to the frequency at x = 0: real and imaginary part. */
export function readout(list: Tube[], gradient: number, t: number): [number, number] {
  let [re, im] = [0, 0];
  for (const { centre, amount } of list) {
    const size = amount * sinc(GAMMA_BAR * gradient * TUBE_WIDTH * t);
    const turn = 2 * Math.PI * GAMMA_BAR * gradient * centre * t;
    re += size * Math.cos(turn);
    im += size * Math.sin(turn);
  }
  return [re, im];
}

/** Smallest distance that the readout separates, m: 1 / (gamma-bar G T). */
export const resolution = (gradient: number, duration: number) => 1 / (GAMMA_BAR * gradient * duration);

/** Picture along x from the part of the readout measured so far (Fourier transform); 1 is the true height of the full tube. */
export function profile(list: Tube[], gradient: number, duration: number, part: number, xs: number[]): number[] {
  // fast enough sampling for everything within 6 cm of the middle
  const n = Math.max(80, Math.ceil(3 * GAMMA_BAR * gradient * 0.12 * duration * part));
  const dt = (duration * part) / n;
  const samples = Array.from({ length: n }, (_, i) => {
    const t = -duration / 2 + (i + 0.5) * dt;
    return { t, s: readout(list, gradient, t) };
  });
  return xs.map((x) => {
    let [re, im] = [0, 0];
    for (const { t, s } of samples) {
      const turn = -2 * Math.PI * GAMMA_BAR * gradient * x * t;
      re += s[0] * Math.cos(turn) - s[1] * Math.sin(turn);
      im += s[0] * Math.sin(turn) + s[1] * Math.cos(turn);
    }
    return Math.hypot(re, im) * dt * GAMMA_BAR * gradient * TUBE_WIDTH;
  });
}
