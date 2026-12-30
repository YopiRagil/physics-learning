// Neutrinos: how rarely they hit something, the light cone of a fast particle in water, and the change of type on the way.
// Pure functions. Sources and unverified values: docs/specs/2026-12-30-neutrino-design.md.
import { AVOGADRO_CONSTANT, ELECTRON_MASS, ELEMENTARY_CHARGE, MUON_MASS, SPEED_OF_LIGHT } from './constants';

export const SOLAR_FLUX = 6.5e10; // per cm2 per s at the Earth, all solar neutrinos
export const BORON_FLUX = 5.25e6; // per cm2 per s, the rare energetic ones from boron-8 (all types together)
export const PP_ENERGY = 0.27; // MeV, mean energy of the most common solar neutrinos
export const LIGHT_YEAR = 9.4607e17; // cm
export const YEAR = 3.15576e7; // s
export const DAY = 86400; // s

/** Rest energy in MeV. */
const rest = (kg: number) => (kg * SPEED_OF_LIGHT ** 2) / ELEMENTARY_CHARGE / 1e6;
export const ELECTRON_MEV = rest(ELECTRON_MASS);
export const MUON_MEV = rest(MUON_MASS);

const SIN2_WEAK = 0.231;
const FERMI = 1.16638e-11; // MeV^-2
const HBAR_C = 1.97327e-11; // MeV cm

/** Cross section (cm2) for an electron neutrino of energy E (MeV) to knock any energy into a free electron at rest (tree level). */
export function crossSection(E: number): number {
  const [L, R, m] = [0.5 + SIN2_WEAK, SIN2_WEAK, ELECTRON_MEV];
  const top = (2 * E * E) / (m + 2 * E); // largest recoil energy
  const sum = L * L * top + (R * R * E * (1 - (1 - top / E) ** 3)) / 3 - (L * R * m * top * top) / (2 * E * E);
  return ((2 * FERMI ** 2 * m) / Math.PI) * sum * HBAR_C ** 2;
}

/** Electrons per cm3 for a density in g/cm3 and Z/A. */
const electrons = (density: number, perNucleon: number) => density * perNucleon * AVOGADRO_CONSTANT;
export const WATER_ELECTRONS = electrons(1, 10 / 18.015);

/** Cross section (cm2) of a whole nucleus hit by a slow neutrino: all neutrons act together (coherent scattering). */
export const nucleusSection = (E: number, Z: number, N: number) => nuclear(E, (N - (1 - 4 * SIN2_WEAK) * Z) ** 2);
/** A lone proton has almost no such charge; its spin does the work (axial coupling 1.27). */
const protonSection = (E: number) => nuclear(E, (1 - 4 * SIN2_WEAK) ** 2 + 3 * 1.27 ** 2);
const nuclear = (E: number, charge2: number) => ((FERMI * E * HBAR_C) ** 2 * charge2) / (4 * Math.PI);

/** Chance of any hit per cm of path: `atoms` lists [count, Z, N] in one formula unit of `mass` g/mol. */
function perCm(E: number, density: number, mass: number, atoms: [number, number, number][]): number {
  const one = atoms.reduce((sum, [count, Z, N]) => sum + count * (Z * crossSection(E) + (Z === 1 ? protonSection(E) : nucleusSection(E, Z, N))), 0);
  return ((density * AVOGADRO_CONSTANT) / mass) * one;
}
const water = perCm(PP_ENERGY, 1, 18.015, [[2, 1, 0], [1, 8, 8]]);
const lead = perCm(PP_ENERGY, 11.34, 207.2, [[1, 82, 125.2]]);
const iron = (density: number) => perCm(PP_ENERGY, density, 55.85, [[1, 26, 29.85]]);
const rock = (density: number) => perCm(PP_ENERGY, density, 100.39, [[1, 12, 12.3], [1, 14, 14.1], [3, 8, 8]]); // MgSiO3

/** Hits per second in a hand of 100 cm2 and 2 cm thick, taken as water. */
export const HAND_RATE = SOLAR_FLUX * 100 * 2 * water;
/** Share that hits something along a diameter of the Earth: iron core, rock mantle and crust (radii in km, densities in g/cm3). */
export const EARTH_SHARE = 2e5 * (3480 * iron(11.37) + (5701 - 3480) * rock(5) + (6371 - 5701) * rock(3.3));
/** Hits per second behind each cm2. */
export const EARTH_RATE = SOLAR_FLUX * EARTH_SHARE;
/** Mean distance in lead before a hit, light years. */
export const LEAD_RANGE = 1 / lead / LIGHT_YEAR;
export const passLead = (lightYears: number) => Math.exp(-lightYears / LEAD_RANGE);

/** Hits per day in `kiloton` of water when every energetic solar neutrino had energy E (MeV) and stayed an electron neutrino. */
export const catchesPerDay = (kiloton: number, E: number) => BORON_FLUX * crossSection(E) * kiloton * 1e9 * WATER_ELECTRONS * DAY;
/** Chance of one neutrino to hit something in 40 m of water. */
export const tankChance = (E: number) => crossSection(E) * WATER_ELECTRONS * 4000;

export const WATER_INDEX = 1.33;
export const THRESHOLD = 1 / WATER_INDEX;
/** Angle (degrees) between the path and the light, or null below the threshold. */
export const coneAngle = (beta: number) => (beta > THRESHOLD ? (Math.acos(1 / (WATER_INDEX * beta)) * 180) / Math.PI : null);
/** Energy of motion in MeV for a rest energy in MeV. */
export const kinetic = (beta: number, restMev: number) => restMev * (1 / Math.sqrt(1 - beta * beta) - 1);

// Mixing values, rounded from the global fit NuFIT 6.0 (normal ordering).
export const SUN_MIX = { sin2: 0.307, split: 7.49e-5 }; // sin2(theta12), eV2
export const AIR_MIX = { sin2: 0.47, split: 2.5e-3 }; // sin2(theta23), eV2
export type Mix = typeof SUN_MIX;
/** sin2(2 theta) */
export const depth = (mix: Mix) => 4 * mix.sin2 * (1 - mix.sin2);
/** Half of the phase difference between the two mass waves: 1.267 dm2 L/E with km and GeV. */
export const halfPhase = (mix: Mix, km: number, GeV: number) => (1.267 * mix.split * km) / GeV;
/** Chance to be found with the type it was born with; `spread` is the relative width of the energies (normal in the phase). */
export function survive(mix: Mix, km: number, GeV: number, spread = 0): number {
  const phase = 2 * halfPhase(mix, km, GeV);
  return 1 - (depth(mix) / 2) * (1 - Math.exp(-((phase * spread) ** 2) / 2) * Math.cos(phase));
}
/** Distance (km) of the first minimum. */
export const firstDip = (mix: Mix, GeV: number) => ((Math.PI / 2) * GeV) / (1.267 * mix.split);

export const EARTH_KM = 6371;
export const BIRTH_KM = 15; // height where cosmic rays make neutrinos, example
/** Path (km) to a detector at the surface; `angle` in degrees from straight above (0) to straight below (180). */
export function airPath(angle: number): number {
  const [c, s] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
  return Math.sqrt((EARTH_KM + BIRTH_KM) ** 2 - (EARTH_KM * s) ** 2) - EARTH_KM * c;
}

export const SUN_ELECTRONS = 100; // mol of electrons per cm3 near the centre of the Sun
/** Share of solar neutrinos of energy E (MeV) that arrive as electron type: slow (adiabatic) change through the Sun, two types. */
export function solarSurvive(E: number): number {
  const c = 1 - 2 * SUN_MIX.sin2;
  const s2 = depth(SUN_MIX);
  const matter = (1.527e-4 * SUN_ELECTRONS * (E / 1000)) / SUN_MIX.split; // 2 sqrt2 G_F n E / dm2
  const inside = (c - matter) / Math.sqrt((c - matter) ** 2 + s2);
  return (1 + c * inside) / 2;
}

/** Delay (s) behind light for a mass (eV), energy (MeV) and distance in light years. */
export const delay = (eV: number, MeV: number, lightYears: number) => (lightYears * YEAR * (eV / (MeV * 1e6)) ** 2) / 2;
