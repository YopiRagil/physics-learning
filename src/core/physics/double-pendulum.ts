// Planar double pendulum: point masses on massless rigid rods, no friction. Angles in radians from the downward vertical, SI units.
// Integrated with fixed-step fourth-order Runge-Kutta; the motion is chaotic at large angles, so long runs depend on tiny details.

import { STANDARD_GRAVITY } from './constants';

export interface Params {
  m1: number;
  m2: number;
  l1: number;
  l2: number;
}

/** [theta1, theta2, omega1, omega2] */
export type State = [number, number, number, number];

export const DEFAULT_PARAMS: Params = { m1: 1, m2: 1, l1: 1, l2: 1 };

function derivative(p: Params, [a1, a2, w1, w2]: State): State {
  const g = STANDARD_GRAVITY;
  const d = a1 - a2;
  const den = 2 * p.m1 + p.m2 - p.m2 * Math.cos(2 * d);
  const acc1 =
    (-g * (2 * p.m1 + p.m2) * Math.sin(a1) -
      p.m2 * g * Math.sin(a1 - 2 * a2) -
      2 * Math.sin(d) * p.m2 * (w2 * w2 * p.l2 + w1 * w1 * p.l1 * Math.cos(d))) /
    (p.l1 * den);
  const acc2 =
    (2 * Math.sin(d) * (w1 * w1 * p.l1 * (p.m1 + p.m2) + g * (p.m1 + p.m2) * Math.cos(a1) + w2 * w2 * p.l2 * p.m2 * Math.cos(d))) /
    (p.l2 * den);
  return [w1, w2, acc1, acc2];
}

function add(s: State, k: State, f: number): State {
  return [s[0] + k[0] * f, s[1] + k[1] * f, s[2] + k[2] * f, s[3] + k[3] * f];
}

export function rk4Step(p: Params, s: State, dt: number): State {
  const k1 = derivative(p, s);
  const k2 = derivative(p, add(s, k1, dt / 2));
  const k3 = derivative(p, add(s, k2, dt / 2));
  const k4 = derivative(p, add(s, k3, dt));
  return [0, 1, 2, 3].map((i) => s[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])) as State;
}

/** States at times 0, sample, 2 sample, ... up to duration (internal step at most 1 ms). */
export function simulate(p: Params, start: State, duration: number, sample: number): State[] {
  const sub = Math.ceil(sample / 0.001);
  const dt = sample / sub;
  const out: State[] = [start];
  let s = start;
  for (let i = 0; i < Math.round(duration / sample); i++) {
    for (let j = 0; j < sub; j++) s = rk4Step(p, s, dt);
    out.push(s);
  }
  return out;
}

/** Total mechanical energy, J, with zero potential at the pivot. */
export function energy(p: Params, [a1, a2, w1, w2]: State): number {
  const g = STANDARD_GRAVITY;
  const kinetic =
    0.5 * p.m1 * p.l1 ** 2 * w1 ** 2 +
    0.5 * p.m2 * (p.l1 ** 2 * w1 ** 2 + p.l2 ** 2 * w2 ** 2 + 2 * p.l1 * p.l2 * w1 * w2 * Math.cos(a1 - a2));
  return kinetic - (p.m1 + p.m2) * g * p.l1 * Math.cos(a1) - p.m2 * g * p.l2 * Math.cos(a2);
}

/** Positions of both bobs, m, with y positive downward from the pivot. */
export function positions(p: Params, [a1, a2]: State): [{ x: number; y: number }, { x: number; y: number }] {
  const first = { x: p.l1 * Math.sin(a1), y: p.l1 * Math.cos(a1) };
  return [first, { x: first.x + p.l2 * Math.sin(a2), y: first.y + p.l2 * Math.cos(a2) }];
}

/** Distance between the lower bobs of two runs, m. */
export function separation(p: Params, a: State, b: State): number {
  const p1 = positions(p, a)[1];
  const p2 = positions(p, b)[1];
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}
