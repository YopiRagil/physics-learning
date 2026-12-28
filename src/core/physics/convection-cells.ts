// Convection cells: density of water, onset of convection in a layer between two plates, and the Lorenz (1963) model.
// Sources and what could not be verified: docs/specs/2026-12-28-convection-cells-design.md.
import { STANDARD_GRAVITY } from './constants';

/** Density of pure water in kg/m³ at 1 atm, 0 to 100 °C (Kell 1975). Also the mass of one litre in g. */
export function waterDensity(celsius: number): number {
  const t = celsius;
  const top = 999.83952 + 16.945176 * t - 7.9870401e-3 * t ** 2 - 46.170461e-6 * t ** 3 + 105.56302e-9 * t ** 4 - 280.54253e-12 * t ** 5;
  return top / (1 + 16.87985e-3 * t);
}

export interface Fluid {
  name: string;
  /** Volume expansion coefficient, 1/K. */
  expansion: number;
  /** Kinematic viscosity, m²/s. */
  viscosity: number;
  /** Thermal diffusivity, m²/s. */
  diffusivity: number;
  /** Thermal conductivity, W/(m K). */
  conductivity: number;
}

/** Values near 25 °C and 1 atm. The oil is an example silicone oil of 100 mm²/s. */
export const FLUIDS = {
  water: { name: 'Air', expansion: 2.57e-4, viscosity: 8.93e-7, diffusivity: 1.46e-7, conductivity: 0.607 },
  oil: { name: 'Minyak', expansion: 9.4e-4, viscosity: 1e-4, diffusivity: 1.1e-7, conductivity: 0.16 },
  gas: { name: 'Udara', expansion: 1 / 298.15, viscosity: 1.56e-5, diffusivity: 2.2e-5, conductivity: 0.026 },
} satisfies Record<string, Fluid>;
export type FluidId = keyof typeof FLUIDS;

/** Onset between two rigid plates that keep their temperature. */
export const CRITICAL = 1708;
/** Rough upper end of steady rolls; the real limit depends on the fluid. */
export const UNSTEADY = 5e4;
/** Width of one roll at onset in units of the depth: half a wavelength, pi / 3.117. */
export const ROLL_WIDTH = Math.PI / 3.117;

/** Ra = g α ΔT d³ / (ν κ); depth in m. */
export function rayleigh(fluid: Fluid, difference: number, depth: number): number {
  return (STANDARD_GRAVITY * fluid.expansion * difference * depth ** 3) / (fluid.viscosity * fluid.diffusivity);
}

/** Temperature difference at which convection starts, K. */
export function criticalDifference(fluid: Fluid, depth: number): number {
  return CRITICAL / rayleigh(fluid, 1, depth);
}

/** Heat carried compared with conduction alone. Fit for horizontal air layers (Hollands et al. 1976), a rough guide elsewhere. */
export function nusselt(ra: number): number {
  return 1 + 1.44 * Math.max(0, 1 - CRITICAL / ra) + Math.max(0, Math.cbrt(ra / 5830) - 1);
}

/** Heat through the layer, W/m². */
export function heatFlux(fluid: Fluid, difference: number, depth: number): number {
  return (nusselt(rayleigh(fluid, difference, depth)) * fluid.conductivity * difference) / depth;
}

// Lorenz model: dX/dt = σ(Y − X), dY/dt = X(r − Z) − Y, dZ/dt = XY − bZ. Time is dimensionless.
export const SIGMA = 10;
export const B = 8 / 3;
/** Above this r transient chaos exists. */
export const R_TRANSIENT = 13.926;
/** Above this r a chaotic attractor exists. */
export const R_ATTRACTOR = 24.06;
/** Above this r the steady rolls are unstable (subcritical Hopf bifurcation). */
export const R_HOPF = (SIGMA * (SIGMA + B + 3)) / (SIGMA - B - 1);
/** Largest Lyapunov exponent at r = 28, per time unit. */
export const LYAPUNOV = 0.9056;
export const STEP = 0.005;

export type State = [number, number, number];

const slope = ([x, y, z]: State, r: number): State => [SIGMA * (y - x), x * (r - z) - y, x * y - B * z];
const shift = (s: State, k: State, h: number): State => [s[0] + h * k[0], s[1] + h * k[1], s[2] + h * k[2]];

/** Path from `start` for `duration` time units, one state per STEP (classical fourth-order Runge–Kutta). */
export function lorenzPath(r: number, start: State, duration: number): State[] {
  const path: State[] = [start];
  let s = start;
  for (let i = 0; i < Math.round(duration / STEP); i += 1) {
    const a = slope(s, r);
    const b = slope(shift(s, a, STEP / 2), r);
    const c = slope(shift(s, b, STEP / 2), r);
    const d = slope(shift(s, c, STEP), r);
    s = [0, 1, 2].map((k) => s[k] + (STEP / 6) * (a[k] + 2 * b[k] + 2 * c[k] + d[k])) as State;
    path.push(s);
  }
  return path;
}

/** Steady roll turning one way (+) and the other (−): X = Y = ±√(b(r − 1)), Z = r − 1. Null when only rest is steady. */
export function steadyRoll(r: number): number | null {
  return r > 1 ? Math.sqrt(B * (r - 1)) : null;
}

export const distance = (a: State, b: State) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Dimensionless Lorenz time in seconds for a layer: t = τ d² / (π² (1 + a²) κ) with a² = 1/2. */
export function timeUnit(fluid: Fluid, depth: number): number {
  return depth ** 2 / (1.5 * Math.PI ** 2 * fluid.diffusivity);
}
