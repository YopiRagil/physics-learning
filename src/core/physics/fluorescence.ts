// Fluorescence and afterglow. SI units unless a name says otherwise (nm, eV). Shares are 0..1.
// Sources and example values: docs/specs/2026-12-28-fluorescence-design.md.
import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

/** Energy of one photon of this wavelength (nm), eV. */
export const photonEnergy = (nm: number): number => (PLANCK_CONSTANT * SPEED_OF_LIGHT) / (nm * 1e-9) / ELEMENTARY_CHARGE;

// ---- Dasar: which lamp makes what glow ----
export type LampId = 'red' | 'green' | 'blue' | 'uv';
/** Peak wavelengths of example lamps, nm. */
export const LAMPS: Record<LampId, number> = { red: 630, green: 530, blue: 450, uv: 365 };
/** Smallest photon energy that still works, eV. Rounded example limits read from absorption ranges. */
export const NEEDED = { marker: 2.5, star: 2.7, brightener: 3.1 };
export const works = (lamp: LampId, needed: number): boolean => photonEnergy(LAMPS[lamp]) >= needed;
/** How well the star takes up each colour, relative to ultraviolet (example). */
const STAR_UPTAKE: Record<LampId, number> = { red: 0, green: 0, blue: 0.35, uv: 1 };
const CHARGE_RATE = 0.01; // per second for each brightness step of the ultraviolet lamp (example)
export const STAR_EMPTYING = 120; // s until half of a full store is gone (example)
/** Share of the star's store that is filled after `seconds` under the lamp. */
export const starStore = (lamp: LampId, brightness: number, seconds: number): number => 1 - Math.exp(-CHARGE_RATE * STAR_UPTAKE[lamp] * brightness * seconds);
/** Share still stored `seconds` after the lamp went off (same law as trapLeft). */
export const starLeft = (filled: number, seconds: number): number => filled / (1 + (filled * seconds) / STAR_EMPTYING);

// ---- Menengah: energy levels of a dye ----
export interface Dye {
  name: string;
  absorb: number; // nm, absorption peak
  emit: number; // nm, emission peak
  yield: number; // quantum yield
}
export const DYES: Record<string, Dye> = {
  fluorescein: { name: 'Fluoresein', absorb: 494, emit: 512, yield: 0.93 },
  rhodamine: { name: 'Rodamin 6G', absorb: 530, emit: 551, yield: 0.95 },
  quinine: { name: 'Kinina', absorb: 350, emit: 460, yield: 0.58 },
};
// drawn band shape: steep on the side facing the other band, wide on the far side (example widths, eV)
const WIDE = 0.2;
/** Width on the near side: a large Stokes shift goes with a wider band, so the gap itself still lies inside it. */
const near = (dye: Dye) => Math.max(0.07, (photonEnergy(dye.absorb) - photonEnergy(dye.emit)) / 4);
const LEAST = 0.1; // smallest relative absorption that counts as "absorbed"
const bell = (d: number, width: number) => Math.exp(-(d * d) / (2 * width * width));
/** Relative absorption, 1 at the peak. */
export function absorption(dye: Dye, nm: number): number {
  const d = photonEnergy(nm) - photonEnergy(dye.absorb);
  return bell(d, d > 0 ? WIDE : near(dye));
}
/** Relative emission, 1 at the peak; the mirror image of the absorption. */
export function emission(dye: Dye, nm: number): number {
  const d = photonEnergy(nm) - photonEnergy(dye.emit);
  return bell(d, d > 0 ? near(dye) : WIDE);
}
/** Energy between the lowest floors of the ground and the excited state, eV: halfway between the two peaks. */
export const gap = (dye: Dye): number => (photonEnergy(dye.absorb) + photonEnergy(dye.emit)) / 2;
export type Uptake = 'taken' | 'weak' | 'outside';
/** Is a photon taken up? weak: less energy than the gap; outside: beyond the first absorption band. */
export function uptake(dye: Dye, nm: number): Uptake {
  if (photonEnergy(nm) < gap(dye)) return 'weak';
  return absorption(dye, nm) >= LEAST ? 'taken' : 'outside';
}
/** Share of the absorbed energy that leaves as light, taking the emission peak as the average photon. */
export const lightShare = (dye: Dye, nm: number): number => (dye.yield * nm) / dye.emit;

// ---- Lanjut: decay in time ----
const WATER_VISCOSITY = 0.89e-3; // Pa s at 25 C
const GAS = 8.314462618;
/** Diffusion-limited quenching constant in water at 25 C, m^3/(mol s): 8RT/(3 eta). */
export const QUENCH_CONSTANT = (8 * GAS * 298.15) / (3 * WATER_VISCOSITY);
export interface Decay {
  total: number; // 1/s
  lifetime: number; // s
  light: number; // quantum yield
  heat: number;
  quenched: number;
}
/** Competing ways down: radiative, non-radiative and collisions with a quencher (rates in 1/s, concentration in mol/m^3). */
export function decay(radiative: number, dark: number, quencher = 0): Decay {
  const q = QUENCH_CONSTANT * quencher;
  const total = radiative + dark + q;
  return { total, lifetime: 1 / total, light: radiative / total, heat: dark / total, quenched: q / total };
}
/** Attempts per second of a trapped electron (example). */
export const ATTEMPTS = 1e12;
/** Chance per second that one trapped electron gets free, 1/s: s exp(-E/kT). */
export const escapeRate = (depth: number, celsius: number): number => ATTEMPTS * Math.exp((-depth * ELEMENTARY_CHARGE) / (BOLTZMANN_CONSTANT * (celsius + 273.15)));
/** Share left of traps that start full and often catch a freed electron again: dn/dt = -k n^2 (Garlick-Gibson). */
export const trapLeft = (rate: number, seconds: number): number => 1 / (1 + rate * seconds);
/** Light per trap, 1/s: rate of emptying, k n^2. */
export const trapGlow = (rate: number, seconds: number): number => rate * trapLeft(rate, seconds) ** 2;
