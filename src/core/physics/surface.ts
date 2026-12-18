// Surface tension and viscosity in SI units (N/m, Pa·s, kg/m^3, m, m/s): capillary rise, pressure inside drops and bubbles, and
// the terminal speed of a small sphere falling in a viscous fluid (Stokes' law). Liquid data are rounded textbook values at
// about 20 °C. Pure functions, no DOM access.

import { STANDARD_GRAVITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** A liquid in a clean glass tube: surface tension (N/m), density (kg/m^3), assumed contact angle (degrees), viscosity (Pa·s). */
export interface Liquid {
  id: string;
  name: string;
  tension: number;
  density: number;
  contactAngle: number;
  viscosity: number;
}

/** Liquids for the sliders; rounded textbook values near 20 °C. The contact angles are typical assumed values, not measured. */
export const LIQUIDS: Liquid[] = [
  { id: 'water', name: 'Air', tension: 0.0728, density: 998, contactAngle: 0, viscosity: 1.0e-3 },
  { id: 'ethanol', name: 'Etanol', tension: 0.0223, density: 789, contactAngle: 0, viscosity: 1.2e-3 },
  { id: 'mercury', name: 'Raksa', tension: 0.485, density: 13534, contactAngle: 140, viscosity: 1.55e-3 },
];

/** Fluids for Stokes' law: density (kg/m^3) and viscosity (Pa·s), rounded near 20 °C. */
export interface Fluid {
  id: string;
  name: string;
  density: number;
  viscosity: number;
}

export const FLUIDS: Fluid[] = [
  { id: 'water', name: 'Air', density: 998, viscosity: 1.0e-3 },
  { id: 'oil', name: 'Minyak zaitun', density: 913, viscosity: 0.081 },
  { id: 'glycerol', name: 'Gliserol', density: 1261, viscosity: 1.41 },
];

/** Spheres for Stokes' law: density in kg/m^3 (rounded). */
export interface Sphere {
  id: string;
  name: string;
  density: number;
}

export const SPHERES: Sphere[] = [
  { id: 'steel', name: 'Baja', density: 7800 },
  { id: 'glass', name: 'Kaca', density: 2500 },
  { id: 'aluminium', name: 'Aluminium', density: 2700 },
];

/** Capillary height, m: 2 gamma cos(theta) / (rho g r). Negative means the surface is pushed below the outside level (depression). */
export function capillaryHeight(tension: number, contactAngleDeg: number, density: number, radius: number): number {
  requirePositive(tension, 'tension');
  requirePositive(density, 'density');
  requirePositive(radius, 'radius');
  if (!(contactAngleDeg >= 0 && contactAngleDeg <= 180)) throw new RangeError(`contactAngleDeg must be in [0, 180], got ${contactAngleDeg}`);
  return (2 * tension * Math.cos((contactAngleDeg * Math.PI) / 180)) / (density * STANDARD_GRAVITY * radius);
}

/** Extra pressure inside a liquid drop, Pa: 2 gamma / R (one surface). */
export function dropPressure(tension: number, radius: number): number {
  requirePositive(tension, 'tension');
  requirePositive(radius, 'radius');
  return (2 * tension) / radius;
}

/** Extra pressure inside a soap bubble, Pa: 4 gamma / R (two surfaces, thin film). */
export function bubblePressure(tension: number, radius: number): number {
  requirePositive(tension, 'tension');
  requirePositive(radius, 'radius');
  return (4 * tension) / radius;
}

/** Force on a movable wire of length L pulled by a soap film with two surfaces, N: 2 gamma L. */
export function filmForce(tension: number, length: number): number {
  requirePositive(tension, 'tension');
  requirePositive(length, 'length');
  return 2 * tension * length;
}

/** Terminal speed of a sphere in a viscous fluid, m/s: 2 r^2 (rho_s - rho_f) g / (9 eta). Negative when the sphere floats up. */
export function terminalSpeed(radius: number, sphereDensity: number, fluidDensity: number, viscosity: number): number {
  requirePositive(radius, 'radius');
  requirePositive(sphereDensity, 'sphereDensity');
  requirePositive(fluidDensity, 'fluidDensity');
  requirePositive(viscosity, 'viscosity');
  return (2 * radius * radius * (sphereDensity - fluidDensity) * STANDARD_GRAVITY) / (9 * viscosity);
}

/** Time constant of the approach to terminal speed, s: m / (6 pi eta r) = 2 rho_s r^2 / (9 eta) (added mass ignored). */
export function stokesTimeConstant(radius: number, sphereDensity: number, viscosity: number): number {
  requirePositive(radius, 'radius');
  requirePositive(sphereDensity, 'sphereDensity');
  requirePositive(viscosity, 'viscosity');
  return (2 * sphereDensity * radius * radius) / (9 * viscosity);
}

/** Speed at time t while falling from rest, m/s: v_t (1 - exp(-t / tau)). */
export function stokesSpeedAt(terminal: number, timeConstant: number, time: number): number {
  requirePositive(timeConstant, 'timeConstant');
  if (typeof time !== 'number' || !Number.isFinite(time) || time < 0) throw new RangeError(`time must be >= 0, got ${time}`);
  return terminal * (1 - Math.exp(-time / timeConstant));
}

/** Reynolds number of the sphere, dimensionless: rho_f v (2 r) / eta. Stokes' law is only reliable when this is well below 1. */
export function reynoldsNumber(fluidDensity: number, speed: number, radius: number, viscosity: number): number {
  requirePositive(fluidDensity, 'fluidDensity');
  requirePositive(radius, 'radius');
  requirePositive(viscosity, 'viscosity');
  return (fluidDensity * Math.abs(speed) * 2 * radius) / viscosity;
}
