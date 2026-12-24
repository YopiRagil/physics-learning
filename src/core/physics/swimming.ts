// Floating, thrust against drag, and the turning moment on a floating body. SI units. Pure functions, no DOM access.
// See docs/specs/2026-12-24-swimming-design.md for the sources; the body is one example adult, not a rule for everybody.
import { STANDARD_GRAVITY } from './constants';

export const WATERS = { fresh: { name: 'air tawar', density: 1000 }, sea: { name: 'air laut', density: 1025 } } as const;
export type WaterKey = keyof typeof WATERS;

export const BODY = { mass: 70, height: 1.7 };

/** Body parts: share of the mass, density (kg/m^3) and distance of the centre from the crown (m) with the arms along the body
 *  and stretched forward. Both sides together. */
const PARTS = [
  { share: 0.081, density: 1110, down: 0.13, front: 0.13 }, // head and neck
  { share: 0.497, density: 1060, down: 0.555, front: 0.555 }, // trunk without the air in the lungs
  { share: 0.056, density: 1070, down: 0.448, front: 0.172 }, // upper arms
  { share: 0.032, density: 1130, down: 0.733, front: -0.113 }, // forearms
  { share: 0.012, density: 1160, down: 0.966, front: -0.346 }, // hands
  { share: 0.2, density: 1050, down: 0.98, front: 0.98 }, // thighs
  { share: 0.093, density: 1090, down: 1.397, front: 1.397 }, // lower legs
  { share: 0.029, density: 1100, down: 1.7, front: 1.7 }, // feet
];
const LUNGS = 0.42; // m from the crown
export const FEET = 1.6; // m from the crown, where the kick pushes

/** Volume without air in the lungs, m^3. */
export const TISSUE = PARTS.reduce((sum, p) => sum + (p.share * BODY.mass) / p.density, 0);
/** Mean density with `air` litres in the lungs, kg/m^3. */
export const bodyDensity = (air: number) => BODY.mass / (TISSUE + air / 1000);
/** Litres of air at which the body floats just under the surface. */
export const evenAir = (water: number) => (BODY.mass / water - TISSUE) * 1000;
/** Upward force minus weight when fully under water, N. */
export const netLift = (air: number, water: number) => (water * (TISSUE + air / 1000) - BODY.mass) * STANDARD_GRAVITY;

/** Depth below the resting place at the surface every 0.05 s, released `start` m deep in a pool `floor` m deep. */
export function drift(air: number, water: number, start: number, floor: number, seconds: number): number[] {
  const net = netLift(air, water);
  const drag = 0.5 * water * 1.1 * 0.6; // broad side: example C_d 1.1 and area 0.6 m^2
  let [depth, speed] = [start, 0];
  const out = [depth];
  for (let i = 1; i <= Math.round(seconds / 0.01); i += 1) {
    speed += ((-net - drag * speed * Math.abs(speed)) / (BODY.mass * 2)) * 0.01; // the water around moves along: twice the mass
    depth = Math.min(floor, Math.max(0, depth + speed * 0.01));
    if (depth === 0 || depth === floor) speed = 0;
    if (i % 5 === 0) out.push(depth);
  }
  return out;
}

/** Example drag of a swimmer: C_d, frontal area when level (m^2), and length x width that a tilted body shows to the water (m^2). */
export const SHAPE = { cd: 0.6, area: 0.09, side: 0.6 };
export const frontArea = (tilt: number, area = SHAPE.area) => area + SHAPE.side * Math.sin((tilt * Math.PI) / 180);
/** Drag divided by v^2, N s^2/m^2. */
export const dragFactor = (tilt = 0, water: number = WATERS.fresh.density, area = SHAPE.area) => 0.5 * water * SHAPE.cd * frontArea(tilt, area);
export const steadySpeed = (thrust: number, tilt: number, area = SHAPE.area) => Math.sqrt(thrust / dragFactor(tilt, WATERS.fresh.density, area));
/** Speed after `t` s from rest under a constant thrust, m/s, and the distance covered, m (exact solution). */
export function start(thrust: number, tilt: number, area: number, t: number) {
  const k = dragFactor(tilt, WATERS.fresh.density, area);
  const v = Math.sqrt(thrust / k);
  const s = (t * Math.sqrt(thrust * k)) / BODY.mass;
  return { speed: v * Math.tanh(s), distance: (BODY.mass / k) * Math.log(Math.cosh(s)) };
}

/** Time to cover `distance` m from rest, s (inverse of the distance in start). */
export function timeFor(distance: number, thrust: number, tilt: number, area: number) {
  const k = dragFactor(tilt, WATERS.fresh.density, area);
  return (BODY.mass * Math.acosh(Math.exp((distance * k) / BODY.mass))) / Math.sqrt(thrust * k);
}

export const PUSH = 0.5; // s, one arm pushes this long in every stroke
/** Strokes that push with `force` N for 0.5 s and then glide. Speed and distance every 0.02 s. */
export function strokes(force: number, rate: number, water: number, seconds: number) {
  const k = dragFactor(0, water);
  const dt = 0.002;
  const speed = [0];
  const distance = [0];
  let [v, x] = [0, 0];
  for (let i = 1; i <= Math.round(seconds / dt); i += 1) {
    const phase = ((i - 0.5) * dt) % (60 / rate);
    v += (((phase < PUSH ? force : 0) - k * v * v) / BODY.mass) * dt;
    x += v * dt;
    if (i % 10 === 0) { speed.push(v); distance.push(x); }
  }
  return { speed, distance };
}

export type Arms = 'down' | 'front';
/** Centres of mass and of buoyancy (m from the crown) and forces of the fully submerged body. */
export function centres(air: number, arms: Arms, water: number) {
  const mass = PARTS.reduce((sum, p) => sum + p.share * p[arms], 0);
  const volume = TISSUE + air / 1000;
  const push = (PARTS.reduce((sum, p) => sum + ((p.share * BODY.mass) / p.density) * p[arms], 0) + (air / 1000) * LUNGS) / volume;
  const buoyancy = water * volume * STANDARD_GRAVITY;
  return { mass, push, buoyancy, arm: mass - push, moment: buoyancy * (mass - push) };
}
/** Leg float (a foam block between the thighs): distance from the crown, m. Its own weight is left out. */
export const FLOAT_AT = 1;
export interface Pose { air: number; arms: Arms; /** N upward at the feet */ kick: number; /** litres of foam between the thighs */ foam: number }
const WATER = WATERS.fresh.density;
/** Moment of weight and buoyancy when level, N m (positive sinks the legs), and the moment of the kick against it. */
export function moments({ air, arms, kick, foam }: Pose) {
  const c = centres(air, arms, WATER);
  return { still: c.moment - WATER * (foam / 1000) * STANDARD_GRAVITY * (FLOAT_AT - c.mass), kick: kick * (FEET - c.mass) };
}
/** Total moment about the centre of mass at `tilt` degrees, N m. The kick stays square to the body. */
export function sinking(pose: Pose, tilt: number) {
  const m = moments(pose);
  return m.still * Math.cos((tilt * Math.PI) / 180) - m.kick;
}
/** Angle at which the body stops turning: 0 when it stays level, 90 when it hangs upright. */
export function restTilt(pose: Pose) {
  const m = moments(pose);
  return m.still <= m.kick ? 0 : (Math.acos(m.kick / m.still) * 180) / Math.PI;
}
/** Kick at the feet that is just enough to stay level, N. */
export const levelKick = (pose: Pose) => Math.max(0, moments(pose).still) / (FEET - centres(pose.air, pose.arms, WATER).mass);
/** Tilt every 0.05 s from level. Example inertia with the water moving along, and water drag on the turning body. */
export function turn(pose: Pose, seconds: number): number[] {
  const [inertia, drag, slow] = [28, 60, 12];
  let [tilt, rate] = [0, 0];
  const out = [0];
  for (let i = 1; i <= Math.round(seconds / 0.01); i += 1) {
    rate += ((sinking(pose, (tilt * 180) / Math.PI) - drag * rate * Math.abs(rate) - slow * rate) / inertia) * 0.01;
    tilt += rate * 0.01;
    if (tilt <= 0) { tilt = 0; rate = Math.max(0, rate); }
    if (i % 5 === 0) out.push((tilt * 180) / Math.PI);
  }
  return out;
}
