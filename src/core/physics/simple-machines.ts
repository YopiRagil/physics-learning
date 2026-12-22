// Simple machines: the lever (three classes), the inclined plane with friction and pulley systems (block and tackle) with an overall
// efficiency. SI units (m, kg, N, J, rad). Ideal machines conserve work (effort force x effort distance = load force x load distance);
// friction and the efficiency only add losses. Pure functions.

import { STANDARD_GRAVITY } from './constants';

/** Total length of the lever in the module, m. */
export const LEVER_LENGTH = 2;

export type LeverClass = 1 | 2 | 3;

export interface LeverResult {
  /** Distance from the fulcrum to the load, m. */
  loadArm: number;
  /** Distance from the fulcrum to the effort, m. */
  effortArm: number;
  /** Weight of the load, N. */
  loadWeight: number;
  /** Effort force needed to hold the lever level, N. */
  effort: number;
  /** Mechanical advantage: load force divided by effort force. */
  advantage: number;
}

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
}

/** Weight of a mass, N. */
export function weight(mass: number): number {
  requirePositive(mass, 'mass');
  return mass * STANDARD_GRAVITY;
}

/**
 * Lever of length 2 m in equilibrium. `arm` (0 < arm < 2 m) is the distance between the fulcrum and the element placed between the
 * two others:
 *  class 1: the fulcrum is between load and effort; the load arm is `arm`, the effort arm is 2 - arm;
 *  class 2: the fulcrum is at one end, the effort at the other end (arm 2 m), the load is `arm` from the fulcrum;
 *  class 3: the fulcrum is at one end, the load at the other end (arm 2 m), the effort is `arm` from the fulcrum.
 * Balance of torques: effort x effort arm = load weight x load arm.
 */
export function lever(kind: LeverClass, mass: number, arm: number): LeverResult {
  requirePositive(mass, 'mass');
  if (typeof arm !== 'number' || !Number.isFinite(arm) || arm <= 0 || arm >= LEVER_LENGTH) throw new RangeError(`arm must be between 0 and ${LEVER_LENGTH} m, got ${arm}`);
  let loadArm: number;
  let effortArm: number;
  if (kind === 1) {
    loadArm = arm;
    effortArm = LEVER_LENGTH - arm;
  } else if (kind === 2) {
    loadArm = arm;
    effortArm = LEVER_LENGTH;
  } else {
    loadArm = LEVER_LENGTH;
    effortArm = arm;
  }
  const loadWeight = weight(mass);
  const effort = (loadWeight * loadArm) / effortArm;
  return { loadArm, effortArm, loadWeight, effort, advantage: loadWeight / effort };
}

export interface InclineResult {
  loadWeight: number;
  /** Force along the plane needed to push the load up at constant speed, N. */
  effort: number;
  /** Ideal mechanical advantage 1 / sin(theta) = s / h. */
  idealAdvantage: number;
  /** Actual mechanical advantage W / F with friction. */
  advantage: number;
  /** Length of the plane s = h / sin(theta), m. */
  length: number;
  /** Useful work W h, J. */
  usefulWork: number;
  /** Work done by the effort F s, J. */
  workIn: number;
  /** Efficiency W h / (F s) = sin(theta) / (sin(theta) + mu cos(theta)). */
  efficiency: number;
}

/**
 * Inclined plane: push a load of mass m up a plane of angle theta (deg) to the height h at constant speed with a force parallel to
 * the plane; kinetic friction coefficient mu: F = W (sin(theta) + mu cos(theta)).
 */
export function incline(mass: number, angleDeg: number, mu: number, height: number): InclineResult {
  requirePositive(mass, 'mass');
  if (typeof angleDeg !== 'number' || !Number.isFinite(angleDeg) || angleDeg <= 0 || angleDeg >= 90) throw new RangeError(`angleDeg must be between 0 and 90, got ${angleDeg}`);
  requireNonNegative(mu, 'mu');
  requirePositive(height, 'height');
  const th = (angleDeg * Math.PI) / 180;
  const w = weight(mass);
  const effort = w * (Math.sin(th) + mu * Math.cos(th));
  const length = height / Math.sin(th);
  const usefulWork = w * height;
  const workIn = effort * length;
  return { loadWeight: w, effort, idealAdvantage: 1 / Math.sin(th), advantage: w / effort, length, usefulWork, workIn, efficiency: usefulWork / workIn };
}

export interface PulleyResult {
  loadWeight: number;
  /** Number of rope segments that support the moving block. */
  segments: number;
  /** Ideal effort W / n, N. */
  idealEffort: number;
  /** Actual effort W / (n eta), N. */
  effort: number;
  /** Actual mechanical advantage n eta. */
  advantage: number;
  /** Rope pulled through by the effort for a load rise h: n h, m. */
  effortDistance: number;
  /** Useful work W h, J. */
  usefulWork: number;
  /** Work done by the effort F n h, J. */
  workIn: number;
}

/**
 * Pulley system with n rope segments supporting the load (n = 1: one fixed pulley, 2: one movable pulley, ...). `efficiency` is
 * the overall efficiency (0 to 1] of the system: the effort is F = W / (n eta).
 */
export function pulley(mass: number, segments: number, efficiency: number, height: number): PulleyResult {
  requirePositive(mass, 'mass');
  if (!Number.isInteger(segments) || segments < 1) throw new RangeError(`segments must be an integer of at least 1, got ${segments}`);
  if (typeof efficiency !== 'number' || !Number.isFinite(efficiency) || efficiency <= 0 || efficiency > 1) throw new RangeError(`efficiency must be in (0, 1], got ${efficiency}`);
  requirePositive(height, 'height');
  const w = weight(mass);
  const effort = w / (segments * efficiency);
  const effortDistance = segments * height;
  return { loadWeight: w, segments, idealEffort: w / segments, effort, advantage: segments * efficiency, effortDistance, usefulWork: w * height, workIn: effort * effortDistance };
}
