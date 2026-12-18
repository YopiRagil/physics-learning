// Capacitors and RC circuits in SI units (F, C, V, J, m, ohm, s): the parallel-plate capacitor, dielectrics, partial slab insertion,
// series and parallel combinations, and charging and discharging through a resistor. Pure functions, no DOM access.

import { VACUUM_PERMITTIVITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** A dielectric with its relative permittivity (dielectric constant) at room temperature; textbook values, approximate. */
export interface Dielectric {
  id: string;
  name: string;
  kappa: number;
}

/** Dielectrics for the sliders. Values are rounded textbook figures and depend on composition, temperature and frequency. */
export const DIELECTRICS: Dielectric[] = [
  { id: 'vacuum', name: 'Vakum', kappa: 1 },
  { id: 'teflon', name: 'Teflon', kappa: 2.1 },
  { id: 'paper', name: 'Kertas', kappa: 3.7 },
  { id: 'glass', name: 'Kaca', kappa: 5 },
  { id: 'water', name: 'Air murni', kappa: 80 },
];

/** Capacitance of a parallel-plate capacitor, F: kappa eps0 A / d (plates of area A in m^2, gap d in m). */
export function parallelPlate(area: number, gap: number, kappa: number): number {
  requirePositive(area, 'area');
  requirePositive(gap, 'gap');
  requirePositive(kappa, 'kappa');
  return (kappa * VACUUM_PERMITTIVITY * area) / gap;
}

/** Stored charge, C: Q = C V. */
export function charge(capacitance: number, voltage: number): number {
  requirePositive(capacitance, 'capacitance');
  requirePositive(voltage, 'voltage');
  return capacitance * voltage;
}

/** Stored energy, J: (1/2) C V^2. */
export function energy(capacitance: number, voltage: number): number {
  requirePositive(capacitance, 'capacitance');
  requirePositive(voltage, 'voltage');
  return 0.5 * capacitance * voltage * voltage;
}

/** Field between the plates, V/m: V / d. */
export function field(voltage: number, gap: number): number {
  requirePositive(voltage, 'voltage');
  requirePositive(gap, 'gap');
  return voltage / gap;
}

/** Equivalent capacitance of capacitors in series, F: 1 / sum(1 / C). */
export function series(capacitances: number[]): number {
  if (capacitances.length === 0) throw new RangeError('at least one capacitance is required');
  capacitances.forEach((c) => requirePositive(c, 'capacitance'));
  return 1 / capacitances.reduce((sum, c) => sum + 1 / c, 0);
}

/** Equivalent capacitance of capacitors in parallel, F: sum(C). */
export function parallel(capacitances: number[]): number {
  if (capacitances.length === 0) throw new RangeError('at least one capacitance is required');
  capacitances.forEach((c) => requirePositive(c, 'capacitance'));
  return capacitances.reduce((sum, c) => sum + c, 0);
}

/** Capacitance with a dielectric slab filling a fraction (0 to 1) of the plate length, edge effects ignored, F: eps0 w (kappa x + (L - x)) / d. */
export function partialSlab(width: number, length: number, gap: number, kappa: number, fraction: number): number {
  requirePositive(width, 'width');
  requirePositive(length, 'length');
  requirePositive(gap, 'gap');
  requirePositive(kappa, 'kappa');
  if (!(fraction >= 0 && fraction <= 1)) throw new RangeError(`fraction must be in [0, 1], got ${fraction}`);
  const x = fraction * length;
  return (VACUUM_PERMITTIVITY * width * (kappa * x + (length - x))) / gap;
}

/** State of a charged capacitor after its capacitance changes from c0 to c1. */
export interface CapacitorState {
  capacitance: number;
  charge: number;
  voltage: number;
  energy: number;
}

/**
 * A capacitor c0 charged to v0 changes its capacitance to c1 (for example by sliding in a dielectric). If the battery stays connected the
 * voltage stays v0 and the charge changes; if the battery is disconnected the charge stays and the voltage changes.
 */
export function changeCapacitance(c0: number, v0: number, c1: number, batteryConnected: boolean): CapacitorState {
  requirePositive(c0, 'c0');
  requirePositive(v0, 'v0');
  requirePositive(c1, 'c1');
  if (batteryConnected) return { capacitance: c1, charge: c1 * v0, voltage: v0, energy: 0.5 * c1 * v0 * v0 };
  const q = c0 * v0;
  return { capacitance: c1, charge: q, voltage: q / c1, energy: (q * q) / (2 * c1) };
}

/** RC time constant, s: R C. */
export function timeConstant(resistance: number, capacitance: number): number {
  requirePositive(resistance, 'resistance');
  requirePositive(capacitance, 'capacitance');
  return resistance * capacitance;
}

function requireTime(time: number): void {
  if (typeof time !== 'number' || !Number.isFinite(time) || time < 0) throw new RangeError(`time must be a non-negative finite number, got ${time}`);
}

/** Capacitor voltage while charging from zero through R to a source v0, V: v0 (1 - e^(-t/RC)). */
export function chargingVoltage(v0: number, resistance: number, capacitance: number, time: number): number {
  requirePositive(v0, 'v0');
  requireTime(time);
  return v0 * (1 - Math.exp(-time / timeConstant(resistance, capacitance)));
}

/** Capacitor voltage while discharging from v0 through R, V: v0 e^(-t/RC). */
export function dischargingVoltage(v0: number, resistance: number, capacitance: number, time: number): number {
  requirePositive(v0, 'v0');
  requireTime(time);
  return v0 * Math.exp(-time / timeConstant(resistance, capacitance));
}

/** Magnitude of the circuit current in either process, A: (v0 / R) e^(-t/RC). */
export function rcCurrent(v0: number, resistance: number, capacitance: number, time: number): number {
  requirePositive(v0, 'v0');
  requirePositive(resistance, 'resistance');
  requireTime(time);
  return (v0 / resistance) * Math.exp(-time / timeConstant(resistance, capacitance));
}
