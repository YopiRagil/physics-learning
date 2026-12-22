// Relative motion in the Galilean (non-relativistic) picture, SI units (m, s, m/s, degrees at the interface). Velocities in one
// dimension are signed numbers; in two dimensions they are {x, y} pairs. Pure functions, no DOM access.

export interface Vec2 {
  x: number;
  y: number;
}

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${name} must be a finite number, got ${value}`);
}

function requirePositive(value: number, name: string): void {
  requireFinite(value, name);
  if (value <= 0) throw new RangeError(`${name} must be positive, got ${value}`);
}

/** Velocity of A as seen by B along one line, m/s (signed): vA - vB, both measured in the same ground frame. */
export function relativeVelocity1D(velocityA: number, velocityB: number): number {
  requireFinite(velocityA, 'velocityA');
  requireFinite(velocityB, 'velocityB');
  return velocityA - velocityB;
}

/**
 * Time until A, starting `gap` metres behind B (A at x = 0, B at x = gap, both on the same line), reaches B, s.
 * Returns null when the gap is not closing (relative velocity of A with respect to B is zero or negative).
 */
export function timeToMeet(velocityA: number, velocityB: number, gap: number): number | null {
  requirePositive(gap, 'gap');
  const closing = relativeVelocity1D(velocityA, velocityB);
  return closing > 0 ? gap / closing : null;
}

export interface RiverCrossing {
  /** Velocity of the boat relative to the ground: x across the river (towards the far bank), y along the river (downstream positive), m/s. */
  groundVelocity: Vec2;
  /** Speed over the ground, m/s. */
  groundSpeed: number;
  /** Time to reach the far bank, s. */
  time: number;
  /** Distance carried downstream (negative means upstream of the starting point), m. */
  drift: number;
}

/**
 * A boat that moves at `boatSpeed` relative to the water crosses a river of width `width` whose water flows at `riverSpeed`
 * (downstream). `headingDeg` is the angle between the boat's heading and the straight-across direction, positive towards upstream,
 * in [0, 90). Across component u cos(theta), along-river component w - u sin(theta).
 */
export function riverCrossing(boatSpeed: number, riverSpeed: number, width: number, headingDeg: number): RiverCrossing {
  requirePositive(boatSpeed, 'boatSpeed');
  requireFinite(riverSpeed, 'riverSpeed');
  requirePositive(width, 'width');
  requireFinite(headingDeg, 'headingDeg');
  if (headingDeg < 0 || headingDeg >= 90) throw new RangeError(`headingDeg must be in [0, 90), got ${headingDeg}`);
  const theta = (headingDeg * Math.PI) / 180;
  const across = boatSpeed * Math.cos(theta);
  const along = riverSpeed - boatSpeed * Math.sin(theta);
  const time = width / across;
  return { groundVelocity: { x: across, y: along }, groundSpeed: Math.hypot(across, along), time, drift: along * time };
}

/** Heading (degrees, upstream of straight across) that gives zero drift, or null when the boat is not faster than the current. */
export function noDriftHeading(boatSpeed: number, riverSpeed: number): number | null {
  requirePositive(boatSpeed, 'boatSpeed');
  requireFinite(riverSpeed, 'riverSpeed');
  const ratio = riverSpeed / boatSpeed;
  if (ratio < 0 || ratio >= 1) return null;
  return (Math.asin(ratio) * 180) / Math.PI;
}

export interface RainView {
  /** Rain velocity relative to the car: x along the car's direction of travel, y vertical (negative is downward), m/s. */
  relativeVelocity: Vec2;
  /** Speed of the rain relative to the car, m/s. */
  relativeSpeed: number;
  /** Angle between the relative rain direction and the vertical, degrees; positive when the rain comes from the front. */
  tiltDeg: number;
}

/**
 * Rain that falls at `rainSpeed` and is blown horizontally at `windSpeed` (positive along the car's direction of travel) as seen by a
 * car that moves at `carSpeed` along +x: relative velocity = rain velocity - car velocity = (wind - car, -rain).
 */
export function rainSeenFromCar(carSpeed: number, rainSpeed: number, windSpeed: number): RainView {
  requireFinite(carSpeed, 'carSpeed');
  requirePositive(rainSpeed, 'rainSpeed');
  requireFinite(windSpeed, 'windSpeed');
  const x = windSpeed - carSpeed;
  const y = -rainSpeed;
  const tiltDeg = (Math.atan2(-x, rainSpeed) * 180) / Math.PI;
  return { relativeVelocity: { x, y }, relativeSpeed: Math.hypot(x, y), tiltDeg };
}
