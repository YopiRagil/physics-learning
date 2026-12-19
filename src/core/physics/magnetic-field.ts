// Magnetic field of currents and magnetic force on conductors in SI units (T, A, m, N, N m). Straight wire, circular loop, solenoid,
// force on a straight wire and torque on a flat coil. Pure functions, no DOM access.

import { VACUUM_PERMEABILITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

const DEGREE = Math.PI / 180;

/** Field of a long straight wire at distance r, T: mu0 I / (2 pi r). */
export function straightWireField(current: number, distance: number): number {
  requirePositive(current, 'current');
  requirePositive(distance, 'distance');
  return (VACUUM_PERMEABILITY * current) / (2 * Math.PI * distance);
}

/** Field at the centre of a flat circular coil of `turns` turns and radius R, T: mu0 N I / (2 R). */
export function loopCenterField(turns: number, current: number, radius: number): number {
  requirePositive(turns, 'turns');
  requirePositive(current, 'current');
  requirePositive(radius, 'radius');
  return (VACUUM_PERMEABILITY * turns * current) / (2 * radius);
}

/** Field inside a long solenoid with n turns per metre, T: mu0 n I. */
export function solenoidField(turnsPerMetre: number, current: number): number {
  requirePositive(turnsPerMetre, 'turnsPerMetre');
  requirePositive(current, 'current');
  return VACUUM_PERMEABILITY * turnsPerMetre * current;
}

/** Force on a straight wire of length L carrying current I in a uniform field B at angle `angleDeg` between wire and field, N: B I L sin(theta). */
export function wireForce(field: number, current: number, length: number, angleDeg: number): number {
  requirePositive(field, 'field');
  requirePositive(current, 'current');
  requirePositive(length, 'length');
  if (!Number.isFinite(angleDeg)) throw new RangeError('angleDeg must be finite');
  return field * current * length * Math.sin(angleDeg * DEGREE);
}

/** Torque on a flat coil (N turns, area A, current I) in a uniform field B, with `angleDeg` between the coil's normal and B, N m: N I A B sin(theta). */
export function coilTorque(turns: number, current: number, area: number, field: number, angleDeg: number): number {
  requirePositive(turns, 'turns');
  requirePositive(current, 'current');
  requirePositive(area, 'area');
  requirePositive(field, 'field');
  if (!Number.isFinite(angleDeg)) throw new RangeError('angleDeg must be finite');
  return turns * current * area * field * Math.sin(angleDeg * DEGREE);
}

/** Force per unit length between two long parallel wires carrying currents i1 and i2 at distance d, N/m: mu0 i1 i2 / (2 pi d); attractive for currents in the same direction. */
export function parallelWireForcePerLength(current1: number, current2: number, distance: number): number {
  requirePositive(current1, 'current1');
  requirePositive(current2, 'current2');
  requirePositive(distance, 'distance');
  return (VACUUM_PERMEABILITY * current1 * current2) / (2 * Math.PI * distance);
}
