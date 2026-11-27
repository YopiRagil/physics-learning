// Electrostatics in SI units: Coulomb force, point-charge fields and their vector sum, and a charged particle that is
// accelerated by a potential difference and deflected by parallel plates. Pure functions, no DOM access.
import { COULOMB_CONSTANT, ELEMENTARY_CHARGE } from './constants';

/** Electric field vector (N/C) with its magnitude and the distance (m) to the source charge. */
export interface PointField {
  x: number;
  y: number;
  magnitude: number;
  distance: number;
}

/** A point charge: q in C at position (x, y) in m. */
export interface PointCharge {
  q: number;
  x: number;
  y: number;
}

/** Total field of several charges plus each charge's own field. */
export interface FieldSum {
  x: number;
  y: number;
  magnitude: number;
  parts: PointField[];
}

/** Input of beamDeflection. */
export interface BeamParams {
  charge: number;
  mass: number;
  accelVoltage: number;
  deflectVoltage: number;
  plateLength: number;
  plateGap: number;
  screenDistance: number;
  gunGap: number;
}

/** Result of beamDeflection (SI units, signed deflections). */
export interface BeamResult {
  speed: number;
  field: number;
  acceleration: number;
  timeInPlates: number;
  exitVerticalSpeed: number;
  exitDeflection: number;
  tanExit: number;
  screenDeflection: number;
  gunTime: number;
  driftTime: number;
  totalTime: number;
}

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number, got ${value}`);
  }
}

/**
 * Coulomb force between two point charges q1, q2 (C) a distance r (m) apart: F = k q1 q2 / r^2 (N). Positive means
 * repulsion, negative means attraction. The two charges feel forces of this size in opposite directions.
 */
export function coulombForce(q1: number, q2: number, r: number): number {
  requireFinite(q1, 'q1');
  requireFinite(q2, 'q2');
  requirePositive(r, 'r');
  return (COULOMB_CONSTANT * q1 * q2) / (r * r);
}

/** 'tolak' (like charges), 'tarik' (opposite charges) or 'nol' (at least one charge is zero). */
export function coulombKind(q1: number, q2: number): 'tolak' | 'tarik' | 'nol' {
  requireFinite(q1, 'q1');
  requireFinite(q2, 'q2');
  const product = q1 * q2;
  if (product > 0) return 'tolak';
  if (product < 0) return 'tarik';
  return 'nol';
}

/**
 * Electric field vector (N/C) at point (px, py) m caused by a point charge q (C) at (sx, sy) m: magnitude k |q| / r^2,
 * pointing away from a positive charge and toward a negative one. A zero charge gives a zero field anywhere. A point
 * charge has no defined field at its own position, so a nonzero charge at the field point throws a RangeError.
 * Returns { x, y, magnitude, distance }.
 */
export function pointChargeField(q: number, sx: number, sy: number, px: number, py: number): PointField {
  requireFinite(q, 'q');
  requireFinite(sx, 'sx');
  requireFinite(sy, 'sy');
  requireFinite(px, 'px');
  requireFinite(py, 'py');
  const dx = px - sx;
  const dy = py - sy;
  const distance = Math.hypot(dx, dy);
  if (q === 0) return { x: 0, y: 0, magnitude: 0, distance };
  if (distance < 1e-9) throw new RangeError('the field point coincides with the charge');
  const magnitude = (COULOMB_CONSTANT * Math.abs(q)) / (distance * distance);
  const sign = Math.sign(q);
  return { x: (sign * magnitude * dx) / distance, y: (sign * magnitude * dy) / distance, magnitude, distance };
}

/**
 * Superposition: total field at (px, py) of charges [{ q, x, y }] (C, m). Returns { x, y, magnitude, parts } where
 * parts holds each charge's own field in the same order.
 */
export function fieldAt(charges: PointCharge[], px: number, py: number): FieldSum {
  const parts = charges.map((c) => pointChargeField(c.q, c.x, c.y, px, py));
  const x = parts.reduce((sum, p) => sum + p.x, 0);
  const y = parts.reduce((sum, p) => sum + p.y, 0);
  return { x, y, magnitude: Math.hypot(x, y), parts };
}

/** Field (V/m) between parallel plates a distance gap (m) apart at voltage V (V), edge effects ignored: E = V / d. */
export function plateField(voltage: number, gap: number): number {
  requireFinite(voltage, 'voltage');
  requirePositive(gap, 'gap');
  return voltage / gap;
}

/** Speed (m/s) of a particle of charge magnitude |q| (C) and mass m (kg) accelerated from rest through V >= 0 (V), non-relativistic. */
export function speedFromPotential(charge: number, mass: number, voltage: number): number {
  requireFinite(charge, 'charge');
  requirePositive(mass, 'mass');
  requireFinite(voltage, 'voltage');
  if (voltage < 0) throw new RangeError(`voltage must not be negative, got ${voltage}`);
  return Math.sqrt((2 * Math.abs(charge) * voltage) / mass);
}

/** Energy (J) gained by a charge q (C) over a potential difference V (V): |q| V. */
export function energyGain(charge: number, voltage: number): number {
  requireFinite(charge, 'charge');
  requireFinite(voltage, 'voltage');
  return Math.abs(charge) * Math.abs(voltage);
}

/** Converts joules to electronvolts. */
export function joulesToElectronvolts(joules: number): number {
  requireFinite(joules, 'joules');
  return joules / ELEMENTARY_CHARGE;
}

/**
 * Charged particle (signed charge q in C, mass in kg) accelerated from rest by accelVoltage (V, > 0) and then sent
 * between two horizontal plates of length plateLength and gap plateGap (m) at deflectVoltage (V; positive = top plate
 * positive), then on to a screen screenDistance (m) past the plates. Non-relativistic, uniform field, no edge effects.
 * Positive y is up. Returns { speed, field, acceleration, timeInPlates, exitDeflection, tanExit, screenDeflection,
 * gunTime, driftTime, totalTime, exitVerticalSpeed } with deflections in m and signed.
 */
export function beamDeflection({ charge, mass, accelVoltage, deflectVoltage, plateLength, plateGap, screenDistance, gunGap }: BeamParams): BeamResult {
  requireFinite(charge, 'charge');
  if (charge === 0) throw new RangeError('charge must not be zero');
  requirePositive(mass, 'mass');
  requirePositive(accelVoltage, 'accelVoltage');
  requireFinite(deflectVoltage, 'deflectVoltage');
  requirePositive(plateLength, 'plateLength');
  requirePositive(plateGap, 'plateGap');
  requirePositive(screenDistance, 'screenDistance');
  requirePositive(gunGap, 'gunGap');
  const speed = speedFromPotential(charge, mass, accelVoltage);
  const field = plateField(deflectVoltage, plateGap); // V/m; its sign follows deflectVoltage (positive = top plate positive)
  // With the top plate positive the field points down (-y), so the force on a charge q is F_y = -q V_d / d: a negative
  // charge is pushed up, a positive charge down.
  const acceleration = (-charge * deflectVoltage) / (mass * plateGap);
  const timeInPlates = plateLength / speed;
  const exitVerticalSpeed = acceleration * timeInPlates;
  const exitDeflection = 0.5 * acceleration * timeInPlates * timeInPlates;
  const tanExit = exitVerticalSpeed / speed;
  const driftTime = screenDistance / speed;
  const gunTime = (2 * gunGap) / speed; // uniform acceleration from rest over the gap: average speed v / 2
  return {
    speed,
    field,
    acceleration,
    timeInPlates,
    exitVerticalSpeed,
    exitDeflection,
    tanExit,
    screenDeflection: exitDeflection + screenDistance * tanExit,
    gunTime,
    driftTime,
    totalTime: gunTime + timeInPlates + driftTime,
  };
}
