// Rotation of rigid bodies in SI units (m, kg, s, N, N·m, kg·m^2): torque and balance, moment of inertia of simple shapes,
// rotation under a constant torque, and rolling down an incline. Pure functions, no DOM access.
import { STANDARD_GRAVITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a finite number of at least 0, got ${value}`);
}

/** Torque of a force F (N) applied at distance r (m) from the axis, at angle theta (degrees) to the line from the axis: F r sin(theta). */
export function torque(force: number, distance: number, angleDeg: number): number {
  requireNonNegative(force, 'force');
  requirePositive(distance, 'distance');
  if (typeof angleDeg !== 'number' || !Number.isFinite(angleDeg)) throw new RangeError(`angle must be a finite number, got ${angleDeg}`);
  return force * distance * Math.sin((angleDeg * Math.PI) / 180);
}

export type Balance = 'seimbang' | 'kiri-turun' | 'kanan-turun';

export interface Seesaw {
  /** Torque of the left weight about the pivot, N·m (tends to turn the left end down). */
  left: number;
  /** Torque of the right weight, N·m. */
  right: number;
  /** right - left: positive turns the right end down. */
  net: number;
  state: Balance;
  /** Distance of the right mass that would balance the left one, m. */
  balancingDistance: number;
}

/** Weightless plank on a central pivot, masses m1 (left) and m2 (right) at distances d1 and d2 (m) from the pivot. */
export function seesaw(m1: number, d1: number, m2: number, d2: number): Seesaw {
  requirePositive(m1, 'm1');
  requirePositive(d1, 'd1');
  requirePositive(m2, 'm2');
  requirePositive(d2, 'd2');
  const left = m1 * STANDARD_GRAVITY * d1;
  const right = m2 * STANDARD_GRAVITY * d2;
  const net = right - left;
  const state: Balance = Math.abs(net) <= 1e-9 * Math.max(left, right) ? 'seimbang' : net > 0 ? 'kanan-turun' : 'kiri-turun';
  return { left, right, net, state, balancingDistance: (m1 * d1) / m2 };
}

export type Shape = 'cincin' | 'silinder' | 'bola' | 'batang';

/** I / (M R^2) for rotation about the symmetry axis: ring 1, solid cylinder 1/2, solid sphere 2/5, thin rod of length 2R about its centre 1/3. */
export const INERTIA_FACTOR: Record<Shape, number> = { cincin: 1, silinder: 1 / 2, bola: 2 / 5, batang: 1 / 3 };

/** Moment of inertia, kg·m^2. For the rod, R is half of its length. */
export function momentOfInertia(shape: Shape, mass: number, radius: number): number {
  requirePositive(mass, 'mass');
  requirePositive(radius, 'radius');
  const factor = INERTIA_FACTOR[shape];
  if (factor === undefined) throw new RangeError(`unknown shape ${String(shape)}`);
  return factor * mass * radius * radius;
}

export interface Spin {
  inertia: number;
  /** Angular acceleration, rad/s^2: alpha = torque / I. */
  alpha: number;
  /** Angular velocity, rad/s. */
  omega: number;
  /** Angle turned, rad. */
  angle: number;
  /** Rotational kinetic energy, J (equals torque x angle). */
  energy: number;
  /** Angular momentum, kg·m^2/s. */
  momentum: number;
  /** Force along the rim that produces the torque, N: torque / R. */
  rimForce: number;
}

/** A body at rest turned by a constant torque (N·m) for t seconds. */
export function spin(shape: Shape, mass: number, radius: number, torqueValue: number, t: number): Spin {
  requirePositive(torqueValue, 'torque');
  requireNonNegative(t, 't');
  const inertia = momentOfInertia(shape, mass, radius);
  const alpha = torqueValue / inertia;
  const omega = alpha * t;
  return { inertia, alpha, omega, angle: 0.5 * alpha * t * t, energy: 0.5 * inertia * omega * omega, momentum: inertia * omega, rimForce: torqueValue / radius };
}

export type Roller = Shape | 'meluncur';

export interface Rolling {
  /** Acceleration along the incline, m/s^2: g sin(theta) / (1 + k) with k = I / (M R^2) (k = 0 for a frictionless slider). */
  acceleration: number;
  /** Time to cover `length`, s. */
  time: number;
  /** Speed at the bottom, m/s. */
  speed: number;
  /** Smallest static friction coefficient that keeps it rolling without slipping: tan(theta) k / (1 + k). */
  minFriction: number;
  /** Position along the incline after t seconds (stops at `length`), m. */
  position(t: number): number;
}

/** A body released from rest at the top of an incline of the given angle (degrees) and length (m), rolling without slipping (or sliding without friction). */
export function rolling(roller: Roller, angleDeg: number, length: number): Rolling {
  requirePositive(length, 'length');
  if (typeof angleDeg !== 'number' || !Number.isFinite(angleDeg) || angleDeg <= 0 || angleDeg >= 90) throw new RangeError(`angle must be between 0 and 90 degrees (exclusive), got ${angleDeg}`);
  const k = roller === 'meluncur' ? 0 : INERTIA_FACTOR[roller];
  if (k === undefined) throw new RangeError(`unknown roller ${String(roller)}`);
  const theta = (angleDeg * Math.PI) / 180;
  const acceleration = (STANDARD_GRAVITY * Math.sin(theta)) / (1 + k);
  const time = Math.sqrt((2 * length) / acceleration);
  return {
    acceleration,
    time,
    speed: acceleration * time,
    minFriction: (Math.tan(theta) * k) / (1 + k),
    position(t) {
      requireNonNegative(t, 't');
      return Math.min(length, 0.5 * acceleration * t * t);
    },
  };
}
