// Heat engines and the Carnot cycle in SI units (K, J, Pa, m^3). The working substance is a monatomic ideal gas (gamma = 5/3) taken
// around a reversible cycle: isothermal expansion at Th, adiabatic expansion, isothermal compression at Tc, adiabatic compression.
// Pure functions, no DOM access.

import { GAS_CONSTANT } from './thermo';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Heat capacity ratio of a monatomic ideal gas. */
export const GAMMA = 5 / 3;

/** Carnot efficiency, dimensionless: 1 - Tc / Th (temperatures in kelvin, Th > Tc). */
export function carnotEfficiency(hot: number, cold: number): number {
  requirePositive(hot, 'hot');
  requirePositive(cold, 'cold');
  if (!(hot > cold)) throw new RangeError('hot must be above cold');
  return 1 - cold / hot;
}

/** Coefficient of performance of an ideal refrigerator, dimensionless: Tc / (Th - Tc). */
export function carnotCop(hot: number, cold: number): number {
  carnotEfficiency(hot, cold);
  return cold / (hot - cold);
}

export interface EngineFlow {
  /** Heat taken from the hot reservoir, J. */
  heatIn: number;
  /** Work done, J. */
  work: number;
  /** Heat given to the cold reservoir, J. */
  heatOut: number;
  /** Efficiency W / Qh. */
  efficiency: number;
}

/** Energy flow of an engine taking `heatIn` at a fraction `ofCarnot` (0, 1] of the Carnot efficiency: W = eta Qh, Qc = Qh - W. */
export function engineFlow(hot: number, cold: number, heatIn: number, ofCarnot: number): EngineFlow {
  requirePositive(heatIn, 'heatIn');
  if (!(ofCarnot > 0 && ofCarnot <= 1)) throw new RangeError(`ofCarnot must be in (0, 1], got ${ofCarnot}`);
  const efficiency = ofCarnot * carnotEfficiency(hot, cold);
  const work = efficiency * heatIn;
  return { heatIn, work, heatOut: heatIn - work, efficiency };
}

export interface CycleState {
  /** Pressure, Pa. */
  pressure: number;
  /** Volume, m^3. */
  volume: number;
  /** Temperature, K. */
  temperature: number;
}

export interface CarnotCycle {
  /** Corner states 1 (start of hot isotherm), 2 (end of it), 3 (end of adiabat, start of cold isotherm), 4 (end of cold isotherm). */
  states: [CycleState, CycleState, CycleState, CycleState];
  /** Heat absorbed on the hot isotherm, J: n R Th ln(V2 / V1). */
  heatIn: number;
  /** Heat released on the cold isotherm, J: n R Tc ln(V3 / V4). */
  heatOut: number;
  /** Net work per cycle, J: Qh - Qc. */
  work: number;
  /** Efficiency, equal to 1 - Tc / Th. */
  efficiency: number;
}

/**
 * Carnot cycle of n moles of a monatomic ideal gas. The cycle starts at volume v1 and temperature hot, expands isothermally to
 * v1 * expansionRatio, then expands adiabatically until the temperature is cold (T V^(gamma-1) constant), is compressed
 * isothermally at cold to the volume v4 that lets an adiabat return to state 1, and is compressed adiabatically back to state 1.
 */
export function carnotCycle(moles: number, hot: number, cold: number, v1: number, expansionRatio: number): CarnotCycle {
  requirePositive(moles, 'moles');
  requirePositive(v1, 'v1');
  if (!(expansionRatio > 1)) throw new RangeError(`expansionRatio must be above 1, got ${expansionRatio}`);
  const efficiency = carnotEfficiency(hot, cold);
  const adiabatic = (hot / cold) ** (1 / (GAMMA - 1)); // V ratio of an adiabat between the two temperatures
  const v2 = v1 * expansionRatio;
  const v3 = v2 * adiabatic;
  const v4 = v1 * adiabatic;
  const p = (t: number, v: number): number => (moles * GAS_CONSTANT * t) / v;
  const states: CarnotCycle['states'] = [
    { pressure: p(hot, v1), volume: v1, temperature: hot },
    { pressure: p(hot, v2), volume: v2, temperature: hot },
    { pressure: p(cold, v3), volume: v3, temperature: cold },
    { pressure: p(cold, v4), volume: v4, temperature: cold },
  ];
  const heatIn = moles * GAS_CONSTANT * hot * Math.log(v2 / v1);
  const heatOut = moles * GAS_CONSTANT * cold * Math.log(v3 / v4);
  return { states, heatIn, heatOut, work: heatIn - heatOut, efficiency };
}
