// Transformers and power transmission in SI units (V, A, W, ohm). An ideal transformer has no losses; a real one is described by
// an efficiency. Transmission loss is I^2 R in the line. AC values are RMS. Pure functions, no DOM access.

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireFraction(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || !(value > 0 && value <= 1)) throw new RangeError(`${name} must be in (0, 1], got ${value}`);
}

/** Secondary voltage of an ideal transformer, V: Vp Ns / Np. */
export function secondaryVoltage(primaryVoltage: number, primaryTurns: number, secondaryTurns: number): number {
  requirePositive(primaryVoltage, 'primaryVoltage');
  requirePositive(primaryTurns, 'primaryTurns');
  requirePositive(secondaryTurns, 'secondaryTurns');
  return (primaryVoltage * secondaryTurns) / primaryTurns;
}

/** Primary current of an ideal transformer, A, from the secondary current: Is Ns / Np. */
export function primaryCurrent(secondaryCurrent: number, primaryTurns: number, secondaryTurns: number): number {
  requirePositive(secondaryCurrent, 'secondaryCurrent');
  requirePositive(primaryTurns, 'primaryTurns');
  requirePositive(secondaryTurns, 'secondaryTurns');
  return (secondaryCurrent * secondaryTurns) / primaryTurns;
}

/** Current through a resistive load, A: V / R. */
export function loadCurrent(voltage: number, resistance: number): number {
  requirePositive(voltage, 'voltage');
  requirePositive(resistance, 'resistance');
  return voltage / resistance;
}

/** Input power needed for a given output power at a given efficiency, W: Pout / eta. */
export function inputPower(outputPower: number, efficiency: number): number {
  requirePositive(outputPower, 'outputPower');
  requireFraction(efficiency, 'efficiency');
  return outputPower / efficiency;
}

/** Power lost as heat in a transformer, W: Pin - Pout. */
export function transformerLoss(outputPower: number, efficiency: number): number {
  return inputPower(outputPower, efficiency) - outputPower;
}

export interface Transmission {
  /** Line current, A: P / V. */
  current: number;
  /** Power lost in the line, W: I^2 R. */
  loss: number;
  /** Power that reaches the end of the line, W. */
  delivered: number;
  /** Fraction of the sent power lost in the line. */
  lossFraction: number;
  /** Voltage drop along the line, V: I R. */
  drop: number;
}

/**
 * A line of total resistance `lineResistance` (both wires) carries power `sentPower` at line voltage `voltage`. The current is
 * P / V (power factor 1 assumed), so doubling the voltage quarters the loss.
 */
export function transmission(sentPower: number, voltage: number, lineResistance: number): Transmission {
  requirePositive(sentPower, 'sentPower');
  requirePositive(voltage, 'voltage');
  requirePositive(lineResistance, 'lineResistance');
  const current = sentPower / voltage;
  const loss = current * current * lineResistance;
  if (loss >= sentPower) throw new RangeError('line loss must stay below the sent power');
  return { current, loss, delivered: sentPower - loss, lossFraction: loss / sentPower, drop: current * lineResistance };
}
