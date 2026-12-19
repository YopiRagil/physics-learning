// Inductors in SI units (H, A, V, ohm, s): the inductance of a long solenoid, energy stored, the RL circuit with a switch, and the
// average emf when the current is interrupted. Pure functions, no DOM access.

import { VACUUM_PERMEABILITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Inductance of a long solenoid, H: mu0 mu_r N^2 A / length (ideal: uniform field, length much larger than the radius). */
export function solenoidInductance(turns: number, area: number, length: number, relativePermeability = 1): number {
  requirePositive(turns, 'turns');
  requirePositive(area, 'area');
  requirePositive(length, 'length');
  requirePositive(relativePermeability, 'relativePermeability');
  return (VACUUM_PERMEABILITY * relativePermeability * turns * turns * area) / length;
}

/** Energy stored in an inductor, J: L I^2 / 2. */
export function inductorEnergy(inductance: number, current: number): number {
  requirePositive(inductance, 'inductance');
  if (!Number.isFinite(current)) throw new RangeError('current must be finite');
  return 0.5 * inductance * current * current;
}

/** Time constant of an RL circuit, s: L / R. */
export function timeConstant(inductance: number, resistance: number): number {
  requirePositive(inductance, 'inductance');
  requirePositive(resistance, 'resistance');
  return inductance / resistance;
}

/** Current t seconds after a source `voltage` is switched on across a resistor `resistance` in series with an inductor `inductance`, A: (V/R)(1 - exp(-t/tau)). */
export function riseCurrent(voltage: number, resistance: number, inductance: number, time: number): number {
  requirePositive(voltage, 'voltage');
  if (!(time >= 0) || !Number.isFinite(time)) throw new RangeError('time must be non-negative');
  return (voltage / resistance) * (1 - Math.exp(-time / timeConstant(inductance, resistance)));
}

/** Current t seconds after the source is replaced by a short circuit (the resistor and inductor in a loop), A: I0 exp(-t/tau). */
export function decayCurrent(initialCurrent: number, resistance: number, inductance: number, time: number): number {
  if (!Number.isFinite(initialCurrent)) throw new RangeError('initialCurrent must be finite');
  if (!(time >= 0) || !Number.isFinite(time)) throw new RangeError('time must be non-negative');
  return initialCurrent * Math.exp(-time / timeConstant(inductance, resistance));
}

/** Voltage across the inductor while the current rises, V: V exp(-t/tau). */
export function inductorVoltageRise(voltage: number, resistance: number, inductance: number, time: number): number {
  requirePositive(voltage, 'voltage');
  if (!(time >= 0) || !Number.isFinite(time)) throw new RangeError('time must be non-negative');
  return voltage * Math.exp(-time / timeConstant(inductance, resistance));
}

/** Time for the rising current to reach `fraction` (0 < fraction < 1) of its final value, s: -tau ln(1 - fraction). */
export function timeToFraction(fraction: number, inductance: number, resistance: number): number {
  if (!(fraction > 0 && fraction < 1)) throw new RangeError('fraction must be between 0 and 1');
  return -timeConstant(inductance, resistance) * Math.log(1 - fraction);
}

/** Average emf magnitude when the current `current` is brought to zero in `interval` seconds, V: L I / dt. */
export function interruptionEmf(inductance: number, current: number, interval: number): number {
  requirePositive(inductance, 'inductance');
  requirePositive(interval, 'interval');
  if (!Number.isFinite(current)) throw new RangeError('current must be finite');
  return (inductance * Math.abs(current)) / interval;
}
