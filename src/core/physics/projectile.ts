// Ideal projectile motion in SI units: constant gravity, no air drag, flat ground at y = 0.
// The ball starts at (0, h0) with speed v0 at angle `angleDeg` above the horizontal.
// Pure functions, no DOM access.

const DEG = Math.PI / 180;

/** Launch speed components in m/s. */
export interface LaunchComponents {
  vx: number;
  vy: number;
}

/** Position (m) and velocity (m/s) of the ball at one instant. */
export interface ProjectileState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Landing speed (m/s) and angle below the horizontal (degrees). */
export interface ImpactResult {
  speed: number;
  angleBelowHorizontal: number;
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

function requireAngle(angleDeg: number): void {
  if (typeof angleDeg !== 'number' || !Number.isFinite(angleDeg) || angleDeg <= 0 || angleDeg >= 90) {
    throw new RangeError(`angleDeg must be between 0 and 90 (exclusive), got ${angleDeg}`);
  }
}

/** Horizontal and vertical launch speed (m/s). */
export function launchComponents(v0: number, angleDeg: number): LaunchComponents {
  requirePositive(v0, 'v0');
  requireAngle(angleDeg);
  return { vx: v0 * Math.cos(angleDeg * DEG), vy: v0 * Math.sin(angleDeg * DEG) };
}

/** Time (s) until the ball reaches the ground again. For h0 = 0 this is 2 * vy0 / g. */
export function flightTime(vy0: number, g: number, h0: number = 0): number {
  requirePositive(vy0, 'vy0');
  requirePositive(g, 'g');
  requireNonNegative(h0, 'h0');
  return (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
}

/** Highest point above the ground (m). */
export function maxHeight(vy0: number, g: number, h0: number = 0): number {
  requirePositive(vy0, 'vy0');
  requirePositive(g, 'g');
  requireNonNegative(h0, 'h0');
  return h0 + (vy0 * vy0) / (2 * g);
}

/** Horizontal distance (m) from the kick to where the ball lands. */
export function rangeOf(v0: number, angleDeg: number, g: number, h0: number = 0): number {
  const { vx, vy } = launchComponents(v0, angleDeg);
  return vx * flightTime(vy, g, h0);
}

/** Position (m) and velocity (m/s) at time t (s). t is clamped to [0, flightTime]. */
export function stateAt(v0: number, angleDeg: number, g: number, h0: number, t: number): ProjectileState {
  const { vx, vy } = launchComponents(v0, angleDeg);
  const total = flightTime(vy, g, h0);
  requireFinite(t, 't');
  const time = Math.min(Math.max(t, 0), total);
  const landed = time >= total;
  return {
    x: vx * time,
    y: landed ? 0 : h0 + vy * time - 0.5 * g * time * time,
    vx,
    vy: vy - g * time,
  };
}

/** Height (m) of the path above the ground at horizontal distance x (m). */
export function trajectoryY(v0: number, angleDeg: number, g: number, h0: number, x: number): number {
  requirePositive(v0, 'v0');
  requireAngle(angleDeg);
  requirePositive(g, 'g');
  requireNonNegative(h0, 'h0');
  requireFinite(x, 'x');
  const theta = angleDeg * DEG;
  const cos = Math.cos(theta);
  return h0 + x * Math.tan(theta) - (g * x * x) / (2 * v0 * v0 * cos * cos);
}

/** Launch angle (degrees) that gives the longest range. 45 degrees when h0 = 0. */
export function optimalAngle(v0: number, g: number, h0: number = 0): number {
  requirePositive(v0, 'v0');
  requirePositive(g, 'g');
  requireNonNegative(h0, 'h0');
  return Math.atan(v0 / Math.sqrt(v0 * v0 + 2 * g * h0)) / DEG;
}

/** Speed (m/s) and angle below the horizontal (degrees) when the ball lands. */
export function impact(v0: number, angleDeg: number, g: number, h0: number = 0): ImpactResult {
  const { vx, vy } = launchComponents(v0, angleDeg);
  requirePositive(g, 'g');
  requireNonNegative(h0, 'h0');
  const vyEnd = Math.sqrt(vy * vy + 2 * g * h0);
  return {
    speed: Math.sqrt(vx * vx + vyEnd * vyEnd),
    angleBelowHorizontal: Math.atan(vyEnd / vx) / DEG,
  };
}
