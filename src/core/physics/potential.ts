// Electric potential, potential energy and Gauss's law in SI units (V, J, N/C, C, m). Point charges, two-charge superposition on
// a line, and spherical charge distributions. Pure functions, no DOM access.

import { COULOMB_CONSTANT, VACUUM_PERMITTIVITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${name} must be a finite number, got ${value}`);
}

/** Potential of a point charge, V (zero at infinity): k q / r. `charge` may be negative. */
export function pointPotential(charge: number, distance: number): number {
  requireFinite(charge, 'charge');
  requirePositive(distance, 'distance');
  return (COULOMB_CONSTANT * charge) / distance;
}

/** Radial field of a point charge, N/C (positive points away from the charge): k q / r^2. */
export function pointField(charge: number, distance: number): number {
  requireFinite(charge, 'charge');
  requirePositive(distance, 'distance');
  return (COULOMB_CONSTANT * charge) / (distance * distance);
}

/** Electric potential energy of two point charges, J (zero at infinite separation): k q1 q2 / r. */
export function pairEnergy(charge1: number, charge2: number, distance: number): number {
  requireFinite(charge1, 'charge1');
  requireFinite(charge2, 'charge2');
  requirePositive(distance, 'distance');
  return (COULOMB_CONSTANT * charge1 * charge2) / distance;
}

/** Potential at position x (m) on the line through two charges q1 at 0 and q2 at `separation`, V. x must not coincide with a charge. */
export function twoChargePotential(charge1: number, charge2: number, separation: number, x: number): number {
  requirePositive(separation, 'separation');
  requireFinite(x, 'x');
  const d1 = Math.abs(x);
  const d2 = Math.abs(x - separation);
  if (d1 === 0 || d2 === 0) throw new RangeError('x coincides with a charge');
  return pointPotential(charge1, d1) + pointPotential(charge2, d2);
}

/**
 * Position strictly between the charges (0 < x < separation) where the potential is zero, m, or null when it does not exist
 * (charges of the same sign). x = separation q1 / (q1 - q2) ... derived from q1 / x + q2 / (s - x) = 0.
 */
export function zeroPotentialBetween(charge1: number, charge2: number, separation: number): number | null {
  requirePositive(separation, 'separation');
  requireFinite(charge1, 'charge1');
  requireFinite(charge2, 'charge2');
  if (charge1 === 0 || charge2 === 0 || charge1 * charge2 > 0) return null;
  // q1 (s - x) + q2 x = 0  =>  x = q1 s / (q1 - q2)
  const x = (charge1 * separation) / (charge1 - charge2);
  return x > 0 && x < separation ? x : null;
}

/** Electric flux through any closed surface enclosing charge `enclosed`, N m^2/C: Q / epsilon0 (Gauss's law). */
export function gaussFlux(enclosed: number): number {
  requireFinite(enclosed, 'enclosed');
  return enclosed / VACUUM_PERMITTIVITY;
}

export type SphereKind = 'conductor' | 'insulator';

/**
 * Charge inside a concentric Gaussian sphere of radius r, C, for a sphere of radius R and total charge Q. A conductor keeps all
 * its charge on the surface (r >= R encloses all of it); the insulating ball holds a uniform charge density, so a Gaussian
 * sphere of radius r < R encloses the volume fraction (r / R)^3.
 */
export function enclosedCharge(kind: SphereKind, charge: number, radius: number, r: number): number {
  requireFinite(charge, 'charge');
  requirePositive(radius, 'radius');
  if (!(r >= 0) || !Number.isFinite(r)) throw new RangeError('r must be non-negative');
  if (r >= radius) return charge;
  return kind === 'conductor' ? 0 : charge * (r / radius) ** 3;
}

/** Radial field, N/C, at radius r of a sphere (radius R, total charge Q): a conducting shell/sphere (charge on the surface) or a uniformly charged insulating ball. */
export function sphereField(kind: SphereKind, charge: number, radius: number, r: number): number {
  requireFinite(charge, 'charge');
  requirePositive(radius, 'radius');
  if (!(r >= 0) || !Number.isFinite(r)) throw new RangeError('r must be non-negative');
  if (r >= radius) return (COULOMB_CONSTANT * charge) / (r * r);
  return kind === 'conductor' ? 0 : (COULOMB_CONSTANT * charge * r) / (radius * radius * radius);
}

/** Potential, V, at radius r of the same sphere (zero at infinity). */
export function spherePotential(kind: SphereKind, charge: number, radius: number, r: number): number {
  requireFinite(charge, 'charge');
  requirePositive(radius, 'radius');
  if (!(r >= 0) || !Number.isFinite(r)) throw new RangeError('r must be non-negative');
  if (r >= radius) return (COULOMB_CONSTANT * charge) / r;
  if (kind === 'conductor') return (COULOMB_CONSTANT * charge) / radius;
  return (COULOMB_CONSTANT * charge * (3 * radius * radius - r * r)) / (2 * radius * radius * radius);
}
