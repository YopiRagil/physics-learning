// Newton's laws in SI units: acceleration, constant-acceleration motion, friction on an incline and two blocks
// joined by a string. Point masses and rigid blocks, no air drag, massless frictionless string and pulley.
// Pure functions, no DOM access.
import { STANDARD_GRAVITY } from './constants';

const DEG = Math.PI / 180;

/** Input of inclineForces (`g` defaults to standard gravity). */
export interface InclineParams {
  mass: number;
  angleDeg: number;
  g?: number;
}

/** Weight and its components along and perpendicular to an incline, in N. */
export interface InclineForces {
  weight: number;
  parallel: number;
  normal: number;
}

/** Input of slidingOnIncline (`g` defaults to standard gravity). */
export interface SlidingParams {
  mass: number;
  appliedForce: number;
  angleDeg: number;
  muStatic: number;
  muKinetic: number;
  g?: number;
}

/** Result of slidingOnIncline; forces in N, acceleration in m/s^2. */
export interface SlidingResult extends InclineForces {
  maxStatic: number;
  kineticFriction: number;
  kineticClamped: boolean;
  state: 'diam' | 'naik' | 'turun';
  friction: number;
  net: number;
  acceleration: number;
}

/** Input of connectedBlocks (`g` defaults to standard gravity). */
export interface ConnectedParams {
  m1: number;
  m2: number;
  mu: number;
  g?: number;
}

/** Result of connectedBlocks; forces in N, acceleration in m/s^2. */
export interface ConnectedResult {
  moves: boolean;
  acceleration: number;
  tension: number;
  friction: number;
  maxFriction: number;
  pull: number;
}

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

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number, got ${value}`);
  }
}

/** Newton's second law: a = F_net / m (m/s^2). `netForce` may be negative. */
export function acceleration(netForce: number, mass: number): number {
  requireFinite(netForce, 'netForce');
  requirePositive(mass, 'mass');
  return netForce / mass;
}

/** Velocity (m/s) and displacement (m) after t seconds from initial velocity v0 with constant acceleration a. */
export function kinematics(v0: number, a: number, t: number): { v: number; s: number } {
  requireFinite(v0, 'v0');
  requireFinite(a, 'a');
  requireNonNegative(t, 't');
  return { v: v0 + a * t, s: v0 * t + 0.5 * a * t * t };
}

/**
 * Time (s) to cover `distance` (m) starting at v0 >= 0 with acceleration a (both along the same axis, so the
 * body moves forward), or Infinity if it never gets there.
 */
export function timeToTravel(distance: number, v0: number, a: number): number {
  requirePositive(distance, 'distance');
  requireNonNegative(v0, 'v0');
  requireFinite(a, 'a');
  if (a === 0) return v0 > 0 ? distance / v0 : Infinity;
  const discriminant = v0 * v0 + 2 * a * distance;
  if (discriminant < 0) return Infinity;
  const t = (-v0 + Math.sqrt(discriminant)) / a;
  return t > 0 ? t : Infinity;
}

/** Weight (N) and its components along (W∥) and perpendicular to (N) an incline of angle angleDeg, all in N. */
export function inclineForces({ mass, angleDeg, g = STANDARD_GRAVITY }: InclineParams): InclineForces {
  requirePositive(mass, 'mass');
  requireFinite(angleDeg, 'angleDeg');
  if (angleDeg < 0 || angleDeg >= 90) throw new RangeError(`angleDeg must be in [0, 90), got ${angleDeg}`);
  requirePositive(g, 'g');
  const weight = mass * g;
  return { weight, parallel: weight * Math.sin(angleDeg * DEG), normal: weight * Math.cos(angleDeg * DEG) };
}

/**
 * Block let go from rest on an incline with a pull `appliedForce` (N) up the slope and Coulomb friction.
 * Positive numbers point up the slope. If muKinetic > muStatic, muKinetic is replaced by muStatic
 * (`kineticClamped` is then true). state: 'diam' | 'naik' | 'turun'.
 */
export function slidingOnIncline({ mass, appliedForce, angleDeg, muStatic, muKinetic, g = STANDARD_GRAVITY }: SlidingParams): SlidingResult {
  requireNonNegative(appliedForce, 'appliedForce');
  requireNonNegative(muStatic, 'muStatic');
  requireNonNegative(muKinetic, 'muKinetic');
  const { weight, parallel, normal } = inclineForces({ mass, angleDeg, g });
  const kineticClamped = muKinetic > muStatic;
  const muK = kineticClamped ? muStatic : muKinetic;
  const maxStatic = muStatic * normal;
  const kineticFriction = muK * normal;
  const drive = appliedForce - parallel;
  if (Math.abs(drive) <= maxStatic) {
    return { weight, parallel, normal, maxStatic, kineticFriction, kineticClamped, state: 'diam', friction: -drive, net: 0, acceleration: 0 };
  }
  const direction = Math.sign(drive);
  const friction = -direction * kineticFriction;
  const net = drive + friction;
  return {
    weight, parallel, normal, maxStatic, kineticFriction, kineticClamped,
    state: direction > 0 ? 'naik' : 'turun',
    friction,
    net,
    acceleration: net / mass,
  };
}

/**
 * Block m1 on a table (friction coefficient mu for both static and kinetic) pulled by a hanging block m2 over a
 * massless frictionless pulley. Returns acceleration (m/s^2, positive = m2 goes down), tension T and the friction
 * force on m1 (all N) and whether it moves.
 */
export function connectedBlocks({ m1, m2, mu, g = STANDARD_GRAVITY }: ConnectedParams): ConnectedResult {
  requirePositive(m1, 'm1');
  requirePositive(m2, 'm2');
  requireNonNegative(mu, 'mu');
  requirePositive(g, 'g');
  const pull = m2 * g;
  const maxFriction = mu * m1 * g;
  if (pull <= maxFriction) {
    return { moves: false, acceleration: 0, tension: pull, friction: pull, maxFriction, pull };
  }
  const a = (pull - maxFriction) / (m1 + m2);
  return { moves: true, acceleration: a, tension: m2 * (g - a), friction: maxFriction, maxFriction, pull };
}
