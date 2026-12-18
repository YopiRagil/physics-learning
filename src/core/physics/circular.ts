// Circular motion in SI units (m, s, rad, m/s, N): uniform circular motion, a car on a flat curve with friction, and a
// car on a banked curve. Pure functions, no DOM access.
import { STANDARD_GRAVITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a finite number of at least 0, got ${value}`);
}

export interface UniformCircle {
  /** Angular velocity, rad/s. */
  omega: number;
  /** Frequency, Hz. */
  frequency: number;
  /** Speed, m/s: v = omega r. */
  speed: number;
  /** Centripetal acceleration, m/s^2: a = v^2 / r = omega^2 r. */
  acceleration: number;
}

/** Uniform circular motion from the radius (m) and the period (s). */
export function uniformCircle(radius: number, period: number): UniformCircle {
  requirePositive(radius, 'radius');
  requirePositive(period, 'period');
  const omega = (2 * Math.PI) / period;
  return { omega, frequency: 1 / period, speed: omega * radius, acceleration: omega * omega * radius };
}

/** Angle travelled after t seconds, rad (counter-clockwise from the start, not wrapped). */
export function angleAt(period: number, t: number): number {
  requirePositive(period, 'period');
  requireNonNegative(t, 't');
  return ((2 * Math.PI) / period) * t;
}

export interface FlatCurve {
  /** Centripetal force the car needs at this speed, in newtons: m v^2 / r. */
  needed: number;
  /** Largest static friction force available, in newtons: mu m g. */
  available: number;
  /** Largest speed that still takes the curve, m/s: sqrt(mu g r) (independent of the mass). */
  maxSpeed: number;
  /** true when the friction is enough to keep the car on the circle. */
  safe: boolean;
}

/** A car of mass m (kg) on a flat curve of radius r (m) with static friction coefficient mu, at speed v (m/s). */
export function flatCurve(mass: number, radius: number, mu: number, speed: number): FlatCurve {
  requirePositive(mass, 'mass');
  requirePositive(radius, 'radius');
  requirePositive(mu, 'mu');
  requireNonNegative(speed, 'speed');
  const needed = (mass * speed * speed) / radius;
  const available = mu * mass * STANDARD_GRAVITY;
  const maxSpeed = Math.sqrt(mu * STANDARD_GRAVITY * radius);
  return { needed, available, maxSpeed, safe: speed <= maxSpeed * (1 + 1e-12) };
}

export type BankedStatus = 'aman' | 'tergelincir-ke-bawah' | 'tergelincir-ke-atas';

export interface BankedForces {
  /** Normal force divided by the weight m g. */
  normal: number;
  /** Friction along the slope divided by m g; positive = up the slope, negative = down the slope. */
  friction: number;
  /** Required centripetal acceleration divided by g: v^2 / (r g). */
  centripetal: number;
  /** Friction needed divided by the friction available (mu N); at most 1 when the car holds. */
  frictionUse: number;
  status: BankedStatus;
}

export interface BankedCurve {
  /** Speed at which no friction is needed, m/s: sqrt(r g tan(theta)). */
  idealSpeed: number;
  /** Smallest speed that holds, m/s (0 when the friction alone holds a stopped car). */
  minSpeed: number;
  /** Largest speed that holds, m/s (Infinity when mu tan(theta) >= 1). */
  maxSpeed: number;
  /** Forces on the car at speed v. */
  at(speed: number): BankedForces;
}

/**
 * A car on a banked curve (radius r in m, bank angle in degrees, static friction coefficient mu, mu = 0 for a frictionless road).
 * Vertical: N cos(t) + f sin(t) = m g. Horizontal toward the centre: N sin(t) - f cos(t) = m v^2 / r  (f up the slope).
 * So f = m (g sin(t) - a cos(t)) and N = m (g cos(t) + a sin(t)) with a = v^2 / r. It holds while |f| <= mu N.
 *   v_max^2 = r g (tan t + mu) / (1 - mu tan t)   v_min^2 = r g (tan t - mu) / (1 + mu tan t)
 */
export function bankedCurve(radius: number, angleDeg: number, mu: number): BankedCurve {
  requirePositive(radius, 'radius');
  requireNonNegative(mu, 'mu');
  if (typeof angleDeg !== 'number' || !Number.isFinite(angleDeg) || angleDeg <= 0 || angleDeg >= 90) throw new RangeError(`angle must be between 0 and 90 degrees (exclusive), got ${angleDeg}`);
  const g = STANDARD_GRAVITY;
  const t = (angleDeg * Math.PI) / 180;
  const tan = Math.tan(t);
  const sin = Math.sin(t);
  const cos = Math.cos(t);
  const idealSpeed = Math.sqrt(radius * g * tan);
  const minSpeed = tan <= mu ? 0 : Math.sqrt((radius * g * (tan - mu)) / (1 + mu * tan));
  const maxSpeed = mu * tan >= 1 ? Infinity : Math.sqrt((radius * g * (tan + mu)) / (1 - mu * tan));
  return {
    idealSpeed,
    minSpeed,
    maxSpeed,
    at(speed) {
      requireNonNegative(speed, 'speed');
      const a = (speed * speed) / radius; // m/s^2, per kilogram of the car
      const normal = (g * cos + a * sin) / g;
      const friction = (g * sin - a * cos) / g;
      const limit = mu * normal;
      const frictionUse = limit === 0 ? (Math.abs(friction) < 1e-12 ? 0 : Infinity) : Math.abs(friction) / limit;
      let status: BankedStatus = 'aman';
      if (frictionUse > 1 + 1e-9) status = friction < 0 ? 'tergelincir-ke-atas' : 'tergelincir-ke-bawah';
      return { normal, friction, centripetal: a / g, frictionUse, status };
    },
  };
}
