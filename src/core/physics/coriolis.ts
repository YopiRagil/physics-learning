// Rotating reference frames: the turntable (ball rolled from the centre, bead on a rotating rod) and the rotating Earth (Coriolis
// parameter, inertial circle, Foucault pendulum, geostrophic wind). SI units (m, s, kg, N, rad/s). Sign convention: a positive
// angular velocity is counter-clockwise seen from above (from above the north pole for the Earth); the Coriolis deflection is to the
// right of the motion for a counter-clockwise frame and to the left for a clockwise one. The Earth model is the flat "f-plane" with a
// constant Coriolis parameter. Pure functions.

/** Radius of the turntable in the module, m. */
export const TURNTABLE_RADIUS = 2;

/** Angular velocity of the Earth, rad/s: 2 pi / sidereal day (86164,0905 s) = 7,2921159e-5; the IERS nominal value is 7,292115e-5. */
export const EARTH_ROTATION_RATE = 7.2921159e-5;

/** Sidereal day, s (23 h 56 min 4,09 s). */
export const SIDEREAL_DAY = 86164.0905;

/** Air density used for the geostrophic wind, kg/m^3 (ISA sea level, as in the aerodynamics module). */
export const AIR_DENSITY = 1.225;

export interface Point {
  x: number;
  y: number;
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
}

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${name} must be a finite number, got ${value}`);
}

/** Converts revolutions per minute to rad/s. */
export function rpmToRadPerSec(rpm: number): number {
  requireNonNegative(rpm, 'rpm');
  return (rpm * 2 * Math.PI) / 60;
}

/** Time for a ball rolled at constant speed v (in the inertial frame) from the centre to reach the edge of the turntable, s. */
export function edgeTime(speed: number, radius: number = TURNTABLE_RADIUS): number {
  requirePositive(speed, 'speed');
  requirePositive(radius, 'radius');
  return radius / speed;
}

/** Angle the turntable turns in time t, rad (the same sign as omega). */
export function turntableAngle(omega: number, time: number): number {
  requireFinite(omega, 'omega');
  requireNonNegative(time, 'time');
  return omega * time;
}

/** Position of the ball in the inertial frame (it moves along the +x axis at constant speed from the centre). */
export function inertialPosition(speed: number, time: number): Point {
  requireNonNegative(speed, 'speed');
  requireNonNegative(time, 'time');
  return { x: speed * time, y: 0 };
}

/** Position of the same ball in the frame of the turntable (angular velocity omega): the inertial position rotated by -omega t. */
export function rotatingFramePosition(speed: number, omega: number, time: number): Point {
  requireNonNegative(speed, 'speed');
  requireFinite(omega, 'omega');
  requireNonNegative(time, 'time');
  const r = speed * time;
  const phi = -omega * time;
  return { x: r * Math.cos(phi), y: r * Math.sin(phi) };
}

/** Length of the path seen on the turntable from the centre until time t: integral of v sqrt(1 + (omega s)^2) ds. */
export function rotatingPathLength(speed: number, omega: number, time: number): number {
  requireNonNegative(speed, 'speed');
  requireFinite(omega, 'omega');
  requireNonNegative(time, 'time');
  const w = Math.abs(omega);
  if (w === 0) return speed * time;
  const u = w * time;
  return (speed / w) * 0.5 * (u * Math.sqrt(1 + u * u) + Math.asinh(u));
}

/** Centrifugal force in the rotating frame on a mass m at radius r: m omega^2 r (pointing outward), N. */
export function centrifugalForce(mass: number, omega: number, radius: number): number {
  requirePositive(mass, 'mass');
  requireFinite(omega, 'omega');
  requireNonNegative(radius, 'radius');
  return mass * omega * omega * radius;
}

/** Magnitude of the Coriolis force on a mass m moving at speed u relative to the rotating frame, perpendicular to omega: 2 m |omega| u, N. */
export function coriolisForce(mass: number, omega: number, speed: number): number {
  requirePositive(mass, 'mass');
  requireFinite(omega, 'omega');
  requireNonNegative(speed, 'speed');
  return 2 * mass * Math.abs(omega) * speed;
}

/** Coriolis parameter f = 2 Omega sin(latitude), 1/s. Positive in the northern hemisphere, negative in the southern one. */
export function coriolisParameter(latitudeDeg: number): number {
  requireFinite(latitudeDeg, 'latitudeDeg');
  if (Math.abs(latitudeDeg) > 90) throw new RangeError(`latitudeDeg must be between -90 and 90, got ${latitudeDeg}`);
  return 2 * EARTH_ROTATION_RATE * Math.sin((latitudeDeg * Math.PI) / 180);
}

/** Period of the inertial circle, 2 pi / |f|, s (Infinity at the equator). */
export function inertialPeriod(latitudeDeg: number): number {
  const f = Math.abs(coriolisParameter(latitudeDeg));
  return f === 0 ? Infinity : (2 * Math.PI) / f;
}

/** Radius of the inertial circle of an object moving freely at speed v, v / |f|, m (Infinity at the equator). */
export function inertialRadius(speed: number, latitudeDeg: number): number {
  requireNonNegative(speed, 'speed');
  const f = Math.abs(coriolisParameter(latitudeDeg));
  return f === 0 ? Infinity : speed / f;
}

/**
 * Position after time t of an object launched along +x at speed v from the origin on the f-plane (no force but the Coriolis one):
 * x = (v/f) sin(f t), y = -(v/f)(1 - cos(f t)). It curves right in the northern hemisphere (y < 0) and left in the southern one.
 */
export function inertialCirclePosition(speed: number, latitudeDeg: number, time: number): Point {
  requireNonNegative(speed, 'speed');
  requireNonNegative(time, 'time');
  const f = coriolisParameter(latitudeDeg);
  if (f === 0) return { x: speed * time, y: 0 };
  return { x: (speed / f) * Math.sin(f * time), y: -(speed / f) * (1 - Math.cos(f * time)) };
}

/** Period for the swing plane of a Foucault pendulum to turn once, sidereal day / |sin(latitude)|, s (Infinity at the equator). */
export function foucaultPeriod(latitudeDeg: number): number {
  requireFinite(latitudeDeg, 'latitudeDeg');
  if (Math.abs(latitudeDeg) > 90) throw new RangeError(`latitudeDeg must be between -90 and 90, got ${latitudeDeg}`);
  const s = Math.abs(Math.sin((latitudeDeg * Math.PI) / 180));
  return s === 0 ? Infinity : SIDEREAL_DAY / s;
}

/** Geostrophic wind speed |grad p| / (rho |f|), m/s, for a pressure gradient in Pa/m (Infinity at the equator). */
export function geostrophicWind(pressureGradient: number, latitudeDeg: number, density: number = AIR_DENSITY): number {
  requireNonNegative(pressureGradient, 'pressureGradient');
  requirePositive(density, 'density');
  const f = Math.abs(coriolisParameter(latitudeDeg));
  return f === 0 ? Infinity : pressureGradient / (density * f);
}
