// Fluid statics in SI units: hydrostatic pressure, Pascal's principle and buoyancy.
// Pure functions, no DOM access.
import { STANDARD_ATMOSPHERE, STANDARD_GRAVITY } from './constants';

/** Two densities closer than this fraction count as equal: the object floats at any depth. */
export const NEUTRAL_TOLERANCE = 0.005;

/** Options of hydrostaticPressure (all optional; defaults are standard atmosphere, no extra pressure, standard gravity). */
export interface HydrostaticOptions {
  p0?: number;
  extra?: number;
  g?: number;
}

/** Resting state of a body let go in a liquid. */
export type FloatState = 'terapung' | 'melayang' | 'tenggelam';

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

/** Gauge pressure (Pa) at depth h (m) in a liquid of density rho (kg/m^3): rho * g * h. */
export function gaugePressure(rho: number, h: number, g: number = STANDARD_GRAVITY): number {
  requirePositive(rho, 'rho');
  requireNonNegative(h, 'h');
  requirePositive(g, 'g');
  return rho * g * h;
}

/** Absolute pressure (Pa) at depth h (m): p0 + rho * g * h. `extra` (Pa) is added at every depth (Pascal). */
export function hydrostaticPressure(rho: number, h: number, { p0 = STANDARD_ATMOSPHERE, extra = 0, g = STANDARD_GRAVITY }: HydrostaticOptions = {}): number {
  requirePositive(p0, 'p0');
  requireNonNegative(extra, 'extra');
  return p0 + extra + gaugePressure(rho, h, g);
}

/** Extra pressure (Pa) that a piston of area `area` (m^2) pushing with `force` (N) adds to a closed liquid. */
export function pistonPressure(force: number, area: number): number {
  requireNonNegative(force, 'force');
  requirePositive(area, 'area');
  return force / area;
}

/** Weight (N) of a body of density rho (kg/m^3) and volume (m^3): rho * V * g. */
export function weight(rho: number, volume: number, g: number = STANDARD_GRAVITY): number {
  requirePositive(rho, 'rho');
  requirePositive(volume, 'volume');
  requirePositive(g, 'g');
  return rho * volume * g;
}

/** Buoyant force (N) from the submerged volume (m^3) in a liquid of density rhoFluid: rhoFluid * V * g. */
export function buoyantForce(rhoFluid: number, submergedVolume: number, g: number = STANDARD_GRAVITY): number {
  requirePositive(rhoFluid, 'rhoFluid');
  requireNonNegative(submergedVolume, 'submergedVolume');
  requirePositive(g, 'g');
  return rhoFluid * submergedVolume * g;
}

/** Resting state of a body let go in a liquid: 'terapung' (floats), 'melayang' (neutral) or 'tenggelam' (sinks). */
export function floatState(rhoObject: number, rhoFluid: number): FloatState {
  requirePositive(rhoObject, 'rhoObject');
  requirePositive(rhoFluid, 'rhoFluid');
  if (Math.abs(rhoObject - rhoFluid) <= NEUTRAL_TOLERANCE * rhoFluid) return 'melayang';
  return rhoObject < rhoFluid ? 'terapung' : 'tenggelam';
}

/** Fraction (0..1) of the body below the surface at rest: rhoObject / rhoFluid, at most 1. */
export function submergedFraction(rhoObject: number, rhoFluid: number): number {
  requirePositive(rhoObject, 'rhoObject');
  requirePositive(rhoFluid, 'rhoFluid');
  return Math.min(1, rhoObject / rhoFluid);
}

/**
 * Acceleration (m/s^2, positive upward) of a fully submerged body at the instant it is let go, ignoring
 * liquid drag: (F_A - W) / m = g * (rhoFluid - rhoObject) / rhoObject. It does not depend on the body's size.
 */
export function releaseAcceleration(rhoObject: number, rhoFluid: number, g: number = STANDARD_GRAVITY): number {
  requirePositive(rhoObject, 'rhoObject');
  requirePositive(rhoFluid, 'rhoFluid');
  requirePositive(g, 'g');
  return (g * (rhoFluid - rhoObject)) / rhoObject;
}
