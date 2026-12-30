// Zeeman effect: normal triplet, polarization by viewing angle, Lande factors, and the exact 3p doublet of sodium in any field.
// Sources and unverified values: docs/specs/2026-12-30-zeeman-design.md.
import { ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';
import { BOHR_MAGNETON } from './qubit';

export { BOHR_MAGNETON };

export const CADMIUM = 643.8; // nm, 1D2 -> 1P1, both levels without spin
export const IRON = { wavelength: 630.25, g: 2.5 }; // nm, Fe I triplet used for sunspots

/** Shift of one side line, nm; `g` is 1 for the normal triplet. */
export const shift = (wavelength: number, field: number, g = 1): number =>
  (wavelength * wavelength * 1e-9 * g * BOHR_MAGNETON * field) / (PLANCK_CONSTANT * SPEED_OF_LIGHT);

/** Step between neighbouring levels, micro-electronvolt. */
export const step = (field: number, g = 1): number => (g * BOHR_MAGNETON * field * 1e6) / ELEMENTARY_CHARGE;

/** Full width at half maximum profile, 1 at the centre. */
export const peak = (offset: number, width: number): number => Math.exp(-4 * Math.LN2 * (offset / width) ** 2);

/** Example sunspot: field at `r` spot radii from its centre, T. */
export const spotField = (centre: number, r: number): number => centre / (1 + r * r);

/** The part of the light that goes to a viewer at `angle` from the field; a filter passes one direction of vibration. */
export type Filter = 'none' | 'along' | 'across';
export function seen(angle: number, filter: Filter): { pi: number; sigma: number } {
  const c = Math.cos(angle) ** 2;
  if (filter === 'along') return { pi: 1 - c, sigma: c / 2 };
  if (filter === 'across') return { pi: 0, sigma: 0.5 };
  return { pi: 1 - c, sigma: (1 + c) / 2 };
}

export interface Jump {
  from: number; // m of the upper level
  to: number; // m of the lower level
  /** Total strength, summed over all directions; every upper state adds up to 1. */
  strength: number;
}

/** Jumps of cadmium 1D2 -> 1P1 with their squared Clebsch-Gordan coefficients. */
export const CADMIUM_JUMPS: Jump[] = [2, 1, 0, -1, -2].flatMap((m) =>
  [1, 0, -1]
    .filter((q) => Math.abs(m - q) <= 1)
    .map((q) => ({ from: m, to: m - q, strength: q === 0 ? (4 - m * m) / 6 : ((2 + q * m) * (1 + q * m)) / 12 })),
);

/** Lande factor with an electron spin factor of exactly 2. */
export const lande = (l: number, j: number, s = 0.5): number => 1 + (j * (j + 1) + s * (s + 1) - l * (l + 1)) / (2 * j * (j + 1));

// Sodium 3p doublet. Level energies in wavenumbers (cm^-1), which are proportional to energy.
export const D1 = 589.592; // nm, in air
export const D2 = 588.995;
const D1_WAVENUMBER = 16956.17;
export const FINE = 17.196; // cm^-1, distance of 3p3/2 above 3p1/2
export const MAGNETON_WAVENUMBER = BOHR_MAGNETON / (PLANCK_CONSTANT * SPEED_OF_LIGHT * 100); // cm^-1 per T
const CENTRE = D1_WAVENUMBER + (2 / 3) * FINE;
/** Field at which mu_B B equals the fine-structure distance, T. */
export const CROSS_FIELD = FINE / MAGNETON_WAVENUMBER;

export interface PState {
  j: 0.5 | 1.5; // the zero-field level it comes from
  m: number;
  energy: number; // cm^-1, from the centre of gravity of 3p
  /** Shares of (m_l = m - 1/2, spin up) and (m_l = m + 1/2, spin down). */
  up: number;
  down: number;
}

/** Exact states of A L.S + mu_B B (L_z + 2 S_z) for l = 1; diamagnetism and the nuclear spin are left out. */
export function pStates(field: number): PState[] {
  const a = (2 / 3) * FINE;
  const b = MAGNETON_WAVENUMBER * field;
  const states: PState[] = [
    { j: 1.5, m: 1.5, energy: a / 2 + 2 * b, up: 1, down: 0 },
    { j: 1.5, m: -1.5, energy: a / 2 - 2 * b, up: 0, down: 1 },
  ];
  for (const m of [0.5, -0.5]) {
    const upper = (a / 2) * (m - 0.5) + b * (m + 0.5); // <up|H|up>
    const lower = (-a / 2) * (m + 0.5) + b * (m - 0.5); // <down|H|down>
    const mix = a / Math.SQRT2;
    const half = (upper - lower) / 2;
    const root = Math.hypot(half, mix);
    const share = (1 + half / root) / 2; // of spin up in the higher state
    states.push({ j: 1.5, m, energy: (upper + lower) / 2 + root, up: share, down: 1 - share });
    states.push({ j: 0.5, m, energy: (upper + lower) / 2 - root, up: 1 - share, down: share });
  }
  return states;
}

export interface Line {
  j: 0.5 | 1.5;
  from: number;
  to: number;
  /** 0 for pi, +1 or -1 for sigma. */
  q: number;
  strength: number;
  wavelength: number; // nm, in air
}

/** All allowed lines from 3p to 3s. The spin does not turn in the jump, so the strength is the share with that spin. */
export function sodiumLines(field: number): Line[] {
  const b = MAGNETON_WAVENUMBER * field;
  const lines: Line[] = [];
  for (const p of pStates(field)) for (const to of [0.5, -0.5]) {
    const q = p.m - to;
    const strength = to > 0 ? p.up : p.down;
    if (Math.abs(q) > 1 || strength < 1e-12) continue;
    const wavenumber = CENTRE + p.energy - 2 * to * b;
    lines.push({ j: p.j, from: p.m, to, q, strength, wavelength: (D1 * D1_WAVENUMBER) / wavenumber });
  }
  return lines;
}

/** Brightness seen from the side: pi lines in full, sigma lines by half. */
export const sideView = (q: number): number => (q === 0 ? 1 : 0.5);
