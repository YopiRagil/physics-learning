// Direct-current circuits in SI units (V, A, ohm, W): Ohm's law, series and parallel resistors, and a two-battery
// network solved with Kirchhoff's laws. Pure functions, no DOM access.

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${name} must be a finite number, got ${value}`);
}

export interface OhmResult {
  /** Current, A: I = V / R. */
  current: number;
  /** Power, W: P = V I = V^2 / R = I^2 R. */
  power: number;
}

/** Ohm's law for one resistor. */
export function ohm(voltage: number, resistance: number): OhmResult {
  requirePositive(voltage, 'voltage');
  requirePositive(resistance, 'resistance');
  const current = voltage / resistance;
  return { current, power: voltage * current };
}

/** Equivalent resistance of resistors in series, ohm. */
export function seriesResistance(resistors: number[]): number {
  if (resistors.length === 0) throw new RangeError('at least one resistor is needed');
  resistors.forEach((r, i) => requirePositive(r, `R${i + 1}`));
  return resistors.reduce((sum, r) => sum + r, 0);
}

/** Equivalent resistance of resistors in parallel, ohm. */
export function parallelResistance(resistors: number[]): number {
  if (resistors.length === 0) throw new RangeError('at least one resistor is needed');
  resistors.forEach((r, i) => requirePositive(r, `R${i + 1}`));
  return 1 / resistors.reduce((sum, r) => sum + 1 / r, 0);
}

export type Layout = 'seri' | 'paralel' | 'campuran';

export interface ResistorState {
  /** Voltage across it, V. */
  voltage: number;
  /** Current through it, A. */
  current: number;
  /** Power dissipated, W. */
  power: number;
}

export interface Network {
  total: { resistance: number; current: number; power: number };
  /** R1, R2, R3 in this order. */
  resistors: [ResistorState, ResistorState, ResistorState];
}

/**
 * Three resistors on one battery. seri: R1, R2, R3 in series. paralel: all three in parallel.
 * campuran: R1 in series with the parallel pair (R2, R3).
 */
export function network(layout: Layout, r1: number, r2: number, r3: number, voltage: number): Network {
  requirePositive(voltage, 'voltage');
  const state = (v: number, r: number): ResistorState => ({ voltage: v, current: v / r, power: (v * v) / r });
  if (layout === 'seri') {
    const total = seriesResistance([r1, r2, r3]);
    const i = voltage / total;
    return { total: { resistance: total, current: i, power: voltage * i }, resistors: [state(i * r1, r1), state(i * r2, r2), state(i * r3, r3)] };
  }
  if (layout === 'paralel') {
    const total = parallelResistance([r1, r2, r3]);
    return { total: { resistance: total, current: voltage / total, power: (voltage * voltage) / total }, resistors: [state(voltage, r1), state(voltage, r2), state(voltage, r3)] };
  }
  if (layout === 'campuran') {
    const pair = parallelResistance([r2, r3]);
    const total = r1 + pair;
    const i = voltage / total;
    const vPair = i * pair;
    return { total: { resistance: total, current: i, power: voltage * i }, resistors: [state(i * r1, r1), state(vPair, r2), state(vPair, r3)] };
  }
  throw new RangeError(`unknown layout ${String(layout)}`);
}

export interface TwoLoop {
  /** Current up through branch 1 (battery E1 with R1), A; negative = flows the other way. */
  i1: number;
  /** Current up through branch 2 (battery E2 with R2), A. */
  i2: number;
  /** Current down through the middle resistor R3, A: I3 = I1 + I2. */
  i3: number;
  /** Voltage of the top junction relative to the bottom rail, V. */
  junction: number;
  /** Power delivered by each battery, W (negative when the battery is being charged). */
  powerSource1: number;
  powerSource2: number;
  /** Total power heating the three resistors, W (equals powerSource1 + powerSource2). */
  powerResistors: number;
}

/**
 * Two batteries (E1 with R1, E2 with R2) feed a middle resistor R3 between the same two rails; the positive terminals face
 * the top junction. Kirchhoff: junction law I1 + I2 = I3, loop laws E1 - I1 R1 - I3 R3 = 0 and E2 - I2 R2 - I3 R3 = 0.
 * Eliminating the currents gives the junction voltage V = (E1/R1 + E2/R2) / (1/R1 + 1/R2 + 1/R3), then I_k = (E_k - V) / R_k.
 */
export function twoLoop(e1: number, e2: number, r1: number, r2: number, r3: number): TwoLoop {
  requireFinite(e1, 'E1');
  requireFinite(e2, 'E2');
  requirePositive(r1, 'R1');
  requirePositive(r2, 'R2');
  requirePositive(r3, 'R3');
  const junction = (e1 / r1 + e2 / r2) / (1 / r1 + 1 / r2 + 1 / r3);
  const i1 = (e1 - junction) / r1;
  const i2 = (e2 - junction) / r2;
  const i3 = junction / r3;
  return { i1, i2, i3, junction, powerSource1: e1 * i1, powerSource2: e2 * i2, powerResistors: i1 * i1 * r1 + i2 * i2 * r2 + i3 * i3 * r3 };
}
