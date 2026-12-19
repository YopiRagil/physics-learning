// Bipolar junction transistor (NPN) in a common-emitter circuit, SI units (V, A, ohm). Three regions: cutoff (no base current),
// active (Ic = beta Ib) and saturation (collector current limited by the supply and collector resistor). Constant Vbe and Vce(sat)
// model, plus the small-signal voltage gain. Pure functions, no DOM access.

import { thermalVoltage } from './diode';

/** Base-emitter voltage when the transistor conducts, V (a typical silicon value used as a constant by the module). */
export const BASE_EMITTER_VOLTAGE = 0.7;

/** Collector-emitter voltage in saturation, V (a typical value used as a constant by the module). */
export const SATURATION_VOLTAGE = 0.2;

export type Region = 'cutoff' | 'active' | 'saturation';

export interface Operation {
  region: Region;
  /** Base current, A. */
  baseCurrent: number;
  /** Collector current, A. */
  collectorCurrent: number;
  /** Collector-emitter voltage, V. */
  collectorVoltage: number;
  /** Collector current that the circuit would allow in saturation, A: (Vcc - Vce(sat)) / Rc. */
  saturationCurrent: number;
  /** Ic / Ib actually reached (0 in cutoff). */
  effectiveGain: number;
}

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** State of the circuit for a given base current: `beta` current gain, `supply` Vcc (V), `collectorResistor` Rc (ohm). */
export function fromBaseCurrent(baseCurrent: number, beta: number, supply: number, collectorResistor: number): Operation {
  if (!Number.isFinite(baseCurrent) || baseCurrent < 0) throw new RangeError('baseCurrent must be non-negative');
  requirePositive(beta, 'beta');
  requirePositive(supply, 'supply');
  requirePositive(collectorResistor, 'collectorResistor');
  if (!(supply > SATURATION_VOLTAGE)) throw new RangeError('supply must exceed the saturation voltage');
  const saturationCurrent = (supply - SATURATION_VOLTAGE) / collectorResistor;
  if (baseCurrent === 0) {
    return { region: 'cutoff', baseCurrent, collectorCurrent: 0, collectorVoltage: supply, saturationCurrent, effectiveGain: 0 };
  }
  const wanted = beta * baseCurrent;
  if (wanted >= saturationCurrent) {
    return { region: 'saturation', baseCurrent, collectorCurrent: saturationCurrent, collectorVoltage: SATURATION_VOLTAGE, saturationCurrent, effectiveGain: saturationCurrent / baseCurrent };
  }
  return { region: 'active', baseCurrent, collectorCurrent: wanted, collectorVoltage: supply - wanted * collectorResistor, saturationCurrent, effectiveGain: beta };
}

/** Same circuit driven by an input voltage through a base resistor Rb: Ib = (Vin - Vbe) / Rb when Vin > Vbe, otherwise 0. */
export function fromInputVoltage(inputVoltage: number, baseResistor: number, beta: number, supply: number, collectorResistor: number): Operation {
  if (!Number.isFinite(inputVoltage)) throw new RangeError('inputVoltage must be finite');
  requirePositive(baseResistor, 'baseResistor');
  const ib = inputVoltage > BASE_EMITTER_VOLTAGE ? (inputVoltage - BASE_EMITTER_VOLTAGE) / baseResistor : 0;
  return fromBaseCurrent(ib, beta, supply, collectorResistor);
}

/** Transconductance, S: Ic / VT (VT = k T / q at `temperatureK`). */
export function transconductance(collectorCurrent: number, temperatureK = 300): number {
  requirePositive(collectorCurrent, 'collectorCurrent');
  return collectorCurrent / thermalVoltage(temperatureK);
}

/** Small-signal voltage gain of the common-emitter stage, dimensionless (negative: inverting): -gm Rc (output resistance of the transistor ignored). */
export function voltageGain(collectorCurrent: number, collectorResistor: number, temperatureK = 300): number {
  requirePositive(collectorResistor, 'collectorResistor');
  return -transconductance(collectorCurrent, temperatureK) * collectorResistor;
}
