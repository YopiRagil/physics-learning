// Nuclear fusion: Coulomb barrier and tunnelling, particles in a tokamak field, and the power balance of a D-T plasma.
// See docs/specs/2026-12-23-fusion-design.md for the sources.
import { ELEMENTARY_CHARGE } from './constants';

const DALTON = 1.66053906660e-27;
const ELECTRON = 9.1093837e-31;
/** e^2 / (4 pi epsilon0), keV fm. */
export const COULOMB = 1439.96;
export const KEV = 1000 * ELEMENTARY_CHARGE;
/** Temperature of 1 keV in millions of kelvin. */
export const MILLION_KELVIN = 11.6045;

export interface Reaction {
  name: string;
  charges: number;
  /** Reduced mass, u. */
  reduced: number;
  /** Released energy, MeV. */
  energy: number;
  products: { name: string; energy: number; mass: number }[];
}
const reduced = (a: number, b: number) => (a * b) / (a + b);
export const REACTIONS: Record<'dt' | 'dd' | 'pb', Reaction> = {
  dt: { name: 'D + T → He + n', charges: 1, reduced: reduced(2.0141, 3.01605), energy: 17.6, products: [{ name: 'He', energy: 3.5, mass: 4 }, { name: 'n', energy: 14.1, mass: 1 }] },
  dd: { name: 'D + D → T + p', charges: 1, reduced: reduced(2.0141, 2.0141), energy: 4, products: [{ name: 'T', energy: 1, mass: 3 }, { name: 'p', energy: 3, mass: 1 }] },
  pb: { name: 'p + ¹¹B → 3 He', charges: 5, reduced: reduced(1.00728, 11.0093), energy: 8.7, products: [{ name: 'He', energy: 2.9, mass: 4 }, { name: 'He', energy: 2.9, mass: 4 }, { name: 'He', energy: 2.9, mass: 4 }] },
};
export type ReactionKey = keyof typeof REACTIONS;

/** Closest approach without tunnelling, fm; `energy` in keV in the centre-of-mass frame. */
export const closest = (reaction: Reaction, energy: number) => (reaction.charges * COULOMB) / energy;
/** Gamow energy 2 mu c^2 (pi alpha Z1 Z2)^2, keV. */
export const gamowEnergy = (reaction: Reaction) => 2 * reaction.reduced * 931494.1 * ((Math.PI * reaction.charges) / 137.035999) ** 2;
/** Chance to tunnel through the barrier, exp(-sqrt(EG / E)). */
export const tunnelling = (reaction: Reaction, energy: number) => Math.exp(-Math.sqrt(gamowEnergy(reaction) / energy));

export const PARTICLES = {
  deuteron: { name: 'Deuteron', mass: 2.01355 * DALTON, charge: 1 },
  electron: { name: 'Elektron', mass: ELECTRON, charge: -1 },
  alpha: { name: 'Inti helium 3,5 MeV', mass: 4.00151 * DALTON, charge: 2, energy: 3500 },
};
export type ParticleKey = keyof typeof PARTICLES;
/** Example tokamak of the size of ITER, m. */
export const TORUS = { major: 6.2, minor: 2 };

/** Speed sqrt(2 E / m), circle radius m v / (q B) and turns per second; `temperature` in keV. */
export function gyration(key: ParticleKey, temperature: number, field: number) {
  const p = PARTICLES[key];
  const energy = 'energy' in p ? p.energy : temperature;
  const speed = Math.sqrt((2 * energy * KEV) / p.mass);
  const charge = Math.abs(p.charge) * ELEMENTARY_CHARGE;
  return { speed, radius: (p.mass * speed) / (charge * field), frequency: (charge * field) / (2 * Math.PI * p.mass) };
}

/** D-T reactivity <sigma v>, m^3/s, for a temperature in keV (fit of Bosch and Hale 1992, 0.2 to 100 keV). */
export function reactivity(t: number): number {
  const theta = t / (1 - (t * (1.51361e-2 + t * (4.60643e-3 - t * 1.0675e-4))) / (1 + t * (7.51886e-2 + t * (1.35e-2 + t * 1.366e-5))));
  const xi = (34.3827 ** 2 / (4 * theta)) ** (1 / 3);
  return 1e-6 * 1.17302e-9 * theta * Math.sqrt(xi / (1124656 * t ** 3)) * Math.exp(-3 * xi);
}

const ALPHA = 3500 * KEV;
const TOTAL = 17600 * KEV;
/** Radiation of the electrons, W/m^3: 5.34e-37 n^2 sqrt(T in keV). */
const RADIATION = 5.34e-37;
/** Plasma volume of ITER, m^3. */
export const VOLUME = 840;

/** Powers in W of a half D, half T plasma: density n (1/m^3), temperature (keV), energy confinement time (s). */
export function balance(n: number, t: number, confinement: number) {
  const rate = (n * n * reactivity(t) * VOLUME) / 4;
  const fusion = rate * TOTAL;
  const alpha = rate * ALPHA;
  const lost = (3 * n * t * KEV * VOLUME) / confinement;
  const radiation = RADIATION * n * n * Math.sqrt(t) * VOLUME;
  const heating = lost + radiation - alpha;
  return { fusion, alpha, lost, radiation, heating, gain: heating > 0 ? fusion / heating : Infinity };
}

/** Triple product n T tau (keV s/m^3) at which the plasma keeps itself hot; Infinity when radiation alone is too much. */
export function ignition(t: number, radiation = true): number {
  const gain = (reactivity(t) * ALPHA) / 4 - (radiation ? RADIATION * Math.sqrt(t) : 0);
  return gain > 0 ? (3 * t * t * KEV) / gain : Infinity;
}
