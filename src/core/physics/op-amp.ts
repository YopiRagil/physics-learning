// Operational amplifier (op-amp) with negative feedback in the ideal model (infinite open-loop gain, no input current, virtual short),
// plus two real limits: output saturation near the supply rails and a finite gain-bandwidth product. SI units (V, ohm, Hz).
// Pure functions, no DOM access.

/** Supply rail magnitude, V (the module draws +/- this value). */
export const SUPPLY_VOLTAGE = 12;

/** How far below a rail the output stops, V (a typical illustrative value for a general-purpose op-amp). */
export const RAIL_HEADROOM = 1.5;

/** Largest output magnitude, V. */
export const OUTPUT_LIMIT = SUPPLY_VOLTAGE - RAIL_HEADROOM;

/** Gain-bandwidth product, Hz (about 1 MHz, a typical illustrative value for a general-purpose op-amp, not a specific part). */
export const GAIN_BANDWIDTH = 1e6;

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
}

/** Closed-loop voltage gain of the inverting amplifier: -Rf / Rin. */
export function invertingGain(feedback: number, input: number): number {
  requirePositive(feedback, 'feedback');
  requirePositive(input, 'input');
  return -feedback / input;
}

/** Closed-loop voltage gain of the non-inverting amplifier: 1 + Rf / Rg (Rf = 0 gives the voltage follower, gain 1). */
export function nonInvertingGain(feedback: number, ground: number): number {
  requireNonNegative(feedback, 'feedback');
  requirePositive(ground, 'ground');
  return 1 + feedback / ground;
}

export interface Output {
  /** Output voltage the ideal equation asks for, V. */
  ideal: number;
  /** Output voltage actually reached, V (limited to +/- OUTPUT_LIMIT). */
  actual: number;
  /** True when the output is held at a limit. */
  clipped: boolean;
}

/** Output of an amplifier with closed-loop `gain` for input `inputVoltage`, limited to +/- OUTPUT_LIMIT. */
export function output(gain: number, inputVoltage: number): Output {
  if (typeof gain !== 'number' || !Number.isFinite(gain)) throw new RangeError(`gain must be finite, got ${gain}`);
  if (typeof inputVoltage !== 'number' || !Number.isFinite(inputVoltage)) throw new RangeError(`inputVoltage must be finite, got ${inputVoltage}`);
  const ideal = gain * inputVoltage;
  const actual = Math.max(-OUTPUT_LIMIT, Math.min(OUTPUT_LIMIT, ideal));
  return { ideal, actual, clipped: actual !== ideal };
}

/** Current through the input resistor of the inverting amplifier, A (the inverting input sits at a virtual ground, 0 V). */
export function invertingInputCurrent(inputVoltage: number, input: number): number {
  requirePositive(input, 'input');
  return inputVoltage / input;
}

/** -3 dB bandwidth of an amplifier with closed-loop gain magnitude `gain`, Hz: GBW / |gain|. */
export function bandwidth(gain: number, gainBandwidth = GAIN_BANDWIDTH): number {
  requirePositive(Math.abs(gain), '|gain|');
  requirePositive(gainBandwidth, 'gainBandwidth');
  return gainBandwidth / Math.abs(gain);
}

/** Gain magnitude at frequency `frequency` for a single-pole response: |G| / sqrt(1 + (f / fc)^2), with fc = GBW / |G|. */
export function gainAtFrequency(gain: number, frequency: number, gainBandwidth = GAIN_BANDWIDTH): number {
  requireNonNegative(frequency, 'frequency');
  const corner = bandwidth(gain, gainBandwidth);
  return Math.abs(gain) / Math.sqrt(1 + (frequency / corner) ** 2);
}

/** Phase lag of the output behind its low-frequency value, degrees: atan(f / fc). */
export function phaseLagDeg(gain: number, frequency: number, gainBandwidth = GAIN_BANDWIDTH): number {
  requireNonNegative(frequency, 'frequency');
  return (Math.atan(frequency / bandwidth(gain, gainBandwidth)) * 180) / Math.PI;
}

/** A gain magnitude expressed in decibels, dB: 20 log10 |G|. */
export function decibels(gain: number): number {
  requirePositive(Math.abs(gain), '|gain|');
  return 20 * Math.log10(Math.abs(gain));
}
