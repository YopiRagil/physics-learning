// Hydrogen fuel cell: what a current uses and makes, the voltage curve of one cell, and the energy chain with storage. SI units unless noted.
// See docs/specs/2026-12-24-fuel-cell-design.md for the sources and the example values.
export const FARADAY = 96485.332; // C/mol
const R = 8.314463; // J/(mol K)
const ROOM = 298.15; // K
const H2 = 2.016; // g/mol
const WATER = 18.015; // g/mol
export const GIBBS = 237.13; // kJ per mol of hydrogen, 25 °C, liquid water
export const ENTHALPY = 285.83; // kJ per mol of hydrogen, 25 °C, liquid water
export const LIMIT = GIBBS / ENTHALPY;
/** Voltage if all reaction energy became electricity. */
export const FULL_VOLTAGE = (ENTHALPY * 1000) / (2 * FARADAY);
/** Greatest voltage at 25 °C. */
export const IDEAL_25 = 1.2291;
/** Greatest voltage at the working temperature of 80 °C. */
export const IDEAL = IDEAL_25 - 0.8456e-3 * 55;

/** Current (A) when a hydrogen flow (mL/min at 25 °C and 1 atm) is used up completely: two electrons per molecule. */
export const currentFrom = (flow: number) => ((flow / 1000 / 60) * (101325 / (R * ROOM * 1000))) * 2 * FARADAY;
/** Water (g) made each hour by a current through one cell. */
export const waterPerHour = (current: number) => ((current * 3600) / (2 * FARADAY)) * WATER;
/** Hydrogen (g) used each hour by a current through `cells` cells. */
export const hydrogenPerHour = (current: number, cells = 1) => ((current * 3600) / (2 * FARADAY)) * H2 * cells;

// ---- voltage curve (example cell)
export const AREA = 200; // cm²
export const MEMBRANE = { wet: 0.12, dry: 0.35 } as const; // ohm cm²
export const SUPPLY = { good: 1.6, poor: 0.9 } as const; // greatest current density, A/cm²
const TAFEL = 0.05; // V
const EXCHANGE = 1e-4; // A/cm²
const CROSSOVER = 2e-3; // A/cm²

export interface CellState {
  start: number; // V lost to get the reactions going
  resistance: number; // V lost in the membrane
  supply: number; // V lost because gas arrives too slowly
  voltage: number; // V; 0 when the gas cannot keep up
}
export function cell(density: number, ohm: number, most: number): CellState {
  const start = TAFEL * Math.log((density + CROSSOVER) / EXCHANGE);
  const resistance = density * ohm;
  if (density >= most) return { start, resistance, supply: 0, voltage: 0 };
  const supply = -0.05 * Math.log(1 - density / most);
  return { start, resistance, supply, voltage: Math.max(0, IDEAL - start - resistance - supply) };
}
/** Current density with the greatest power, and that power (W/cm²). */
export function best(ohm: number, most: number) {
  let top = { density: 0, power: 0 };
  for (let j = 0; j < most; j += 0.005) {
    const power = j * cell(j, ohm, most).voltage;
    if (power > top.power) top = { density: j, power };
  }
  return top;
}

// ---- energy chain
export const HEAT_VALUE = (ENTHALPY / 3.6 / H2); // kWh per kg of hydrogen, liquid water
const CO_VOLUME = 1.584e-5; // m³/mol, size of the molecules at high pressure
const PUMPING = 0.5; // efficiency of the compressor, example

/** Density (kg/m³) at 25 °C and a pressure in bar. */
export const density = (bar: number) => (H2 / 1000) / ((R * ROOM) / (bar * 1e5) + CO_VOLUME);
/** Electricity (kWh/kg) to press hydrogen from 1 bar to `bar` at a steady temperature. */
export const pressing = (bar: number) => (R * ROOM * Math.log(bar) + CO_VOLUME * (bar - 1) * 1e5) / (H2 / 1000) / 3.6e6 / PUMPING;

/** What is left of 100 kWh of electricity after each step. */
export function chain(electrolyser: number, bar: number, cellShare: number) {
  const perKg = HEAT_VALUE / electrolyser;
  const press = pressing(bar);
  const mass = 100 / (perKg + press);
  const gas = mass * HEAT_VALUE;
  return { mass, forGas: mass * perKg, forPress: mass * press, gas, back: gas * cellShare, litres: (mass / density(bar)) * 1000 };
}
/** Greatest efficiency of a heat engine between `hot` (K) and 25 °C. */
export const engineLimit = (hot: number) => 1 - ROOM / hot;
