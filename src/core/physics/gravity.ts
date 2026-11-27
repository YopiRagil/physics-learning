// Pure gravity physics in SI units. No DOM access, no side effects.
import { G } from './constants';

/** State of a 2D orbit: position in m and velocity in m/s, central mass at the origin. */
export interface OrbitState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Classification of an orbit. */
export type OrbitKind = 'lingkaran' | 'lepas' | 'elips';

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

/** Newton's law of gravitation: force (N) between two masses (kg) at distance r (m). */
export function gravitationalForce(m1: number, m2: number, r: number): number {
  requirePositive(m1, 'm1');
  requirePositive(m2, 'm2');
  requirePositive(r, 'r');
  return (G * m1 * m2) / (r * r);
}

/** Gravitational acceleration (m/s^2) at the surface of a body. */
export function surfaceGravity(mass: number, radius: number): number {
  requirePositive(mass, 'mass');
  requirePositive(radius, 'radius');
  return (G * mass) / (radius * radius);
}

/** Time (s) to fall `height` (m) from rest under constant acceleration g (m/s^2). */
export function freeFallTime(height: number, g: number): number {
  requirePositive(height, 'height');
  requirePositive(g, 'g');
  return Math.sqrt((2 * height) / g);
}

/** Distance (m) fallen after t seconds, clamped to the starting height. */
export function fallenDistance(height: number, g: number, t: number): number {
  requirePositive(height, 'height');
  requirePositive(g, 'g');
  requireNonNegative(t, 't');
  return Math.min(height, 0.5 * g * t * t);
}

/** Gravitational potential energy (J), negative, zero at infinity. */
export function potentialEnergy(M: number, m: number, r: number): number {
  requirePositive(M, 'M');
  requirePositive(m, 'm');
  requirePositive(r, 'r');
  return (-G * M * m) / r;
}

/** Escape speed (m/s) at distance r (m) from the center of mass M (kg). */
export function escapeVelocity(M: number, r: number): number {
  requirePositive(M, 'M');
  requirePositive(r, 'r');
  return Math.sqrt((2 * G * M) / r);
}

/** Speed (m/s) of a circular orbit at distance r (m) around mass M (kg). */
export function circularVelocity(M: number, r: number): number {
  requirePositive(M, 'M');
  requirePositive(r, 'r');
  return Math.sqrt((G * M) / r);
}

/** Orbital period (s) for semi-major axis a (m) around mass M (kg). */
export function orbitalPeriod(a: number, M: number): number {
  requirePositive(a, 'a');
  requirePositive(M, 'M');
  return 2 * Math.PI * Math.sqrt((a * a * a) / (G * M));
}

const CIRCULAR_TOLERANCE = 1e-3;
const ESCAPE_TOLERANCE = 1e-9;

/**
 * Classify an orbit from its starting speed v (m/s) at distance r (m).
 * 'lingkaran' within 0.1% of circular speed, 'lepas' at or above escape speed,
 * otherwise 'elips'.
 */
export function orbitType(M: number, r: number, v: number): OrbitKind {
  requirePositive(M, 'M');
  requirePositive(r, 'r');
  requireNonNegative(v, 'v');
  const vCircular = circularVelocity(M, r);
  const vEscape = escapeVelocity(M, r);
  if (v >= vEscape * (1 - ESCAPE_TOLERANCE)) return 'lepas';
  if (Math.abs(v - vCircular) / vCircular <= CIRCULAR_TOLERANCE) return 'lingkaran';
  return 'elips';
}

/**
 * Advance a 2D orbit by dt seconds using velocity Verlet.
 * state: { x, y, vx, vy } in m and m/s, with the central mass M (kg) at the origin.
 */
export function stepOrbit(state: OrbitState, M: number, dt: number): OrbitState {
  requireFinite(state.x, 'x');
  requireFinite(state.y, 'y');
  requireFinite(state.vx, 'vx');
  requireFinite(state.vy, 'vy');
  requirePositive(M, 'M');
  requirePositive(dt, 'dt');

  const gm = G * M;
  const accel = (x: number, y: number): { ax: number; ay: number } => {
    const r2 = x * x + y * y;
    if (r2 === 0) throw new RangeError('position must not coincide with the central mass');
    const k = -gm / (r2 * Math.sqrt(r2));
    return { ax: k * x, ay: k * y };
  };

  const a0 = accel(state.x, state.y);
  const x = state.x + state.vx * dt + 0.5 * a0.ax * dt * dt;
  const y = state.y + state.vy * dt + 0.5 * a0.ay * dt * dt;
  const a1 = accel(x, y);
  return {
    x,
    y,
    vx: state.vx + 0.5 * (a0.ax + a1.ax) * dt,
    vy: state.vy + 0.5 * (a0.ay + a1.ay) * dt,
  };
}
