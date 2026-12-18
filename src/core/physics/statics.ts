// Statics of rigid bodies in SI units (N, m, kg, N·m): torque balance on a lever, support reactions of a beam, and a ladder
// leaning on a smooth wall. All bodies are rigid and in equilibrium. Pure functions, no DOM access.

import { STANDARD_GRAVITY } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
}

/** Torque of a weight about the pivot, N·m: m g d (the lever arm d is the horizontal distance). */
export function weightTorque(mass: number, distance: number): number {
  requirePositive(mass, 'mass');
  requirePositive(distance, 'distance');
  return mass * STANDARD_GRAVITY * distance;
}

/** Net torque of a seesaw, N·m, positive when the right torque is larger (turns clockwise): m2 g d2 - m1 g d1. */
export function seesawNetTorque(leftMass: number, leftDistance: number, rightMass: number, rightDistance: number): number {
  return weightTorque(rightMass, rightDistance) - weightTorque(leftMass, leftDistance);
}

/** Distance of the right mass that balances the left one, m: m1 d1 / m2. */
export function balanceDistance(leftMass: number, leftDistance: number, rightMass: number): number {
  requirePositive(leftMass, 'leftMass');
  requirePositive(leftDistance, 'leftDistance');
  requirePositive(rightMass, 'rightMass');
  return (leftMass * leftDistance) / rightMass;
}

export interface BeamReactions {
  /** Upward force of the left support, N. */
  left: number;
  /** Upward force of the right support, N. */
  right: number;
}

/**
 * A uniform beam of length `length` resting on two supports at `supportA` and `supportB` (distances from the left end,
 * supportA < supportB), carrying a point load of `loadMass` at `loadPosition`. Torque balance about the left support and
 * force balance give both reactions. Both must be >= 0 for the beam to stay down.
 */
export function beamReactions(
  beamMass: number,
  length: number,
  supportA: number,
  supportB: number,
  loadMass: number,
  loadPosition: number,
): BeamReactions {
  requirePositive(beamMass, 'beamMass');
  requirePositive(length, 'length');
  requireNonNegative(loadMass, 'loadMass');
  requireNonNegative(loadPosition, 'loadPosition');
  if (!(supportA >= 0 && supportA < supportB && supportB <= length)) throw new RangeError('supports must satisfy 0 <= a < b <= length');
  const g = STANDARD_GRAVITY;
  const right = (beamMass * g * (length / 2 - supportA) + loadMass * g * (loadPosition - supportA)) / (supportB - supportA);
  const left = (beamMass + loadMass) * g - right;
  return { left, right };
}

export interface LadderForces {
  /** Normal force of the floor, N: (M + m) g. */
  floorNormal: number;
  /** Horizontal force of the smooth wall, N. */
  wall: number;
  /** Friction needed at the floor, N (equal to the wall force). */
  friction: number;
  /** Smallest coefficient of static friction that keeps the ladder from slipping. */
  minFriction: number;
}

/**
 * A uniform ladder of mass `ladderMass` and length `length`, leaning at `angleDeg` above the floor on a frictionless wall, with a
 * person of mass `personMass` standing at the fraction `fraction` (0 = foot, 1 = top) of its length. Torque about the foot:
 * N_wall L sin(theta) = (M/2 + m s) g L cos(theta).
 */
export function ladderForces(ladderMass: number, personMass: number, fraction: number, angleDeg: number): LadderForces {
  requirePositive(ladderMass, 'ladderMass');
  requireNonNegative(personMass, 'personMass');
  if (!(fraction >= 0 && fraction <= 1)) throw new RangeError(`fraction must be in [0, 1], got ${fraction}`);
  if (!(angleDeg > 0 && angleDeg < 90)) throw new RangeError(`angleDeg must be in (0, 90), got ${angleDeg}`);
  const g = STANDARD_GRAVITY;
  const wall = ((ladderMass / 2 + personMass * fraction) * g) / Math.tan((angleDeg * Math.PI) / 180);
  const floorNormal = (ladderMass + personMass) * g;
  return { floorNormal, wall, friction: wall, minFriction: wall / floorNormal };
}
