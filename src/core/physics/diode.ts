// Semiconductor diode and half-wave rectifier in SI units (V, A, ohm, F, s). The diode follows the ideal Shockley equation
// I = Is (exp(V / (n VT)) - 1) with VT = k T / q; the rectifier uses a constant forward drop. Pure functions, no DOM access.

import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE } from './constants';

/** Reverse saturation current used by the module, A (an illustrative value for a small silicon diode, not a specific part). */
export const SATURATION_CURRENT = 1e-12;

/** Thermal voltage k T / q, V. */
export function thermalVoltage(temperatureK: number): number {
  if (!(temperatureK > 0) || !Number.isFinite(temperatureK)) throw new RangeError(`temperatureK must be positive, got ${temperatureK}`);
  return (BOLTZMANN_CONSTANT * temperatureK) / ELEMENTARY_CHARGE;
}

/** Shockley diode current, A, for voltage `voltage` (V, positive = forward), ideality factor `ideality` and temperature `temperatureK`. */
export function diodeCurrent(voltage: number, temperatureK = 300, ideality = 1, saturation = SATURATION_CURRENT): number {
  if (!Number.isFinite(voltage)) throw new RangeError('voltage must be finite');
  if (!(ideality >= 1) || !(saturation > 0)) throw new RangeError('ideality must be >= 1 and saturation positive');
  return saturation * Math.expm1(voltage / (ideality * thermalVoltage(temperatureK)));
}

export interface OperatingPoint {
  /** Voltage across the diode, V. */
  voltage: number;
  /** Current through diode and resistor, A. */
  current: number;
  /** Voltage across the resistor, V. */
  resistorVoltage: number;
}

/**
 * Operating point of a source `source` (V) in series with a resistor `resistance` (ohm) and a forward diode: the intersection of the
 * load line I = (E - V) / R with the Shockley curve, found by bisection on V in [0, E].
 */
export function operatingPoint(source: number, resistance: number, temperatureK = 300, ideality = 1): OperatingPoint {
  if (!(source > 0) || !(resistance > 0)) throw new RangeError('source and resistance must be positive');
  let lo = 0;
  let hi = source;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    // f > 0 means the diode would carry more current than the resistor allows, so the real V is lower.
    const f = diodeCurrent(mid, temperatureK, ideality) - (source - mid) / resistance;
    if (f > 0) hi = mid;
    else lo = mid;
  }
  const voltage = (lo + hi) / 2;
  const current = (source - voltage) / resistance;
  return { voltage, current, resistorVoltage: source - voltage };
}

export interface RectifierSample {
  /** Time within one period, s. */
  time: number;
  /** Source voltage, V. */
  source: number;
  /** Output (load) voltage, V. */
  output: number;
}

export interface RectifierResult {
  samples: RectifierSample[];
  /** Highest output voltage in steady state, V. */
  outputMax: number;
  /** Lowest output voltage in steady state, V. */
  outputMin: number;
  /** Peak-to-peak ripple, V. */
  ripple: number;
  /** Average output voltage, V. */
  average: number;
  /** Small-ripple estimate of the ripple, V: I / (f C) with I = Vmax / R. */
  rippleEstimate: number;
}

/**
 * Steady-state half-wave rectifier with a filter capacitor across the load. The diode has a constant forward drop `drop`: it conducts
 * only while the source minus the drop is above the capacitor voltage; otherwise the capacitor discharges through the load. Simulated
 * with `stepsPerPeriod` time steps over several periods until it settles; the last period is returned. `capacitance` may be 0 (no filter).
 */
export function halfWaveRectifier(peak: number, drop: number, frequency: number, load: number, capacitance: number, stepsPerPeriod = 2000): RectifierResult {
  if (!(peak > drop) || !(drop >= 0) || !(frequency > 0) || !(load > 0) || !(capacitance >= 0) || !(stepsPerPeriod >= 100)) {
    throw new RangeError('invalid rectifier parameters');
  }
  const period = 1 / frequency;
  const dt = period / stepsPerPeriod;
  const periods = 30;
  let vc = 0;
  const samples: RectifierSample[] = [];
  for (let p = 0; p < periods; p++) {
    for (let i = 0; i < stepsPerPeriod; i++) {
      const t = i * dt;
      const source = peak * Math.sin(2 * Math.PI * frequency * t);
      const target = source - drop;
      if (capacitance === 0) {
        vc = Math.max(target, 0);
      } else if (target > vc) {
        vc = target; // the diode conducts and the source holds the capacitor up
      } else {
        vc *= Math.exp(-dt / (load * capacitance)); // exact exponential decay through the load over one step
      }
      if (p === periods - 1) samples.push({ time: t, source, output: vc });
    }
  }
  const outputs = samples.map((s) => s.output);
  const outputMax = Math.max(...outputs);
  const outputMin = Math.min(...outputs);
  const average = outputs.reduce((a, b) => a + b, 0) / outputs.length;
  const rippleEstimate = capacitance > 0 ? outputMax / (load * frequency * capacitance) : NaN;
  return { samples, outputMax, outputMin, ripple: outputMax - outputMin, average, rippleEstimate };
}
