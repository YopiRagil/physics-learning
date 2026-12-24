// Osmosis: van 't Hoff pressure, water columns, a plant cell, reverse osmosis, least work of desalination, a membrane channel and
// the measured osmotic coefficient of salt water. Sources: docs/specs/2026-12-24-osmosis-design.md.
import { AVOGADRO_CONSTANT, BOLTZMANN_CONSTANT, STANDARD_GRAVITY } from './constants';

export const GAS_CONSTANT = BOLTZMANN_CONSTANT * AVOGADRO_CONSTANT; // J/(mol K)
export const ROOM = 298.15; // K, 25 °C
export const WATER_DENSITY = 997; // kg/m³ at 25 °C
export const SUGAR_MOLAR_MASS = 342.3; // g/mol, sucrose
export const SALT_MOLAR_MASS = 58.44; // g/mol, NaCl
export const PARTICLES = { sugar: 1, salt: 2 } as const; // dissolved particles per formula unit
export type Solute = keyof typeof PARTICLES;
const BAR = 1e5; // Pa
const KWH = 3.6e6; // J

/** Ideal osmotic pressure, Pa: i c R T with c in mol/m³ (the same number as mmol/L). */
export const osmoticPressure = (i: number, c: number, kelvin = ROOM): number => i * c * GAS_CONSTANT * kelvin;
/** Height of a water column with this pressure at its foot, m. */
export const columnHeight = (pressure: number): number => pressure / (WATER_DENSITY * STANDARD_GRAVITY);
/** Ideal osmotic pressure of salt water with `grams` of NaCl per litre, bar. */
export const brinePressure = (grams: number, kelvin = ROOM): number => osmoticPressure(2, (1000 * grams) / SALT_MOLAR_MASS, kelvin) / BAR;

// --- two sugar solutions with a membrane between them -------------------------------------------------------------------------

export const START_LEVEL = 30; // cm on both sides

/** Final level difference (right minus left, cm) for `left` and `right` mg of sugar per litre at the start. The sugar stays on its
 *  own side, so the side that rises is also diluted. */
export function levelDifference(left: number, right: number): number {
  const gap = (h: number) => {
    const c = (mg: number, level: number) => ((mg / SUGAR_MOLAR_MASS) * START_LEVEL) / level; // mol/m³
    return 100 * columnHeight(osmoticPressure(1, c(right, START_LEVEL + h / 2) - c(left, START_LEVEL - h / 2)));
  };
  let [low, high] = [-START_LEVEL, START_LEVEL];
  for (let k = 0; k < 50; k += 1) {
    const mid = (low + high) / 2;
    if (gap(mid) > mid) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

// --- plant cell ---------------------------------------------------------------------------------------------------------------

export const CELL_PARTICLES = 300; // mol/m³ dissolved in the cell when it is full (example value)
/** Dissolved particles in water with `percent` grams of salt per 100 mL, mol/m³. */
export const saltParticles = (percent: number): number => (2 * 10_000 * percent) / SALT_MOLAR_MASS;
/** Cell contents after equilibrium as a part of the full cell. The wall stops it from growing beyond 1. */
export const cellVolume = (percent: number): number => (percent === 0 ? 1 : Math.min(1, CELL_PARTICLES / saltParticles(percent)));
/** Pressure of the full cell on its wall, Pa. */
export const wallPressure = (percent: number): number => Math.max(0, osmoticPressure(1, CELL_PARTICLES - saltParticles(percent)));

// --- energy of desalination ---------------------------------------------------------------------------------------------------

/** Osmotic pressure of what is left after a part `taken` of the water is removed, bar. */
export const leftoverPressure = (grams: number, taken: number): number => brinePressure(grams) / (1 - taken);
/** Least work per m³ of fresh water when the pressure follows the osmotic pressure up to recovery r, kWh/m³. */
export const leastWork = (grams: number, r: number): number => ((brinePressure(grams) * BAR) / KWH) * (-Math.log(1 - r) / r);
/** Work per m³ of fresh water at one constant pressure, just enough for the last drop, kWh/m³ (no losses, pressure of the brine reused). */
export const steadyWork = (grams: number, r: number): number => (leftoverPressure(grams, r) * BAR) / KWH;

// --- channel along a membrane -------------------------------------------------------------------------------------------------

export const PERMEANCE = 1; // L per m² per hour per bar (example value)
export const STEPS = 200;

/** Feed that is left (part of the inflow of 1 m³/h) at STEPS + 1 places along a membrane of `area` m². Flux = A (P − Π). */
export function channel(grams: number, pressure: number, area: number): number[] {
  const start = brinePressure(grams);
  const left = [1];
  if (pressure <= start) return Array.from({ length: STEPS + 1 }, () => 1);
  const slope = (q: number) => (-PERMEANCE / 1000) * Math.max(0, pressure - start / q);
  const ds = area / STEPS;
  for (let k = 0; k < STEPS; k += 1) {
    const q = left[k];
    const half = Math.max(start / pressure, q + (slope(q) * ds) / 2);
    left.push(Math.max(start / pressure, q + slope(half) * ds));
  }
  return left;
}

// --- strong solutions ---------------------------------------------------------------------------------------------------------

/** Measured osmotic coefficient of NaCl in water at 25 °C for molality m (mol per kg of water), as a Pitzer fit up to 6 mol/kg. */
export function osmoticCoefficient(m: number): number {
  const root = Math.sqrt(m);
  return 1 - (0.3915 * root) / (1 + 1.2 * root) + m * (0.0765 + 0.2664 * Math.exp(-2 * root)) + 0.00127 * m * m;
}
/** Ideal pressure for molality m, bar. */
export const idealSalt = (m: number): number => osmoticPressure(2, m * WATER_DENSITY) / BAR;
export const realSalt = (m: number): number => osmoticCoefficient(m) * idealSalt(m);
