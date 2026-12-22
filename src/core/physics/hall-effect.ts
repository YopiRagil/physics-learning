// Hall effect in a rectangular slab: current I along x, magnetic field B along z (out of the page), width w along y, thickness t along z.
// SI units (m, A, T, V, S). Single-carrier model with constant n and mobility; the materials are illustrative rounded values, not data
// for a specific sample. Sign convention: the Hall voltage is V_top - V_bottom with the top at +y; for a magnetic force of either carrier
// sign the carriers pile up at the bottom (-y) edge, so electrons give a positive V_H and holes a negative one. Pure functions.

import { ELEMENTARY_CHARGE, PLANCK_CONSTANT } from './constants';

export type CarrierSign = -1 | 1;

export interface Material {
  id: string;
  name: string;
  /** Sign of the charge carriers: -1 electrons, +1 holes. */
  sign: CarrierSign;
  /** Carrier concentration, m^-3. */
  density: number;
  /** Mobility of the carriers, m^2/(V s). */
  mobility: number;
}

/** Materials offered by the module (rounded, illustrative values near room temperature). */
export const MATERIALS: Record<string, Material> = {
  copper: { id: 'copper', name: 'Tembaga', sign: -1, density: 8.5e28, mobility: 4.4e-3 },
  nsi: { id: 'nsi', name: 'Silikon tipe-n', sign: -1, density: 1e22, mobility: 0.12 },
  psi: { id: 'psi', name: 'Silikon tipe-p', sign: 1, density: 1e22, mobility: 0.04 },
};

/** Width of the slab between the Hall contacts, m (fixed in the module). */
export const SLAB_WIDTH = 4e-3;

/** Length of the slab between the current contacts, m (fixed in the module). */
export const SLAB_LENGTH = 10e-3;

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
}

/** Hall coefficient R_H = 1 / (n q) of a material, m^3/C (negative for electrons). */
export function hallCoefficient(m: Material): number {
  requirePositive(m.density, 'density');
  return 1 / (m.density * m.sign * ELEMENTARY_CHARGE);
}

/** Hall voltage V_top - V_bottom, V: V_H = -R_H I B / t = -I B / (n q t) with signed q (positive for electrons, negative for holes). */
export function hallVoltage(m: Material, current: number, field: number, thickness: number): number {
  requireNonNegative(current, 'current');
  requireNonNegative(field, 'field');
  requirePositive(thickness, 'thickness');
  return (-hallCoefficient(m) * current * field) / thickness;
}

/** Drift speed of the carriers, m/s: v = I / (n e w t). */
export function driftSpeed(m: Material, current: number, thickness: number, width = SLAB_WIDTH): number {
  requireNonNegative(current, 'current');
  requirePositive(thickness, 'thickness');
  requirePositive(width, 'width');
  return current / (m.density * ELEMENTARY_CHARGE * width * thickness);
}

/** Magnitude of the Hall field, V/m: E_H = v B (the electric force balances the magnetic force). */
export function hallField(m: Material, current: number, field: number, thickness: number, width = SLAB_WIDTH): number {
  requireNonNegative(field, 'field');
  return driftSpeed(m, current, thickness, width) * field;
}

/** Carrier concentration recovered from a measured Hall voltage, m^-3: n = I B / (e t |V_H|). */
export function densityFromHall(current: number, field: number, thickness: number, hallVoltageMeasured: number): number {
  requirePositive(current, 'current');
  requirePositive(field, 'field');
  requirePositive(thickness, 'thickness');
  const v = Math.abs(hallVoltageMeasured);
  requirePositive(v, '|hallVoltage|');
  return (current * field) / (ELEMENTARY_CHARGE * thickness * v);
}

/** Carrier sign read from the sign of V_H (electrons give V_H > 0 in this convention). */
export function signFromHall(hallVoltageMeasured: number): CarrierSign {
  if (hallVoltageMeasured === 0 || !Number.isFinite(hallVoltageMeasured)) throw new RangeError('hallVoltageMeasured must be finite and non-zero');
  return hallVoltageMeasured > 0 ? -1 : 1;
}

/** Resistivity from n and mobility, ohm m: rho = 1 / (n e mu). */
export function resistivity(m: Material): number {
  return 1 / (m.density * ELEMENTARY_CHARGE * m.mobility);
}

/** Hall mobility, m^2/(V s): mu_H = |R_H| / rho (equals the drift mobility in the single-carrier model). */
export function hallMobility(m: Material): number {
  return Math.abs(hallCoefficient(m)) / resistivity(m);
}

/** Hall angle between the total field and the current direction, degrees: tan(theta) = mu B. */
export function hallAngleDeg(m: Material, field: number): number {
  requireNonNegative(field, 'field');
  return (Math.atan(m.mobility * field) * 180) / Math.PI;
}

/** Longitudinal voltage along the slab, V: V = rho L I / (w t). */
export function longitudinalVoltage(m: Material, current: number, thickness: number, width = SLAB_WIDTH, length = SLAB_LENGTH): number {
  requireNonNegative(current, 'current');
  requirePositive(thickness, 'thickness');
  return (resistivity(m) * length * current) / (width * thickness);
}

/** Current sensitivity of the slab as a field sensor, V per (A T): S = |V_H| / (I B) = 1 / (n e t). */
export function currentSensitivity(m: Material, thickness: number): number {
  requirePositive(thickness, 'thickness');
  return 1 / (m.density * ELEMENTARY_CHARGE * thickness);
}

/** Resistance quantum of the quantum Hall effect, ohm: R_K = h / e^2 (exact in the 2019 SI). */
export const VON_KLITZING = PLANCK_CONSTANT / (ELEMENTARY_CHARGE * ELEMENTARY_CHARGE);
