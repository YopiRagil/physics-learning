// Work and energy in SI units: kinetic and potential energy, work by a force, a frictionless ramp, a block pulled
// with friction (work-energy theorem) and a mass on a spring. No air drag. Pure functions, no DOM access.
import { STANDARD_GRAVITY } from './constants.js';

const DEG = Math.PI / 180;

function requirePositive(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

function requireNonNegative(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
  }
}

function requireFinite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number, got ${value}`);
  }
}

/** Kinetic energy (J): m v^2 / 2. */
export function kineticEnergy(mass, speed) {
  requirePositive(mass, 'mass');
  requireNonNegative(speed, 'speed');
  return 0.5 * mass * speed * speed;
}

/** Gravitational potential energy (J) at height h (m) above the chosen zero level: m g h. */
export function potentialEnergy(mass, height, g = STANDARD_GRAVITY) {
  requirePositive(mass, 'mass');
  requireFinite(height, 'height');
  requirePositive(g, 'g');
  return mass * g * height;
}

/** Work (J) by a constant force (N) over a displacement (m) when the angle between them is angleDeg: F d cos(angle). */
export function work(force, distance, angleDeg = 0) {
  requireNonNegative(force, 'force');
  requireFinite(distance, 'distance');
  requireFinite(angleDeg, 'angleDeg');
  return force * distance * Math.cos(angleDeg * DEG);
}

/** Elastic potential energy (J) of a spring of constant k (N/m) stretched or compressed by x (m): k x^2 / 2. */
export function springEnergy(k, x) {
  requirePositive(k, 'k');
  requireFinite(x, 'x');
  return 0.5 * k * x * x;
}

/**
 * Frictionless ramp of angle angleDeg (0 < angle < 90) and height `height` (m), body let go from rest at the top.
 * Returns the ramp length, the acceleration g sin(angle), the time to the bottom and the bottom speed
 * sqrt(2 g h), which does not depend on the mass.
 */
export function slideOnRamp({ height, angleDeg, g = STANDARD_GRAVITY }) {
  requirePositive(height, 'height');
  requireFinite(angleDeg, 'angleDeg');
  if (angleDeg <= 0 || angleDeg >= 90) throw new RangeError(`angleDeg must be in (0, 90), got ${angleDeg}`);
  requirePositive(g, 'g');
  const sin = Math.sin(angleDeg * DEG);
  const length = height / sin;
  const a = g * sin;
  return { length, acceleration: a, duration: Math.sqrt((2 * length) / a), bottomSpeed: Math.sqrt(2 * g * height) };
}

/**
 * Block of mass m (kg) at rest on a flat floor, pulled over `distance` (m) by a force F (N) at angleDeg above the
 * horizontal, with Coulomb friction (one coefficient mu for static and kinetic). Returns the normal force, the
 * friction that acts (`friction`: static friction F cos(angle) when the block stays put, mu N when it slides), the
 * most friction the floor can give (`maxFriction` = mu N), the works of F and of friction (J), the net work, the
 * final speed and the duration.
 * `moves` is false if F cos(angle) does not beat friction; `liftsOff` is true if F sin(angle) >= m g (the model
 * then does not apply and nothing is computed beyond the normal force).
 */
export function pullWithFriction({ mass, force, angleDeg, mu, distance, g = STANDARD_GRAVITY }) {
  requirePositive(mass, 'mass');
  requireNonNegative(force, 'force');
  requireFinite(angleDeg, 'angleDeg');
  if (angleDeg < 0 || angleDeg >= 90) throw new RangeError(`angleDeg must be in [0, 90), got ${angleDeg}`);
  requireNonNegative(mu, 'mu');
  requirePositive(distance, 'distance');
  requirePositive(g, 'g');
  const normal = mass * g - force * Math.sin(angleDeg * DEG);
  const drive = force * Math.cos(angleDeg * DEG);
  const none = { normal, drive, friction: 0, maxFriction: 0, workForce: 0, workFriction: 0, workNet: 0, acceleration: 0, finalSpeed: 0, duration: Infinity };
  if (normal <= 0) return { ...none, liftsOff: true, moves: false };
  const friction = mu * normal;
  if (drive <= friction) return { ...none, friction: drive, maxFriction: friction, liftsOff: false, moves: false };
  const acceleration = (drive - friction) / mass;
  const workForce = drive * distance;
  const workFriction = -friction * distance;
  return {
    normal, drive, friction, maxFriction: friction, workForce, workFriction,
    workNet: workForce + workFriction,
    acceleration,
    finalSpeed: Math.sqrt(2 * acceleration * distance),
    duration: Math.sqrt((2 * distance) / acceleration),
    liftsOff: false,
    moves: true,
  };
}

/** Mass on a frictionless spring released from rest at x = amplitude: angular frequency, period and total energy. */
export function springOscillator({ k, mass, amplitude }) {
  requirePositive(k, 'k');
  requirePositive(mass, 'mass');
  requirePositive(amplitude, 'amplitude');
  const omega = Math.sqrt(k / mass);
  return {
    omega,
    period: (2 * Math.PI) / omega,
    frequency: omega / (2 * Math.PI),
    totalEnergy: 0.5 * k * amplitude * amplitude,
    maxSpeed: amplitude * omega,
  };
}

/** Position x (m), velocity v (m/s), spring energy and kinetic energy (J) at time t of the oscillator above. */
export function springState({ k, mass, amplitude }, t) {
  requireNonNegative(t, 't');
  const { omega } = springOscillator({ k, mass, amplitude });
  const x = amplitude * Math.cos(omega * t);
  const v = -amplitude * omega * Math.sin(omega * t);
  return { x, v, potential: springEnergy(k, x), kinetic: kineticEnergy(mass, Math.abs(v)) };
}
