// Special relativity in SI units (m, s, kg, J, kg m/s) with speeds given as beta = v / c in [0, 1). Pure functions, no DOM access.
import { ELECTRON_MASS, ELEMENTARY_CHARGE, MUON_MASS, PROTON_MASS, SPEED_OF_LIGHT } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireBeta(beta: number, name = 'beta'): void {
  if (typeof beta !== 'number' || !Number.isFinite(beta) || beta < 0 || beta >= 1) throw new RangeError(`${name} must be in [0, 1), got ${beta}`);
}

/** Lorentz factor: 1 / sqrt(1 - beta^2). */
export function gamma(beta: number): number {
  requireBeta(beta);
  return 1 / Math.sqrt((1 - beta) * (1 + beta));
}

/** Time between two events at the same place in the moving frame (proper time dt0, s) as measured by an observer: gamma dt0. */
export function dilatedTime(properTime: number, beta: number): number {
  requirePositive(properTime, 'properTime');
  return gamma(beta) * properTime;
}

/** Length along the motion measured by an observer for a body of proper length L0 (m): L0 / gamma. */
export function contractedLength(properLength: number, beta: number): number {
  requirePositive(properLength, 'properLength');
  return properLength / gamma(beta);
}

/** Relativistic velocity addition (both as fractions of c): (u + v) / (1 + u v). */
export function addVelocities(u: number, v: number): number {
  requireBeta(u, 'u');
  requireBeta(v, 'v');
  return (u + v) / (1 + u * v);
}

export interface LightClock {
  /** Time for one tick in the clock's own frame, s: 2 h / c. */
  ownTick: number;
  /** Time for one tick for an observer who sees the clock move, s: gamma times ownTick. */
  observedTick: number;
  /** Distance the clock travels during one observed tick, m. */
  travelled: number;
  /** Length of the slanted path of the light during one observed tick, m (equals c times observedTick). */
  slantedPath: number;
}

/** A light clock with mirrors separated by h (m), moving sideways at beta. */
export function lightClock(height: number, beta: number): LightClock {
  requirePositive(height, 'height');
  const g = gamma(beta);
  const ownTick = (2 * height) / SPEED_OF_LIGHT;
  const observedTick = g * ownTick;
  return { ownTick, observedTick, travelled: beta * SPEED_OF_LIGHT * observedTick, slantedPath: SPEED_OF_LIGHT * observedTick };
}

export interface Particle {
  id: string;
  name: string;
  /** Rest mass, kg (CODATA 2018). */
  mass: number;
}

export const PARTICLES: Record<string, Particle> = {
  elektron: { id: 'elektron', name: 'Elektron', mass: ELECTRON_MASS },
  muon: { id: 'muon', name: 'Muon', mass: MUON_MASS },
  proton: { id: 'proton', name: 'Proton', mass: PROTON_MASS },
};

export interface Dynamics {
  gamma: number;
  /** Rest energy m c^2, J. */
  restEnergy: number;
  /** Total energy gamma m c^2, J. */
  totalEnergy: number;
  /** Relativistic kinetic energy (gamma - 1) m c^2, J. */
  kinetic: number;
  /** Newtonian kinetic energy (1/2) m v^2 at the same speed, J. */
  classicalKinetic: number;
  /** Momentum gamma m v, kg m/s. */
  momentum: number;
  /** Newtonian momentum m v, kg m/s. */
  classicalMomentum: number;
  /** Speed, m/s. */
  speed: number;
}

/** Energy and momentum of a particle of rest mass m (kg) at speed beta c. */
export function dynamics(mass: number, beta: number): Dynamics {
  requirePositive(mass, 'mass');
  const g = gamma(beta);
  const c2 = SPEED_OF_LIGHT * SPEED_OF_LIGHT;
  const speed = beta * SPEED_OF_LIGHT;
  return {
    gamma: g,
    restEnergy: mass * c2,
    totalEnergy: g * mass * c2,
    kinetic: (g - 1) * mass * c2,
    classicalKinetic: 0.5 * mass * speed * speed,
    momentum: g * mass * speed,
    classicalMomentum: mass * speed,
    speed,
  };
}

/** Speed (as beta) of a particle of rest mass m with kinetic energy ek (J): sqrt(1 - 1 / gamma^2) with gamma = 1 + ek / (m c^2). */
export function betaFromKinetic(mass: number, kinetic: number): number {
  requirePositive(mass, 'mass');
  requirePositive(kinetic, 'kinetic');
  const g = 1 + kinetic / (mass * SPEED_OF_LIGHT * SPEED_OF_LIGHT);
  return Math.sqrt(1 - 1 / (g * g));
}

/** Converts joules to electronvolts. */
export function toElectronvolts(joules: number): number {
  return joules / ELEMENTARY_CHARGE;
}
