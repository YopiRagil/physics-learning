// Eddy currents: a magnet falling through a metal pipe, a metal plate swinging through a magnet, and a rail brake.
// SI units throughout. See docs/specs/2026-12-23-eddy-current-design.md for the sources.
import { STANDARD_GRAVITY, VACUUM_PERMEABILITY } from './constants';

export const GRAVITY = STANDARD_GRAVITY;

/** Resistivity near 20 degrees C, ohm m; rounded textbook values. Brass depends on the alloy. */
export const METALS = {
  copper: { name: 'Tembaga', resistivity: 1.7e-8, color: '#c2703d' },
  aluminium: { name: 'Aluminium', resistivity: 2.7e-8, color: '#a8b3c2' },
  brass: { name: 'Kuningan', resistivity: 6.5e-8, color: '#c9a63a' },
};
export type MetalKey = keyof typeof METALS;

/**
 * Magnet and pipe of the experiment in Levin, da Silveira and Rizzato (2006); `field` is measured at the centre of a flat face.
 * With 6 g the formula gives the 7.3 cm/s of their table (measured: 7.4 cm/s).
 */
export const MAGNET = { mass: 0.006, radius: 0.00635, length: 0.00635, field: 0.393 };
export const PIPE_RADIUS = 0.00785;

/** Scaling function of the paper, eq. 7. */
export function pipeFactor(x: number): number {
  const n = 4000;
  const reach = 40;
  const step = (2 * reach + x) / n;
  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    const y = -reach - x + (i + 0.5) * step;
    sum += ((y * y + 1) ** -1.5 - ((y + x) ** 2 + 1) ** -1.5) ** 2 * step;
  }
  return sum;
}

/** Steady speed of the falling magnet for a thin wall, eq. 13 of the paper for one magnet. */
export function pipeSpeed(resistivity: number, wall: number): number {
  const { mass, radius: r, length: h, field } = MAGNET;
  const a = PIPE_RADIUS;
  return (2 * mass * GRAVITY * resistivity * a * a * h * h) / (Math.PI * field ** 2 * r ** 4 * wall * (h * h + r * r) * pipeFactor(h / a));
}

/** Fall from rest with a drag proportional to the speed: distance after t seconds. */
export function draggedFall(steady: number, t: number): number {
  const tau = steady / GRAVITY;
  return steady * (t - tau * (1 - Math.exp(-t / tau)));
}

/** Time to fall `distance` with that drag. */
export function draggedTime(steady: number, distance: number): number {
  let low = 0;
  let high = distance / steady + (5 * steady) / GRAVITY + 1;
  for (let i = 0; i < 60; i += 1) {
    const mid = (low + high) / 2;
    if (draggedFall(steady, mid) < distance) low = mid;
    else high = mid;
  }
  return high;
}

/** Example pendulum: an aluminium plate 2 mm thick on a light rod, swinging between two square poles. */
export const PENDULUM = { length: 0.4, mass: 0.15, thickness: 0.002, pole: 0.04, teeth: 5 };
export type PlateKey = 'full' | 'slotted' | 'plastic';

/** Drag per speed while the plate is in the field, kg/s. Half of the ideal value because the current must return outside the poles. */
export function plateDrag(field: number, plate: PlateKey): number {
  if (plate === 'plastic') return 0;
  const { thickness, pole, teeth } = PENDULUM;
  const full = (0.5 * field ** 2 * thickness * pole ** 2) / METALS.aluminium.resistivity;
  // n separate strips carry loops n times narrower: the total loss falls as 1 / n^2
  return plate === 'slotted' ? full / teeth ** 2 : full;
}

export interface SwingSample {
  time: number;
  angle: number;
  speed: number; // m/s
  /** Mechanical energy left, 1 at the start. */
  energy: number;
}

export function swing(startAngle: number, drag: number, duration: number): SwingSample[] {
  const { length: l, mass, pole } = PENDULUM;
  const dt = 0.001;
  const inside = (angle: number) => Math.max(0, 1 - Math.abs(l * angle) / pole); // overlap of plate and poles
  const start = GRAVITY * l * (1 - Math.cos(startAngle));
  const samples: SwingSample[] = [];
  let angle = startAngle;
  let rate = 0;
  const slow = (a: number, w: number) => -(GRAVITY / l) * Math.sin(a) - (drag / mass) * inside(a) * w;
  for (let i = 0; i * dt <= duration + 1e-9; i += 1) {
    if (i % 10 === 0) samples.push({ time: i * dt, angle, speed: l * rate, energy: (GRAVITY * l * (1 - Math.cos(angle)) + (l * rate) ** 2 / 2) / start });
    const half = rate + (slow(angle, rate) * dt) / 2;
    const midAngle = angle + (rate * dt) / 2;
    rate += slow(midAngle, half) * dt;
    angle += half * dt;
  }
  return samples;
}

/** Example rail brake: car mass and total pole area. */
export const BRAKE = { mass: 2000, area: 0.2 };

/** Speed with the largest drag, v_k = 2 rho / (mu0 d), for a fin of thickness d. */
export const criticalSpeed = (resistivity: number, thickness: number) => (2 * resistivity) / (VACUUM_PERMEABILITY * thickness);

/** Largest drag B^2 A / mu0 of the ideal brake; it does not depend on the metal. */
export const peakForce = (field: number) => (field ** 2 * BRAKE.area) / VACUUM_PERMEABILITY;

/** Drag 2 F_max / (v / v_k + v_k / v). */
export const brakeForce = (speed: number, critical: number, peak: number) => (speed <= 0 ? 0 : (2 * peak) / (speed / critical + critical / speed));

/** Time and distance to slow down from v0 to v, exact for the drag above. */
export function brakeTime(v0: number, v: number, critical: number, peak: number): number {
  return (BRAKE.mass / (2 * peak)) * (critical * Math.log(v0 / v) + (v0 * v0 - v * v) / (2 * critical));
}
export function brakeDistance(v0: number, v: number, critical: number, peak: number): number {
  return (BRAKE.mass / (2 * peak * critical)) * (critical ** 2 * (v0 - v) + (v0 ** 3 - v ** 3) / 3);
}
/** Speed after t seconds of braking (the inverse of brakeTime). */
export function brakeSpeed(v0: number, t: number, critical: number, peak: number): number {
  let low = 1e-9;
  let high = v0;
  for (let i = 0; i < 60; i += 1) {
    const mid = (low + high) / 2;
    if (brakeTime(v0, mid, critical, peak) > t) low = mid;
    else high = mid;
  }
  return high;
}
