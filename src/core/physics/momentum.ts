// Momentum and collisions in SI units: collisions along a line with a coefficient of restitution, collisions of two smooth discs
// in a plane (the stationary target moves along the line of centers), and a ball bouncing off a smooth floor at an angle with
// impulse and average force. Pure functions, no DOM access.
import { STANDARD_GRAVITY } from './constants';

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

/** The coefficient of restitution is 0 (bodies stick together) up to 1 (perfectly elastic). */
function requireRestitution(e: number): void {
  if (typeof e !== 'number' || !Number.isFinite(e) || e < 0 || e > 1) {
    throw new RangeError(`restitution must be between 0 and 1, got ${e}`);
  }
}

/** An angle in degrees from 0 (inclusive) up to 90 (exclusive). */
function requireAcuteAngle(deg: number, name: string): void {
  if (typeof deg !== 'number' || !Number.isFinite(deg) || deg < 0 || deg >= 90) {
    throw new RangeError(`${name} must be at least 0 and below 90 degrees, got ${deg}`);
  }
}

const RAD_TO_DEG = 180 / Math.PI;
const DEG_TO_RAD = Math.PI / 180;
/** Speeds below this (m/s) count as "at rest" when a direction is asked for. */
const REST_SPEED = 1e-9;

export interface Collision1DParams {
  m1: number;
  v1: number;
  m2: number;
  v2: number;
  /** Coefficient of restitution: 0 sticks together, 1 is perfectly elastic. */
  e: number;
}

export interface Collision1DResult {
  v1After: number;
  v2After: number;
  momentumBefore: number;
  momentumAfter: number;
  kineticBefore: number;
  kineticAfter: number;
  /** Kinetic energy turned into heat, sound and deformation (J, never negative). */
  kineticLost: number;
  /** Speed at which the bodies approach (v1 - v2) and move apart (v2' - v1'); their ratio is e. */
  closingSpeed: number;
  separatingSpeed: number;
}

/**
 * Collision along a line. Momentum is conserved and the separating speed is e times the closing speed:
 * v1' = ((m1 - e m2) v1 + (1 + e) m2 v2) / (m1 + m2), v2' = ((m2 - e m1) v2 + (1 + e) m1 v1) / (m1 + m2).
 * The bodies must approach each other (v1 > v2), otherwise no collision happens and a RangeError is thrown.
 */
export function collide1D({ m1, v1, m2, v2, e }: Collision1DParams): Collision1DResult {
  requirePositive(m1, 'm1');
  requirePositive(m2, 'm2');
  requireFinite(v1, 'v1');
  requireFinite(v2, 'v2');
  requireRestitution(e);
  if (!(v1 > v2)) throw new RangeError(`the bodies must approach each other (v1 > v2), got v1 = ${v1}, v2 = ${v2}`);
  const total = m1 + m2;
  const v1After = ((m1 - e * m2) * v1 + (1 + e) * m2 * v2) / total;
  const v2After = ((m2 - e * m1) * v2 + (1 + e) * m1 * v1) / total;
  const kineticBefore = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  const kineticAfter = 0.5 * m1 * v1After * v1After + 0.5 * m2 * v2After * v2After;
  return {
    v1After,
    v2After,
    momentumBefore: m1 * v1 + m2 * v2,
    momentumAfter: m1 * v1After + m2 * v2After,
    kineticBefore,
    kineticAfter,
    kineticLost: Math.max(0, kineticBefore - kineticAfter),
    closingSpeed: v1 - v2,
    separatingSpeed: v2After - v1After,
  };
}

export interface Vector2 {
  x: number;
  y: number;
}

/** A velocity with its speed (m/s) and direction angle (degrees from +x, positive counterclockwise; null when at rest). */
export interface PolarVelocity extends Vector2 {
  speed: number;
  angleDeg: number | null;
}

function polar(x: number, y: number): PolarVelocity {
  const speed = Math.hypot(x, y);
  // `+ 0` turns -0 into 0 so a direction of "-0 degrees" is never shown.
  return { x: x + 0, y: y + 0, speed, angleDeg: speed < REST_SPEED ? null : Math.atan2(y, x) * RAD_TO_DEG + 0 };
}

export interface Collision2DParams {
  m1: number;
  m2: number;
  /** Speed of body 1 along +x before the collision (m/s); body 2 is at rest. */
  speed: number;
  /** Angle between +x and the line of centers (body 1 to body 2) at contact, in degrees, 0 up to 90 (exclusive). */
  contactAngleDeg: number;
  e: number;
}

export interface Collision2DResult {
  v1After: PolarVelocity;
  v2After: PolarVelocity;
  /** Unit vector along the line of centers, the only direction of the force. */
  normal: Vector2;
  /** Size of the impulse (kg m/s) along the line of centers. */
  impulse: number;
  /** sin(contact angle): how far off-center body 1 hits, as a fraction of the sum of the radii. */
  offsetFraction: number;
  /** Angle between the two final velocities in degrees (0 to 180), null when one body is at rest. */
  angleBetweenDeg: number | null;
  momentumBefore: Vector2;
  momentumAfter: Vector2;
  kineticBefore: number;
  kineticAfter: number;
  kineticLost: number;
}

/**
 * Collision of two smooth discs in a plane, body 2 at rest. The force acts only along the line of centers n = (cos phi, sin phi),
 * so the velocity component perpendicular to n does not change. Impulse J = mu (1 + e) v cos(phi) with mu = m1 m2 / (m1 + m2);
 * v2' = (J / m2) n and v1' = v x_hat - (J / m1) n. Momentum is conserved; kinetic energy only when e = 1.
 */
export function collide2D({ m1, m2, speed, contactAngleDeg, e }: Collision2DParams): Collision2DResult {
  requirePositive(m1, 'm1');
  requirePositive(m2, 'm2');
  requirePositive(speed, 'speed');
  requireAcuteAngle(contactAngleDeg, 'contactAngleDeg');
  requireRestitution(e);
  const phi = contactAngleDeg * DEG_TO_RAD;
  const normal: Vector2 = { x: Math.cos(phi), y: Math.sin(phi) };
  const reduced = (m1 * m2) / (m1 + m2);
  const impulse = reduced * (1 + e) * speed * normal.x;
  const v1After = polar(speed - (impulse / m1) * normal.x, -(impulse / m1) * normal.y);
  const v2After = polar((impulse / m2) * normal.x, (impulse / m2) * normal.y);
  let angleBetweenDeg: number | null = null;
  if (v1After.speed >= REST_SPEED && v2After.speed >= REST_SPEED) {
    const cosine = (v1After.x * v2After.x + v1After.y * v2After.y) / (v1After.speed * v2After.speed);
    angleBetweenDeg = Math.acos(Math.min(1, Math.max(-1, cosine))) * RAD_TO_DEG;
  }
  const kineticBefore = 0.5 * m1 * speed * speed;
  const kineticAfter = 0.5 * m1 * v1After.speed ** 2 + 0.5 * m2 * v2After.speed ** 2;
  return {
    v1After,
    v2After,
    normal,
    impulse,
    offsetFraction: Math.sin(phi),
    angleBetweenDeg,
    momentumBefore: { x: m1 * speed, y: 0 },
    momentumAfter: { x: m1 * v1After.x + m2 * v2After.x, y: m1 * v1After.y + m2 * v2After.y },
    kineticBefore,
    kineticAfter,
    kineticLost: Math.max(0, kineticBefore - kineticAfter),
  };
}

export interface WallBounceParams {
  mass: number;
  speed: number;
  /** Angle of incidence in degrees, measured from the line perpendicular to the wall, 0 up to 90 (exclusive). */
  incidenceDeg: number;
  e: number;
  /** Contact time in seconds. */
  duration: number;
}

export interface WallBounceResult {
  /** Velocity components before the bounce: perpendicular to the wall (toward it) and parallel to it (m/s). */
  normalSpeedBefore: number;
  tangentSpeed: number;
  normalSpeedAfter: number;
  speedAfter: number;
  /** Angle of reflection in degrees from the perpendicular (90 for e = 0, where the ball slides along the wall); null if the ball stops. */
  reflectionDeg: number | null;
  /** Impulse on the ball (kg m/s), along the perpendicular. */
  impulse: number;
  averageForce: number;
  /** Peak force of a half-sine pulse with the same impulse: (pi / 2) times the average force. */
  peakForce: number;
  /** The average acceleration during contact (average force / mass) as a multiple of standard gravity. */
  accelerationInG: number;
  kineticBefore: number;
  kineticAfter: number;
  kineticLost: number;
}

/**
 * Ball hitting a smooth, rigid wall. The component along the wall is unchanged; the component perpendicular to it is reversed and
 * multiplied by e. The angle of reflection is therefore atan(tan(theta) / e), which equals the angle of incidence only for e = 1.
 * Impulse = m v cos(theta) (1 + e); average force = impulse / duration.
 */
export function wallBounce({ mass, speed, incidenceDeg, e, duration }: WallBounceParams): WallBounceResult {
  requirePositive(mass, 'mass');
  requirePositive(speed, 'speed');
  requireAcuteAngle(incidenceDeg, 'incidenceDeg');
  requireRestitution(e);
  requirePositive(duration, 'duration');
  const theta = incidenceDeg * DEG_TO_RAD;
  const normalSpeedBefore = speed * Math.cos(theta);
  const tangentSpeed = speed * Math.sin(theta);
  const normalSpeedAfter = e * normalSpeedBefore;
  const speedAfter = Math.hypot(tangentSpeed, normalSpeedAfter);
  const impulse = mass * normalSpeedBefore * (1 + e);
  const averageForce = impulse / duration;
  const kineticBefore = 0.5 * mass * speed * speed;
  const kineticAfter = 0.5 * mass * speedAfter * speedAfter;
  return {
    normalSpeedBefore,
    tangentSpeed,
    normalSpeedAfter,
    speedAfter,
    reflectionDeg: speedAfter < REST_SPEED ? null : Math.atan2(tangentSpeed, normalSpeedAfter) * RAD_TO_DEG,
    impulse,
    averageForce,
    peakForce: (Math.PI / 2) * averageForce,
    accelerationInG: averageForce / mass / STANDARD_GRAVITY,
    kineticBefore,
    kineticAfter,
    kineticLost: Math.max(0, kineticBefore - kineticAfter),
  };
}
