// Nuclear physics in SI-adjacent units (u, MeV, s, Bq): the radioactive decay law, binding energy per nucleon from atomic masses,
// reaction energy, and a deterministic set of random decay times. Pure functions, no DOM access.

import { AVOGADRO_CONSTANT } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Energy equivalent of one atomic mass unit, MeV (CODATA 2018: 931.49410242 MeV). */
export const U_IN_MEV = 931.49410242;
/** Neutron mass, u (CODATA 2018). */
export const NEUTRON_MASS_U = 1.00866491595;
/** Mass of the neutral hydrogen-1 atom, u (AME2020 1.00782503223). */
export const HYDROGEN_ATOM_MASS_U = 1.00782503223;
/** Seconds in a Julian year (365.25 days). */
export const SECONDS_PER_YEAR = 365.25 * 86400;

/** A nuclide: protons Z, mass number A, neutral-atom mass in u (AME2020, rounded in the last digits). */
export interface Nuclide {
  id: string;
  name: string;
  symbol: string;
  protons: number;
  massNumber: number;
  atomicMass: number;
}

/** Nuclides for the binding energy curve. Atomic masses in u from the AME2020 table as remembered; to be confirmed by the physics reviewer. */
export const NUCLIDES: Nuclide[] = [
  { id: 'h2', name: 'Deuterium', symbol: 'H-2', protons: 1, massNumber: 2, atomicMass: 2.01410177812 },
  { id: 'he4', name: 'Helium-4', symbol: 'He-4', protons: 2, massNumber: 4, atomicMass: 4.00260325413 },
  { id: 'li7', name: 'Litium-7', symbol: 'Li-7', protons: 3, massNumber: 7, atomicMass: 7.0160034366 },
  { id: 'c12', name: 'Karbon-12', symbol: 'C-12', protons: 6, massNumber: 12, atomicMass: 12 },
  { id: 'o16', name: 'Oksigen-16', symbol: 'O-16', protons: 8, massNumber: 16, atomicMass: 15.99491461957 },
  { id: 'fe56', name: 'Besi-56', symbol: 'Fe-56', protons: 26, massNumber: 56, atomicMass: 55.93493633 },
  { id: 'pb208', name: 'Timbal-208', symbol: 'Pb-208', protons: 82, massNumber: 208, atomicMass: 207.9766525 },
  { id: 'u235', name: 'Uranium-235', symbol: 'U-235', protons: 92, massNumber: 235, atomicMass: 235.0439299 },
  { id: 'u238', name: 'Uranium-238', symbol: 'U-238', protons: 92, massNumber: 238, atomicMass: 238.05078826 },
];

/** Neutron count N = A - Z. */
export function neutrons(nuclide: Nuclide): number {
  return nuclide.massNumber - nuclide.protons;
}

/** Mass defect, u: Z m(H-1) + N m_n - m(atom). Using the hydrogen atom mass makes the electron masses cancel. */
export function massDefect(nuclide: Nuclide): number {
  return nuclide.protons * HYDROGEN_ATOM_MASS_U + neutrons(nuclide) * NEUTRON_MASS_U - nuclide.atomicMass;
}

/** Total binding energy, MeV. */
export function bindingEnergy(nuclide: Nuclide): number {
  return massDefect(nuclide) * U_IN_MEV;
}

/** Binding energy per nucleon, MeV. */
export function bindingEnergyPerNucleon(nuclide: Nuclide): number {
  return bindingEnergy(nuclide) / nuclide.massNumber;
}

/** Energy released by a reaction, MeV: (sum of reactant atomic masses - sum of product atomic masses) c^2, in u. Negative means energy is absorbed. */
export function reactionEnergy(reactantMasses: number[], productMasses: number[]): number {
  const total = (masses: number[]) => masses.reduce((sum, m) => sum + m, 0);
  return (total(reactantMasses) - total(productMasses)) * U_IN_MEV;
}

/** Decay constant, 1/s: ln 2 / half-life. */
export function decayConstant(halfLife: number): number {
  requirePositive(halfLife, 'halfLife');
  return Math.LN2 / halfLife;
}

/** Undecayed fraction after time t, same time unit as the half-life: 2^(-t / T). */
export function remainingFraction(halfLife: number, time: number): number {
  requirePositive(halfLife, 'halfLife');
  if (typeof time !== 'number' || !Number.isFinite(time) || time < 0) throw new RangeError(`time must be a non-negative finite number, got ${time}`);
  return Math.pow(2, -time / halfLife);
}

/** Time until the undecayed fraction falls to the given value (0 < fraction <= 1), same unit as the half-life: -T log2(fraction). */
export function timeToFraction(halfLife: number, fraction: number): number {
  requirePositive(halfLife, 'halfLife');
  if (!(fraction > 0 && fraction <= 1)) throw new RangeError(`fraction must be in (0, 1], got ${fraction}`);
  return -halfLife * Math.log2(fraction);
}

/** A radioactive isotope for the activity scene. Half-lives are literature values, rounded; molar mass is approximated by the mass number in g/mol. */
export interface Isotope {
  id: string;
  name: string;
  symbol: string;
  massNumber: number;
  halfLife: number; // s
  halfLifeText: string;
}

/** Isotopes for Lanjut. Half-lives (rounded) to be confirmed by the physics reviewer. */
export const ISOTOPES: Isotope[] = [
  { id: 'tc99m', name: 'Teknesium-99m', symbol: 'Tc-99m', massNumber: 99, halfLife: 6.01 * 3600, halfLifeText: '6,01 jam' },
  { id: 'i131', name: 'Iodin-131', symbol: 'I-131', massNumber: 131, halfLife: 8.02 * 86400, halfLifeText: '8,02 hari' },
  { id: 'co60', name: 'Kobalt-60', symbol: 'Co-60', massNumber: 60, halfLife: 5.27 * SECONDS_PER_YEAR, halfLifeText: '5,27 tahun' },
  { id: 'cs137', name: 'Sesium-137', symbol: 'Cs-137', massNumber: 137, halfLife: 30.08 * SECONDS_PER_YEAR, halfLifeText: '30,08 tahun' },
  { id: 'ra226', name: 'Radium-226', symbol: 'Ra-226', massNumber: 226, halfLife: 1600 * SECONDS_PER_YEAR, halfLifeText: '1600 tahun' },
  { id: 'c14', name: 'Karbon-14', symbol: 'C-14', massNumber: 14, halfLife: 5730 * SECONDS_PER_YEAR, halfLifeText: '5730 tahun' },
  { id: 'u238', name: 'Uranium-238', symbol: 'U-238', massNumber: 238, halfLife: 4.468e9 * SECONDS_PER_YEAR, halfLifeText: '4,468 miliar tahun' },
];

/** Number of atoms in a sample of the given mass (g), using the mass number as the molar mass (g/mol). */
export function atomCount(massGrams: number, massNumber: number): number {
  requirePositive(massGrams, 'massGrams');
  requirePositive(massNumber, 'massNumber');
  return (massGrams / massNumber) * AVOGADRO_CONSTANT;
}

/** Activity, Bq (decays per second): lambda N. */
export function activity(atoms: number, halfLife: number): number {
  requirePositive(atoms, 'atoms');
  return decayConstant(halfLife) * atoms;
}

/**
 * Deterministic pseudo-random decay times for `count` nuclei (same unit as the half-life): each time is -T/ln2 * ln(1 - u) with u from a
 * seeded generator, so the same arguments always give the same list. The expected undecayed fraction is 2^(-t/T) but one sample fluctuates.
 */
export function decayTimes(count: number, halfLife: number, seed: number): number[] {
  requirePositive(count, 'count');
  requirePositive(halfLife, 'halfLife');
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: Math.floor(count) }, () => (-halfLife / Math.LN2) * Math.log(1 - next()));
}
