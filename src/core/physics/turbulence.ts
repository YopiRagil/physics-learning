// Smooth and turbulent flow (SI units): pipes, the layer near a plate, a ball and a pole in the wind.
// Sources and simplifications: docs/specs/2026-12-24-turbulence-design.md.
import { STANDARD_GRAVITY } from './constants';

export interface Fluid { name: string; density: number; viscosity: number }
/** Rounded values near 20 °C; the water viscosity gives a kinematic viscosity of 1.0e-6 m2/s. */
export const FLUIDS = {
  water: { name: 'air', density: 998, viscosity: 0.998e-3 },
  oil: { name: 'minyak zaitun', density: 913, viscosity: 0.081 },
} satisfies Record<string, Fluid>;
export type FluidKey = keyof typeof FLUIDS;

export type Regime = 'smooth' | 'between' | 'churning';
/** Usual engineering limits for a round pipe; careful experiments stay smooth far above them. */
export const PIPE_LIMITS = { low: 2300, high: 4000 };
export const reynolds = (fluid: Fluid, speed: number, size: number) => (fluid.density * speed * size) / fluid.viscosity;
export function regime(re: number): Regime {
  const rounded = Math.round(re * 1000) / 1000; // 4000 on a slider must count as 4000
  return rounded < PIPE_LIMITS.low ? 'smooth' : rounded < PIPE_LIMITS.high ? 'between' : 'churning';
}
/** Mean speed that gives this Reynolds number, m/s. */
export const speedAt = (fluid: Fluid, re: number, size: number) => (re * fluid.viscosity) / (fluid.density * size);

// ---- Dasar: tap ----
export const TAP = 0.012; // m, opening of the example tap
/** Mean speed in the opening for a flow in litres per minute, m/s. */
export const tapSpeed = (litres: number) => litres / 60000 / ((Math.PI * TAP ** 2) / 4);
/** Radius of a smooth falling stream divided by its radius at the tap, `drop` metres lower. */
export const streamWidth = (speed: number, drop: number) => (1 + (2 * STANDARD_GRAVITY * drop) / speed ** 2) ** -0.25;

// ---- Menengah: speed across the pipe and pressure loss ----
/** Local speed / mean speed at r (0 centre, 1 wall) for smooth flow. */
export const parabola = (r: number) => 2 * (1 - r * r);
/** Mean / centre speed of the one-seventh power law: 2n² / ((n + 1)(2n + 1)) with n = 7. */
export const SEVENTH_MEAN = 98 / 120;
export const flat = (r: number) => (1 - Math.min(1, Math.abs(r))) ** (1 / 7) / SEVENTH_MEAN;

/** Darcy friction factors. */
export const smoothFriction = (re: number) => 64 / re;
export const churningFriction = (re: number) => 0.3164 / re ** 0.25; // Blasius, smooth wall, 4000 to 1e5
/** Friction factor as [low, high]; the two differ only in the transition range, where neither formula is reliable. */
export function friction(re: number): [number, number] {
  const kind = regime(re);
  if (kind === 'between') return [smoothFriction(re), churningFriction(re)];
  const f = kind === 'smooth' ? smoothFriction(re) : churningFriction(re);
  return [f, f];
}
export const PIPE_LENGTH = 10; // m
/** Darcy–Weisbach pressure loss, Pa. */
export const pressureLoss = (f: number, fluid: Fluid, speed: number, diameter: number, length = PIPE_LENGTH) => (f * length * fluid.density * speed ** 2) / (2 * diameter);

// ---- Lanjut: air ----
export const AIR: Fluid = { name: 'udara', density: 1.2, viscosity: 1.8e-5 }; // kinematic viscosity 1.5e-5 m2/s
/** Example value for the change to a turbulent layer on a flat plate; it depends on roughness and on the oncoming air. */
export const PLATE_LIMIT = 5e5;
export const turningPoint = (speed: number) => speedAt(AIR, PLATE_LIMIT, speed); // metres: Re is symmetric in speed and size
/** Thickness of the slowed layer, m, `x` metres behind the front edge. The turbulent fit counts from the front edge. */
export function layer(speed: number, x: number): { re: number; churning: boolean; thickness: number } {
  const re = reynolds(AIR, speed, x);
  const churning = Math.round(re) >= PLATE_LIMIT;
  return { re, churning, thickness: x === 0 ? 0 : churning ? (0.37 * x) / re ** 0.2 : (5 * x) / Math.sqrt(re) };
}

export const GOLF = 0.0427; // m, diameter
export type Skin = 'smooth' | 'dimpled';
/** Drag coefficient: a simplified example curve. Smooth ball constant below its drag crisis; dimples bring the crisis forward. */
export function ballDrag(re: number, skin: Skin): number {
  if (skin === 'smooth' || re <= 4e4) return 0.47;
  const part = Math.min(1, (re - 4e4) / 4e4);
  return 0.47 - 0.22 * part * part * (3 - 2 * part);
}
/** Angle from the front where the air leaves the ball, degrees; follows the drag curve between the two typical values. */
export const separation = (re: number, skin: Skin) => 82 + 33 * ((0.47 - ballDrag(re, skin)) / 0.22);
export const dragForce = (coefficient: number, speed: number) => 0.5 * AIR.density * speed ** 2 * coefficient * ((Math.PI * GOLF ** 2) / 4);

export const STROUHAL = 0.2;
export const STROUHAL_RANGE = [200, 1e5];
/** Pairs of vortices per second behind a round pole, Hz. */
export const shedding = (speed: number, diameter: number) => (STROUHAL * speed) / diameter;
