// Charged particles in electric and magnetic fields, SI units (kg, C, V, T, m, s), non-relativistic formulas with the Lorentz factor
// reported so the caller can warn when they stop being accurate. Pure functions, no DOM access.

import { ELEMENTARY_CHARGE, PROTON_MASS, SPEED_OF_LIGHT } from './constants';

export interface Particle {
  id: string;
  name: string;
  /** Mass, kg. */
  mass: number;
  /** Charge, C (positive). */
  charge: number;
}

/** Particles offered by the module. Deuteron and alpha masses are CODATA 2018 values. */
export const PARTICLES: Record<string, Particle> = {
  proton: { id: 'proton', name: 'Proton', mass: PROTON_MASS, charge: ELEMENTARY_CHARGE },
  deuteron: { id: 'deuteron', name: 'Deuteron', mass: 3.3435837724e-27, charge: ELEMENTARY_CHARGE },
  alpha: { id: 'alpha', name: 'Partikel alfa', mass: 6.6446573357e-27, charge: 2 * ELEMENTARY_CHARGE },
};

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Speed at which the electric and magnetic forces cancel in a velocity selector, m/s: v = E / B. */
export function selectorSpeed(electricField: number, magneticField: number): number {
  requirePositive(electricField, 'electricField');
  requirePositive(magneticField, 'magneticField');
  return electricField / magneticField;
}

/**
 * Net force per unit charge on a particle of speed `speed` crossing perpendicular E and B fields, N/C: v B - E. Positive means
 * the magnetic force wins, negative the electric force; zero means the particle passes straight.
 */
export function selectorNetForcePerCharge(speed: number, electricField: number, magneticField: number): number {
  requirePositive(speed, 'speed');
  requirePositive(electricField, 'electricField');
  requirePositive(magneticField, 'magneticField');
  return speed * magneticField - electricField;
}

/** Speed gained by a particle accelerated from rest through `voltage`, m/s: v = sqrt(2 q V / m). */
export function speedFromVoltage(charge: number, mass: number, voltage: number): number {
  requirePositive(charge, 'charge');
  requirePositive(mass, 'mass');
  requirePositive(voltage, 'voltage');
  return Math.sqrt((2 * charge * voltage) / mass);
}

/** Radius of the circular path in a uniform magnetic field, m: r = m v / (q B). */
export function orbitRadius(mass: number, speed: number, charge: number, magneticField: number): number {
  requirePositive(mass, 'mass');
  requirePositive(speed, 'speed');
  requirePositive(charge, 'charge');
  requirePositive(magneticField, 'magneticField');
  return (mass * speed) / (charge * magneticField);
}

/** Cyclotron (orbital) frequency, Hz: f = q B / (2 pi m); it does not depend on speed or radius. */
export function cyclotronFrequency(charge: number, magneticField: number, mass: number): number {
  requirePositive(charge, 'charge');
  requirePositive(magneticField, 'magneticField');
  requirePositive(mass, 'mass');
  return (charge * magneticField) / (2 * Math.PI * mass);
}

/** Speed at the outer radius of a cyclotron, m/s: v = q B R / m. */
export function cyclotronSpeed(charge: number, magneticField: number, radius: number, mass: number): number {
  requirePositive(radius, 'radius');
  return (charge * magneticField * radius) / mass;
}

/** Non-relativistic kinetic energy, J: m v^2 / 2. */
export function kineticEnergy(mass: number, speed: number): number {
  requirePositive(mass, 'mass');
  requirePositive(speed, 'speed');
  return 0.5 * mass * speed * speed;
}

/** v / c. */
export function beta(speed: number): number {
  requirePositive(speed, 'speed');
  return speed / SPEED_OF_LIGHT;
}

/** Lorentz factor 1 / sqrt(1 - beta^2); throws if speed is not below c. */
export function lorentzFactor(speed: number): number {
  const b = beta(speed);
  if (b >= 1) throw new RangeError('speed must be below the speed of light');
  return 1 / Math.sqrt(1 - b * b);
}
