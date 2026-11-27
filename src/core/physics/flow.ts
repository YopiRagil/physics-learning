// Ideal fluid flow in SI units: continuity, Bernoulli (horizontal pipe) and Torricelli.
// Incompressible, non-viscous, steady flow along a streamline. Pure functions, no DOM access.
import { STANDARD_GRAVITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
  }
}

/** Area (m^2) of a circular cross-section of diameter d (m): pi * d^2 / 4. */
export function circleArea(diameter: number): number {
  requirePositive(diameter, 'diameter');
  return (Math.PI * diameter * diameter) / 4;
}

/** Volume flow rate (m^3/s) through area A (m^2) at speed v (m/s): Q = A * v. */
export function flowRate(area: number, velocity: number): number {
  requirePositive(area, 'area');
  requireNonNegative(velocity, 'velocity');
  return area * velocity;
}

/** Speed (m/s) in a section of area A (m^2) carrying flow rate Q (m^3/s): v = Q / A. */
export function velocityFromFlow(flow: number, area: number): number {
  requireNonNegative(flow, 'flow');
  requirePositive(area, 'area');
  return flow / area;
}

/** Kinetic energy per unit volume (Pa): rho * v^2 / 2. */
export function dynamicPressure(rho: number, velocity: number): number {
  requirePositive(rho, 'rho');
  requireNonNegative(velocity, 'velocity');
  return 0.5 * rho * velocity * velocity;
}

/** Pressure (Pa) in section 2 of a horizontal pipe from Bernoulli: P2 = P1 + rho (v1^2 - v2^2) / 2. */
export function bernoulliPressure(p1: number, rho: number, v1: number, v2: number): number {
  requirePositive(p1, 'p1');
  return p1 + dynamicPressure(rho, v1) - dynamicPressure(rho, v2);
}

/** Torricelli speed (m/s) of a jet from a hole at depth h (m) below the surface: sqrt(2 g h). */
export function torricelliSpeed(depth: number, g: number = STANDARD_GRAVITY): number {
  requirePositive(depth, 'depth');
  requirePositive(g, 'g');
  return Math.sqrt(2 * g * depth);
}

/** Horizontal range (m) of the jet on the floor: R = 2 sqrt(h (H - h)); h is the hole depth, H the liquid height. */
export function jetRange(depth: number, liquidHeight: number): number {
  requirePositive(depth, 'depth');
  requirePositive(liquidHeight, 'liquidHeight');
  if (depth >= liquidHeight) throw new RangeError(`depth must be smaller than liquidHeight, got ${depth} and ${liquidHeight}`);
  return 2 * Math.sqrt(depth * (liquidHeight - depth));
}

/** Time (s) for the jet to fall from the hole (height y0 above the floor) to the floor: sqrt(2 y0 / g). */
export function jetFallTime(heightAboveFloor: number, g: number = STANDARD_GRAVITY): number {
  requirePositive(heightAboveFloor, 'heightAboveFloor');
  requirePositive(g, 'g');
  return Math.sqrt((2 * heightAboveFloor) / g);
}
