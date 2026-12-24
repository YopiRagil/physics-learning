/** Lagrangian mechanics: the action of a bent path, a bead on a spinning hoop, and a spherical pendulum. */
import { STANDARD_GRAVITY as G } from './constants';

export const DISTANCE = 6; // m between the thrower and the catcher

/**
 * Ball thrown from (0, 0) and caught at (DISTANCE, 0) after `total` s. The path is the true parabola plus two bends that
 * vanish at both ends: `bend` metres up in the middle, `skew` metres up in the first half and down in the second.
 */
export function thrownPath(total: number, bend: number, skew: number) {
  const w = Math.PI / total;
  const y = (t: number) => (G / 2) * t * (total - t) + bend * Math.sin(w * t) + skew * Math.sin(2 * w * t);
  const vy = (t: number) => (G / 2) * (total - 2 * t) + bend * w * Math.cos(w * t) + 2 * skew * w * Math.cos(2 * w * t);
  const vx = DISTANCE / total;
  /** Kinetic and potential energy per kilogram; height is counted from the hands. */
  const energy = (t: number) => ({ kinetic: (vx ** 2 + vy(t) ** 2) / 2, potential: G * y(t) });
  return { y, vx, vy, energy };
}

/** Action (J s) of the true path. */
export const trueAction = (mass: number, total: number) => mass * (DISTANCE ** 2 / (2 * total) - (G ** 2 * total ** 3) / 24);

/** Action (J s) that the two bends add. The gravity terms cancel exactly, so for a thrown ball this is never negative. */
export const extraAction = (mass: number, total: number, bend: number, skew: number) => (mass * Math.PI ** 2 * (bend ** 2 + 4 * skew ** 2)) / (4 * total);

/** Action (J s) gathered from the start until `until`, summed in small steps. */
export function gatheredAction(mass: number, total: number, bend: number, skew: number, until: number, steps = 200) {
  const { energy } = thrownPath(total, bend, skew);
  const dt = until / steps;
  let sum = 0;
  for (let i = 0; i < steps; i += 1) {
    const { kinetic, potential } = energy((i + 0.5) * dt);
    sum += (kinetic - potential) * dt;
  }
  return mass * sum;
}

/** One classic Runge–Kutta step for any list of numbers. */
function step(state: number[], dt: number, rate: (s: number[]) => number[]): number[] {
  const move = (k: number[], h: number) => state.map((x, i) => x + k[i] * h);
  const a = rate(state);
  const b = rate(move(a, dt / 2));
  const c = rate(move(b, dt / 2));
  const d = rate(move(c, dt));
  return state.map((x, i) => x + ((a[i] + 2 * b[i] + 2 * c[i] + d[i]) * dt) / 6);
}

/** Integrates and keeps a state every `every` s. */
function follow(start: number[], total: number, every: number, rate: (s: number[]) => number[]): number[][] {
  const inner = 5;
  const list = [start];
  for (let i = 0; i < Math.round(total / every); i += 1) {
    let s = list[i];
    for (let j = 0; j < inner; j += 1) s = step(s, every / inner, rate);
    list.push(s);
  }
  return list;
}

/** Spin (rad/s) above which the bottom of a hoop of radius `radius` (m) is no longer a stable place. */
export const criticalSpin = (radius: number) => Math.sqrt(G / radius);

/** Angle from the bottom (rad) where the bead can rest stably. */
export function restAngle(spin: number, radius: number): number {
  const critical = criticalSpin(radius);
  return spin <= critical ? 0 : Math.acos((critical / spin) ** 2);
}

/** Angular acceleration (rad/s²) of the bead from the Euler–Lagrange equation, with friction `drag` (1/s). */
export const beadAcceleration = (angle: number, rate: number, spin: number, radius: number, drag: number) =>
  Math.sin(angle) * (spin ** 2 * Math.cos(angle) - G / radius) - drag * rate;

/** Angle and angular velocity of the bead every `every` s, released at rest on the hoop. */
export const beadMotion = (start: number, spin: number, radius: number, drag: number, total: number, every: number) =>
  follow([start, 0], total, every, ([a, r]) => [r, beadAcceleration(a, r, spin, radius, drag)]);

/** Period (s) of small swings about the stable place, without friction. Infinite exactly at the critical spin. */
export function beadPeriod(spin: number, radius: number): number {
  const critical = criticalSpin(radius);
  const square = spin <= critical ? critical ** 2 - spin ** 2 : spin ** 2 - critical ** 4 / spin ** 2;
  return (2 * Math.PI) / Math.sqrt(square);
}

export const BOB = 1; // kg

/** Compass direction (rad from the wind) in which the bob starts, so that a wind always turns it about the vertical axis. */
export const START_AROUND = Math.PI / 3;

/** Speed (m/s) at which the pendulum goes round at a constant angle. */
export const conicalSpeed = (length: number, angle: number) => Math.sqrt(G * length * Math.sin(angle) * Math.tan(angle));

/** Angular momentum about the vertical axis (kg m²/s) for a sideways push at angle `angle`. */
export const pushMomentum = (length: number, angle: number, speed: number) => BOB * length * Math.sin(angle) * speed;

/** Potential energy plus the energy of going round at fixed angular momentum (J); height is counted from the pivot. */
export function effectivePotential(length: number, momentum: number, angle: number): number {
  const round = momentum === 0 ? 0 : momentum ** 2 / (2 * BOB * (length * Math.sin(angle)) ** 2);
  return round - BOB * G * length * Math.cos(angle);
}

/** The other angle (rad) between which and the starting angle the pendulum moves, after a sideways push. */
export function otherTurn(length: number, angle: number, speed: number): number {
  const v2 = speed ** 2;
  const gl = G * length;
  const u = (-v2 + Math.sqrt(v2 ** 2 - 8 * gl * (v2 * Math.cos(angle) - 2 * gl))) / (4 * gl);
  return Math.acos(Math.max(-1, Math.min(1, u)));
}

/**
 * Bob on a light rod, pushed sideways: position (x, y up, z; m from the pivot) and velocity every `every` s.
 * `wind` is a constant sideways force along x in newtons.
 */
export function sphericalMotion(length: number, angle: number, speed: number, wind: number, total: number, every: number): number[][] {
  const [c, d] = [Math.cos(START_AROUND), Math.sin(START_AROUND)];
  const start = [length * Math.sin(angle) * c, -length * Math.cos(angle), length * Math.sin(angle) * d, -speed * d, 0, speed * c];
  return follow(start, total, every, ([x, y, z, vx, vy, vz]) => {
    const pull = (vx ** 2 + vy ** 2 + vz ** 2 + (wind / BOB) * x - G * y) / length ** 2; // rod force per kg per metre
    return [vx, vy, vz, wind / BOB - pull * x, -G - pull * y, -pull * z];
  });
}

/** Angular momentum about the vertical axis (kg m²/s); positive the way the bob is pushed. */
export const verticalMomentum = ([x, , z, vx, , vz]: number[]) => BOB * (x * vz - z * vx);

/** Total energy (J), with the energy stored against a steady wind. */
export const totalEnergy = ([x, y, , vx, vy, vz]: number[], wind: number) => (BOB * (vx ** 2 + vy ** 2 + vz ** 2)) / 2 + BOB * G * y - wind * x;
