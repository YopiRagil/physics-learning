// Cubic crystals and lattice vibrations: atoms per cell, packing, density, the two-atom chain and the heat capacity of a solid.
// Sources: Wikipedia "Atomic packing factor", "Phonon", "Debye model", "Einstein solid", "Lattice constant" and the element
// pages (lattice constant and density at 20 C after Arblaster 2018, speed of sound in a rod). See
// docs/specs/2026-12-24-crystal-lattice-design.md.
import { AVOGADRO_CONSTANT, BOLTZMANN_CONSTANT } from './constants';

export type Point = readonly [number, number, number];
export type Site = 'corner' | 'face' | 'centre' | 'sodium' | 'chlorine';
export type StructureId = 'sc' | 'bcc' | 'fcc';

export interface Structure {
  /** Atoms that belong to one cubic cell. */
  atoms: number;
  neighbours: number;
  /** Distance to the nearest neighbour divided by the cell side. */
  nearest: number;
}

export const STRUCTURES: Record<StructureId, Structure> = {
  sc: { atoms: 1, neighbours: 6, nearest: 1 },
  bcc: { atoms: 2, neighbours: 8, nearest: Math.sqrt(3) / 2 },
  fcc: { atoms: 4, neighbours: 12, nearest: Math.SQRT1_2 },
};

/** Share of the space filled by equal balls that touch their nearest neighbours. */
export function packing(id: StructureId): number {
  const { atoms, nearest } = STRUCTURES[id];
  return (atoms * 4 * Math.PI * (nearest / 2) ** 3) / 3;
}

/** Rock salt: side of the cubic cell and the ion radii (Shannon, six neighbours), m. */
export const SALT = { side: 0.564e-9, sodium: 0.102e-9, chlorine: 0.181e-9, atoms: 8, neighbours: 6 };
export const saltPacking = (): number => (4 * 4 * Math.PI * (SALT.sodium ** 3 + SALT.chlorine ** 3)) / (3 * SALT.side ** 3);

/** Atoms of a block of nx by ny by nz cells, in cell sides from one corner, from the bottom layer to the top. */
export function block(id: StructureId | 'salt', nx: number, ny: number, nz: number): { at: Point; site: Site }[] {
  const atoms: { at: Point; site: Site }[] = [];
  for (let j = 0; j <= 2 * ny; j += 1) {
    for (let k = 0; k <= 2 * nz; k += 1) {
      for (let i = 0; i <= 2 * nx; i += 1) {
        const halves = (i % 2) + (j % 2) + (k % 2); // coordinates that lie halfway between two corners
        let site: Site | null = null;
        if (id === 'salt') site = halves % 2 === 0 ? 'chlorine' : 'sodium';
        else if (halves === 0) site = 'corner';
        else if (id === 'fcc' && halves === 2) site = 'face';
        else if (id === 'bcc' && halves === 3) site = 'centre';
        if (site) atoms.push({ at: [i / 2, j / 2, k / 2], site });
      }
    }
  }
  return atoms;
}

export interface Metal {
  name: string;
  structure: StructureId;
  /** Side of the cubic cell at 20 C, m. */
  side: number;
  /** Molar mass, kg/mol. */
  molar: number;
  /** Measured density at 20 C, kg/m3. */
  measured: number;
  /** Speed of sound in a thin rod, m/s. */
  sound: number;
}

export const METALS: Record<string, Metal> = {
  aluminium: { name: 'Aluminium', structure: 'fcc', side: 404.93e-12, molar: 26.982e-3, measured: 2699, sound: 5000 },
  iron: { name: 'Besi', structure: 'bcc', side: 286.65e-12, molar: 55.845e-3, measured: 7874, sound: 5120 },
  copper: { name: 'Tembaga', structure: 'fcc', side: 361.5e-12, molar: 63.546e-3, measured: 8935, sound: 3810 },
  lead: { name: 'Timbal', structure: 'fcc', side: 494.99e-12, molar: 207.2e-3, measured: 11348, sound: 1190 },
  tungsten: { name: 'Wolfram', structure: 'bcc', side: 316.52e-12, molar: 183.84e-3, measured: 19254, sound: 4620 },
  gold: { name: 'Emas', structure: 'fcc', side: 407.86e-12, molar: 196.97e-3, measured: 19283, sound: 2030 },
};

export const nearestDistance = (metal: Metal): number => metal.side * STRUCTURES[metal.structure].nearest;

/** Cell side if balls of the same size were stacked in another arrangement, m. */
export const sideAs = (metal: Metal, id: StructureId): number => nearestDistance(metal) / STRUCTURES[id].nearest;

/** Density from counting: mass of the atoms in a cell divided by the volume of the cell, kg/m3. */
export const density = (metal: Metal, id: StructureId = metal.structure): number =>
  (STRUCTURES[id].atoms * metal.molar) / (AVOGADRO_CONSTANT * sideAs(metal, id) ** 3);

// ---- chain of two kinds of atoms ----

export type Branch = 'acoustic' | 'optical';
/** Example chain: spring constant (N/m), mass of the light atom (kg) and cell length (m). Chosen to resemble rock salt. */
export const CHAIN = { spring: 15, mass: 23 * 1.66054e-27, cell: 0.564e-9 };

/** Angular frequency, rad/s, at `part` (0..1) of the way to the zone edge k = pi / cell. `ratio` = heavy mass / light mass. */
export function chainOmega(part: number, ratio: number, branch: Branch): number {
  const heavy = CHAIN.mass * ratio;
  const sum = 1 / CHAIN.mass + 1 / heavy;
  const root = Math.sqrt(Math.max(0, sum ** 2 - (4 * Math.sin((part * Math.PI) / 2) ** 2) / (CHAIN.mass * heavy)));
  return Math.sqrt(Math.max(0, CHAIN.spring * (sum + (branch === 'optical' ? root : -root))));
}

/** Slope d(omega)/dk: the speed of a wave packet, m/s. */
export function groupSpeed(part: number, ratio: number, branch: Branch): number {
  const step = 1e-4;
  // the curve is mirrored at the edge, so it is flat there; with equal masses the branches cross instead and keep their slope
  const [low, high] = [Math.max(0, part - step), ratio === 1 ? Math.min(1, part + step) : part + step];
  return ((chainOmega(high, ratio, branch) - chainOmega(low, ratio, branch)) * CHAIN.cell) / ((high - low) * Math.PI);
}

/** Speed of long waves (sound) along the chain, m/s. */
export const chainSound = (ratio: number): number => CHAIN.cell * Math.sqrt(CHAIN.spring / (2 * CHAIN.mass * (1 + ratio)));

/** Swing of the light and the heavy atom, the larger one scaled to 1; opposite signs mean opposite phase. */
export function swing(part: number, ratio: number, branch: Branch): [number, number] {
  const near = Math.min(part, 0.9999); // exactly at the edge with equal masses both equations vanish
  const link = 2 * CHAIN.spring * Math.cos((near * Math.PI) / 2);
  const square = chainOmega(near, ratio, branch) ** 2;
  const light = 2 * CHAIN.spring - CHAIN.mass * square;
  const heavy = 2 * CHAIN.spring - CHAIN.mass * ratio * square;
  // both rows of the equations of motion give the same ratio; use the one that is not nearly 0 = 0
  const pair: [number, number] = Math.abs(light) > Math.abs(heavy) ? [link, light] : [heavy, link];
  const top = Math.max(Math.abs(pair[0]), Math.abs(pair[1])) * (pair[0] < 0 ? -1 : 1);
  return [pair[0] / top, pair[1] / top];
}

// ---- heat capacity ----

export const SOLIDS: Record<string, { name: string; debye: number }> = {
  lead: { name: 'Timbal', debye: 105 },
  copper: { name: 'Tembaga', debye: 343 },
  aluminium: { name: 'Aluminium', debye: 428 },
  diamond: { name: 'Intan', debye: 2230 },
};

/** Dulong-Petit: 3R per mole of atoms, J/(mol K). */
export const DULONG_PETIT = 3 * AVOGADRO_CONSTANT * BOLTZMANN_CONSTANT;

/** Einstein function: heat capacity of one oscillator divided by k, for x = h f / (k T). */
const oscillator = (x: number): number => (x < 1e-4 ? 1 : x > 500 ? 0 : (x / (2 * Math.sinh(x / 2))) ** 2);

/** Integral from 0 to `top` with Simpson's rule. */
function integrate(f: (x: number) => number, top: number): number {
  const steps = 200;
  let sum = f(0) + f(top);
  for (let i = 1; i < steps; i += 1) sum += (i % 2 ? 4 : 2) * f((i * top) / steps);
  return (sum * top) / (3 * steps);
}

/** Debye heat capacity as a part of 3R. */
export function debyeHeat(temperature: number, debye: number): number {
  const top = debye / temperature;
  return (3 / top ** 3) * integrate((x) => x * x * oscillator(x), Math.min(top, 60));
}

/** Einstein temperature that agrees with Debye at high temperature: sqrt(3/5) of the Debye temperature. */
export const einsteinTemperature = (debye: number): number => Math.sqrt(3 / 5) * debye;
export const einsteinHeat = (temperature: number, debye: number): number => oscillator(einsteinTemperature(debye) / temperature);

/** Low-temperature law as a part of 3R: (4 pi^4 / 5)(T / T_D)^3. */
export const cubicHeat = (temperature: number, debye: number): number => ((4 * Math.PI ** 4) / 5) * (temperature / debye) ** 3;

/** Thermal energy of the vibrations (without the zero-point energy) as a part of the classical 3RT. */
export function debyeEnergy(temperature: number, debye: number): number {
  const top = debye / temperature;
  return (3 / top ** 3) * integrate((x) => (x === 0 ? 0 : x ** 3 / Math.expm1(x)), Math.min(top, 60));
}
