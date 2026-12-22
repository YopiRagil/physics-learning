// Aerodynamics in SI units (m, kg, s, N, Pa): the standard-atmosphere air density, lift of a wing with the thin-airfoil lift
// coefficient, quadratic drag with terminal velocity, and the drag of an aircraft in level flight (parasite plus induced drag).
// The coefficients are rounded textbook values, not data for a specific wing or body. Pure functions, no DOM access.

import { STANDARD_GRAVITY } from './constants';

/** Sea-level air density of the International Standard Atmosphere, kg/m^3. */
export const SEA_LEVEL_DENSITY = 1.225;

/** Sea-level temperature of the International Standard Atmosphere, K. */
export const SEA_LEVEL_TEMPERATURE = 288.15;

/** Temperature lapse rate of the standard atmosphere in the troposphere, K/m. */
export const LAPSE_RATE = 0.0065;

/** Specific gas constant of dry air, J/(kg K). */
export const AIR_GAS_CONSTANT = 287.053;

/** Kinematic viscosity of air near 15 C, m^2/s (a rounded textbook value). */
export const AIR_KINEMATIC_VISCOSITY = 1.5e-5;

/** Highest altitude where the troposphere formula applies, m. */
export const TROPOSPHERE_TOP = 11000;

/** Largest angle of attack where the thin-airfoil lift coefficient is used by the module, degrees (below the stall of a typical wing). */
export const LINEAR_LIFT_LIMIT_DEG = 12;

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
}

/**
 * Air density at altitude `altitude` (m, 0 to TROPOSPHERE_TOP) in the standard atmosphere, kg/m^3:
 * rho = rho0 (1 - L h / T0)^(g / (R L) - 1).
 */
export function airDensity(altitude: number): number {
  requireNonNegative(altitude, 'altitude');
  if (altitude > TROPOSPHERE_TOP) throw new RangeError(`altitude must be at most ${TROPOSPHERE_TOP} m, got ${altitude}`);
  const exponent = STANDARD_GRAVITY / (AIR_GAS_CONSTANT * LAPSE_RATE) - 1;
  return SEA_LEVEL_DENSITY * Math.pow(1 - (LAPSE_RATE * altitude) / SEA_LEVEL_TEMPERATURE, exponent);
}

/** Dynamic pressure q = rho v^2 / 2, Pa. */
export function dynamicPressure(density: number, speed: number): number {
  requirePositive(density, 'density');
  requireNonNegative(speed, 'speed');
  return 0.5 * density * speed * speed;
}

/** Thin-airfoil lift coefficient for angle of attack `angleDeg`, C_L = 2 pi alpha (alpha in radians; zero lift at 0 degrees). */
export function liftCoefficient(angleDeg: number): number {
  if (typeof angleDeg !== 'number' || !Number.isFinite(angleDeg)) throw new RangeError(`angleDeg must be finite, got ${angleDeg}`);
  return 2 * Math.PI * ((angleDeg * Math.PI) / 180);
}

/** Lift of a wing, N: L = q S C_L. */
export function lift(density: number, speed: number, area: number, coefficient: number): number {
  requirePositive(area, 'area');
  return dynamicPressure(density, speed) * area * coefficient;
}

/** Speed at which the lift of a wing equals `weight` in level flight, m/s: v = sqrt(2 W / (rho S C_L)). */
export function levelFlightSpeed(weight: number, density: number, area: number, coefficient: number): number {
  requirePositive(weight, 'weight');
  requirePositive(density, 'density');
  requirePositive(area, 'area');
  requirePositive(coefficient, 'coefficient');
  return Math.sqrt((2 * weight) / (density * area * coefficient));
}

/** Weight of a body of mass `mass`, N. */
export function weight(mass: number): number {
  requirePositive(mass, 'mass');
  return mass * STANDARD_GRAVITY;
}

export interface BodyShape {
  id: string;
  name: string;
  /** Drag coefficient for the frontal area at high Reynolds number (rounded textbook value). */
  dragCoefficient: number;
  /** True for a smooth sphere, whose drag coefficient falls sharply near Re = 3 x 10^5 (the drag crisis). */
  hasDragCrisis: boolean;
}

/** Shapes offered by the module; coefficients are rounded textbook values for flow roughly between Re = 10^3 and 2 x 10^5. */
export const SHAPES: Record<string, BodyShape> = {
  sphere: { id: 'sphere', name: 'Bola', dragCoefficient: 0.47, hasDragCrisis: true },
  disc: { id: 'disc', name: 'Cakram datar tegak lurus aliran', dragCoefficient: 1.17, hasDragCrisis: false },
  teardrop: { id: 'teardrop', name: 'Bentuk tetesan (aerodinamis)', dragCoefficient: 0.04, hasDragCrisis: false },
};

/** Drag force, N: F = q C_d A. */
export function drag(density: number, speed: number, dragCoefficient: number, area: number): number {
  requirePositive(dragCoefficient, 'dragCoefficient');
  requirePositive(area, 'area');
  return dynamicPressure(density, speed) * dragCoefficient * area;
}

/** Terminal speed of a falling body, m/s: v_t = sqrt(2 m g / (rho C_d A)). */
export function terminalSpeed(mass: number, density: number, dragCoefficient: number, area: number): number {
  requirePositive(mass, 'mass');
  requirePositive(density, 'density');
  requirePositive(dragCoefficient, 'dragCoefficient');
  requirePositive(area, 'area');
  return Math.sqrt((2 * mass * STANDARD_GRAVITY) / (density * dragCoefficient * area));
}

/** Speed of a body dropped from rest after time `time` with quadratic drag, m/s: v = v_t tanh(g t / v_t). */
export function speedAfter(terminal: number, time: number): number {
  requirePositive(terminal, 'terminal');
  requireNonNegative(time, 'time');
  return terminal * Math.tanh((STANDARD_GRAVITY * time) / terminal);
}

/** Time to reach `fraction` (0 < fraction < 1) of the terminal speed, s: t = (v_t / g) atanh(fraction). */
export function timeToFraction(terminal: number, fraction: number): number {
  requirePositive(terminal, 'terminal');
  if (!(fraction > 0 && fraction < 1)) throw new RangeError(`fraction must be between 0 and 1, got ${fraction}`);
  return (terminal / STANDARD_GRAVITY) * Math.atanh(fraction);
}

/** Reynolds number Re = v L / nu (dimensionless). */
export function reynoldsNumber(speed: number, length: number, kinematicViscosity = AIR_KINEMATIC_VISCOSITY): number {
  requirePositive(speed, 'speed');
  requirePositive(length, 'length');
  requirePositive(kinematicViscosity, 'kinematicViscosity');
  return (speed * length) / kinematicViscosity;
}

/** Lower Reynolds number of the range where the textbook drag coefficients are used (rule of thumb of the module). */
export const LOW_REYNOLDS_LIMIT = 1e3;

/** Upper Reynolds number of that range; above it a smooth sphere approaches its drag crisis (rule of thumb of the module). */
export const HIGH_REYNOLDS_LIMIT = 2e5;

export type Regime = 'low' | 'ok' | 'high' | 'above';

/**
 * Whether the constant drag coefficient of `shape` is a reasonable choice at Reynolds number `re` (a rule of thumb of the module,
 * not a sharp limit): 'low' below 10^3; above 2 x 10^5 'high' for a smooth sphere (drag crisis: C_d falls sharply) and 'above'
 * for a shape without a sharp drag crisis (C_d taken as roughly constant, outside the range of the textbook value); otherwise 'ok'.
 */
export function dragRegime(re: number, shape: BodyShape): Regime {
  requirePositive(re, 're');
  if (re < LOW_REYNOLDS_LIMIT) return 'low';
  if (re > HIGH_REYNOLDS_LIMIT) return shape.hasDragCrisis ? 'high' : 'above';
  return 'ok';
}

export interface LevelFlight {
  /** Lift coefficient needed to carry the weight at this speed and density. */
  liftCoefficient: number;
  /** Total drag coefficient C_D = C_D0 + k C_L^2. */
  dragCoefficient: number;
  /** Total drag, N (equal to the thrust needed in level flight). */
  drag: number;
  /** Parasite drag q S C_D0, N. */
  parasiteDrag: number;
  /** Induced drag q S k C_L^2, N. */
  inducedDrag: number;
  /** Lift-to-drag ratio L / D = C_L / C_D. */
  liftToDrag: number;
}

/**
 * Drag of an aircraft with weight `weightN` in steady level flight (lift = weight) at `speed` and air density `density`, with wing
 * area `area`, zero-lift drag coefficient `cd0` and induced-drag factor `k`.
 */
export function levelFlight(weightN: number, density: number, speed: number, area: number, cd0: number, k: number): LevelFlight {
  requirePositive(weightN, 'weightN');
  requirePositive(speed, 'speed');
  requirePositive(area, 'area');
  requirePositive(cd0, 'cd0');
  requirePositive(k, 'k');
  const q = dynamicPressure(density, speed);
  const cl = weightN / (q * area);
  const cd = cd0 + k * cl * cl;
  const parasite = q * area * cd0;
  const induced = q * area * k * cl * cl;
  return { liftCoefficient: cl, dragCoefficient: cd, drag: parasite + induced, parasiteDrag: parasite, inducedDrag: induced, liftToDrag: cl / cd };
}

/** Speed of minimum drag in level flight, m/s: v = sqrt(2 W / (rho S) sqrt(k / C_D0)); parasite and induced drag are equal there. */
export function minimumDragSpeed(weightN: number, density: number, area: number, cd0: number, k: number): number {
  requirePositive(weightN, 'weightN');
  requirePositive(density, 'density');
  requirePositive(area, 'area');
  requirePositive(cd0, 'cd0');
  requirePositive(k, 'k');
  return Math.sqrt(((2 * weightN) / (density * area)) * Math.sqrt(k / cd0));
}

/** Best lift-to-drag ratio of the aircraft, 1 / (2 sqrt(C_D0 k)). */
export function maxLiftToDrag(cd0: number, k: number): number {
  requirePositive(cd0, 'cd0');
  requirePositive(k, 'k');
  return 1 / (2 * Math.sqrt(cd0 * k));
}
