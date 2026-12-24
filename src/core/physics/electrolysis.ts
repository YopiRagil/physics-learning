/** Electrolysis: metal deposited by a current (Faraday's laws), and water split into hydrogen and oxygen. */
import { FARADAY } from './battery';

export interface Coating {
  name: string;
  symbol: string;
  charge: number; // electrons per ion
  molar: number; // g/mol
  density: number; // g/cm³
  color: string;
}

export const COATINGS: Record<string, Coating> = {
  copper: { name: 'Tembaga', symbol: 'Cu', charge: 2, molar: 63.546, density: 8.935, color: '#d97706' },
  silver: { name: 'Perak', symbol: 'Ag', charge: 1, molar: 107.868, density: 10.503, color: '#e2e8f0' },
  nickel: { name: 'Nikel', symbol: 'Ni', charge: 2, molar: 58.693, density: 8.907, color: '#a8b5a2' },
  zinc: { name: 'Seng', symbol: 'Zn', charge: 2, molar: 65.38, density: 7.14, color: '#93a4b8' },
  gold: { name: 'Emas', symbol: 'Au', charge: 1, molar: 196.967, density: 19.283, color: '#facc15' },
};

export const SPOON_AREA = 50; // cm², example
export const HAIR = 75; // µm, nominal thickness of a hair
const AVOGADRO = 6.02214076e23;

/** Metal deposited by a current in A during `seconds`: mass in g and number of atoms. All current is assumed to deposit metal. */
export function deposit(metal: Coating, current: number, seconds: number) {
  const moles = (current * seconds) / (metal.charge * FARADAY);
  return { moles, mass: moles * metal.molar, atoms: moles * AVOGADRO };
}

/** Even layer in µm for a mass in g on an area in cm². */
export const thickness = (metal: Coating, mass: number, area: number) => (mass / (metal.density * area)) * 1e4;

export const MIN_VOLTAGE = 1.229; // V, reversible voltage of water at 25 °C
export const HEAT_VOLTAGE = 1.481; // V, enters as heat of the reaction at 25 °C
export const HYDROGEN_MOLAR = 2.016; // g/mol
export const GAS_VOLUME = 24.465; // L/mol at 25 °C and 1 atm

/** Lumped loss of both electrodes: `slope` V per tenfold current, `start` A/cm². Example values. */
export const ELECTRODES: Record<string, { name: string; slope: number; start: number }> = {
  good: { name: 'katalis baik', slope: 0.1, start: 5e-4 },
  plain: { name: 'logam biasa', slope: 0.16, start: 1e-4 },
};

/** Extra voltage in V at the electrodes for a current density in A/cm². */
export const overpotential = (electrode: string, density: number) => ELECTRODES[electrode].slope * Math.log10(1 + density / ELECTRODES[electrode].start);

/** Current density in A/cm² at a cell voltage; `resistance` in Ω·cm². Zero below the minimum voltage. */
export function currentDensity(electrode: string, voltage: number, resistance: number): number {
  const spare = voltage - MIN_VOLTAGE;
  if (spare <= 0) return 0;
  let low = 0;
  let high = spare / resistance;
  for (let i = 0; i < 60; i += 1) {
    const mid = (low + high) / 2;
    if (overpotential(electrode, mid) + mid * resistance > spare) high = mid;
    else low = mid;
  }
  return (low + high) / 2;
}

/** Gases made by a current in A during `seconds`: litres at 25 °C and 1 atm, and grams of hydrogen. */
export function gases(current: number, seconds: number) {
  const moles = (current * seconds) / (2 * FARADAY);
  return { hydrogen: moles * GAS_VOLUME, oxygen: (moles / 2) * GAS_VOLUME, mass: moles * HYDROGEN_MOLAR };
}

/** Electric energy in kWh for 1 kg of hydrogen at a cell voltage. */
export const energyPerKg = (voltage: number) => (voltage * 2 * FARADAY * 1000) / HYDROGEN_MOLAR / 3.6e6;
