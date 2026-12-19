// Elasticity in SI units (N, m, m^2, Pa, N/m, J): Hooke's law for a spring, stress and strain in a wire, Young's modulus, and
// two springs in series or in parallel. Only the elastic (reversible) range is modelled. Pure functions, no DOM access.

import { STANDARD_GRAVITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** A wire material with its Young's modulus in Pa; textbook values, approximate (they depend on the alloy). */
export interface Material {
  id: string;
  name: string;
  youngModulus: number;
}

/** Wire materials for the sliders. Rounded textbook values in Pa. */
export const MATERIALS: Material[] = [
  { id: 'steel', name: 'Baja', youngModulus: 200e9 },
  { id: 'copper', name: 'Tembaga', youngModulus: 120e9 },
  { id: 'brass', name: 'Kuningan', youngModulus: 100e9 },
  { id: 'aluminium', name: 'Aluminium', youngModulus: 70e9 },
];

/** Weight of a mass, N: m g (standard gravity). */
export function weight(mass: number): number {
  requirePositive(mass, 'mass');
  return mass * STANDARD_GRAVITY;
}

/** Spring extension, m: F / k. */
export function springExtension(force: number, springConstant: number): number {
  requirePositive(force, 'force');
  requirePositive(springConstant, 'springConstant');
  return force / springConstant;
}

/** Energy stored in a spring, J: (1/2) k x^2. */
export function springEnergy(springConstant: number, extension: number): number {
  requirePositive(springConstant, 'springConstant');
  requirePositive(extension, 'extension');
  return 0.5 * springConstant * extension * extension;
}

/** Cross-section area of a round wire, m^2: pi d^2 / 4. */
export function wireArea(diameter: number): number {
  requirePositive(diameter, 'diameter');
  return (Math.PI * diameter * diameter) / 4;
}

/** Stress, Pa: F / A. */
export function stress(force: number, area: number): number {
  requirePositive(force, 'force');
  requirePositive(area, 'area');
  return force / area;
}

/** Strain (dimensionless): extension / original length. */
export function strain(extension: number, length: number): number {
  requirePositive(extension, 'extension');
  requirePositive(length, 'length');
  return extension / length;
}

/** Extension of a wire, m: F L / (A E). */
export function wireExtension(force: number, length: number, area: number, youngModulus: number): number {
  requirePositive(force, 'force');
  requirePositive(length, 'length');
  requirePositive(area, 'area');
  requirePositive(youngModulus, 'youngModulus');
  return (force * length) / (area * youngModulus);
}

/** Effective spring constant of a wire, N/m: E A / L. */
export function wireSpringConstant(length: number, area: number, youngModulus: number): number {
  requirePositive(length, 'length');
  requirePositive(area, 'area');
  requirePositive(youngModulus, 'youngModulus');
  return (youngModulus * area) / length;
}

/** Elastic energy stored per unit volume, J/m^3: (1/2) stress strain. */
export function energyDensity(stressValue: number, strainValue: number): number {
  requirePositive(stressValue, 'stress');
  requirePositive(strainValue, 'strain');
  return 0.5 * stressValue * strainValue;
}

/** How two springs are connected. */
export type Connection = 'series' | 'parallel';

/** Result of a force applied to two springs. */
export interface TwoSprings {
  equivalent: number;
  extension: number;
  force1: number;
  force2: number;
  extension1: number;
  extension2: number;
  energy1: number;
  energy2: number;
}

/**
 * Two springs k1 and k2 loaded by a total force F. Series: both carry F, the extensions add, k_eq = k1 k2 / (k1 + k2). Parallel: both have
 * the same extension, the forces add, k_eq = k1 + k2.
 */
export function twoSprings(connection: Connection, k1: number, k2: number, force: number): TwoSprings {
  requirePositive(k1, 'k1');
  requirePositive(k2, 'k2');
  requirePositive(force, 'force');
  if (connection === 'series') {
    const equivalent = (k1 * k2) / (k1 + k2);
    const e1 = force / k1;
    const e2 = force / k2;
    return { equivalent, extension: e1 + e2, force1: force, force2: force, extension1: e1, extension2: e2, energy1: 0.5 * k1 * e1 * e1, energy2: 0.5 * k2 * e2 * e2 };
  }
  const equivalent = k1 + k2;
  const x = force / equivalent;
  return { equivalent, extension: x, force1: k1 * x, force2: k2 * x, extension1: x, extension2: x, energy1: 0.5 * k1 * x * x, energy2: 0.5 * k2 * x * x };
}
