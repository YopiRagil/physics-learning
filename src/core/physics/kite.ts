// Forces and torques on a single-line diamond kite in SI units (m, kg, s, N, Pa). Lift and drag follow the flat-plate model of the
// NASA Glenn "Beginner's Guide" kite pages: C_L0 = 2 pi a, C_L = C_L0 / (1 + C_L0 / (pi AR)), C_D = 1.28 sin a + C_L^2 / (0.7 pi AR).
// NASA states it for low angles of attack; here it is used up to MAX_ANGLE as a first estimate. The torque about the bridle knot is
// also NASA's. The line has no weight or drag. Pure functions, no DOM access.

import { SEA_LEVEL_DENSITY } from './aerodynamics';
import { STANDARD_GRAVITY } from './constants';

/** Wing span divided by height of the example diamond. */
export const SPAN_RATIO = 0.8;
/** Aspect ratio span^2 / area of that diamond (area = span * height / 2). */
export const ASPECT_RATIO = 2 * SPAN_RATIO;
/** Distance of the cross spar from the nose, as a fraction of the height (example shape). */
export const SPAR = 0.3;
/** Centre of pressure from the nose (fraction of height): quarter chord of every strip, averaged over the area = spar / 3 + 1 / 6. */
export const PRESSURE_CENTRE = SPAR / 3 + 1 / 6;
/** Centre of gravity of a uniform diamond from the nose (fraction of height) = (1 + spar) / 3. */
export const GRAVITY_CENTRE = (1 + SPAR) / 3;
/** Distance of the bridle knot in front of the sail, fraction of the height (example). */
export const KNOT_DEPTH = 0.2;
/** Largest angle of attack used with this model, degrees. */
export const MAX_ANGLE = 40;
/** Tail ribbon: mass per metre (kg/m) and drag area per metre (m^2/m). Example values. */
export const TAIL = { mass: 0.005, dragArea: 0.01 };

const rad = (degrees: number) => (degrees * Math.PI) / 180;

export interface Forces { lift: number; drag: number; weight: number }

/** Lift and drag coefficients of the flat kite at angle of attack `angle` (degrees). */
export function coefficients(angle: number): { lift: number; drag: number } {
  const flat = 2 * Math.PI * rad(angle);
  const lift = flat / (1 + flat / (Math.PI * ASPECT_RATIO));
  return { lift, drag: 1.28 * Math.sin(rad(angle)) + lift ** 2 / (0.7 * Math.PI * ASPECT_RATIO) };
}

/** Lift, drag and weight, N, for air speed `air` (m/s), sail area (m^2), mass (kg) and angle of attack (degrees). */
export function kiteForces(air: number, area: number, mass: number, angle: number): Forces {
  const push = 0.5 * SEA_LEVEL_DENSITY * air * air * area;
  const c = coefficients(angle);
  return { lift: push * c.lift, drag: push * c.drag, weight: mass * STANDARD_GRAVITY };
}

/** Air speed where the lift equals the weight, m/s. */
export const minimumWind = (area: number, mass: number, angle: number) =>
  Math.sqrt((2 * mass * STANDARD_GRAVITY) / (SEA_LEVEL_DENSITY * area * coefficients(angle).lift));

/** Line at the kite: its angle above the horizontal (degrees) and its tension (N). Null when the lift does not exceed the weight. */
export function lineBalance({ lift, drag, weight }: Forces): { angle: number; tension: number } | null {
  if (lift <= weight) return null;
  return { angle: (Math.atan2(lift - weight, drag) * 180) / Math.PI, tension: Math.hypot(lift - weight, drag) };
}

/** Height of the diamond, m, from its area. */
export const kiteHeight = (area: number) => Math.sqrt((2 * area) / SPAN_RATIO);

export interface Design { air: number; area: number; mass: number; /** knot from the nose, fraction of the height */ knot: number; /** m */ tail: number }

/** Torque about the bridle knot, N m; positive turns the nose up and increases the angle of attack. */
export function pitchTorque(d: Design, angle: number): number {
  const h = kiteHeight(d.area);
  const f = kiteForces(d.air, d.area, d.mass, angle);
  const sin = Math.sin(rad(angle));
  const cos = Math.cos(rad(angle));
  const depth = KNOT_DEPTH * h;
  // a force (right, up) that acts `behind` metres from the foot of the knot toward the tail end of the sail
  const turn = (right: number, up: number, behind: number) => -(up * cos + right * sin) * behind + (right * cos - up * sin) * depth;
  const ribbon = 0.5 * SEA_LEVEL_DENSITY * d.air * d.air * TAIL.dragArea * d.tail;
  return turn(f.drag, f.lift, (PRESSURE_CENTRE - d.knot) * h) + turn(0, -f.weight, (GRAVITY_CENTRE - d.knot) * h)
    + turn(ribbon, -TAIL.mass * d.tail * STANDARD_GRAVITY, (1 - d.knot) * h);
}

/** First angle of attack (degrees) where the torque goes from positive to negative, or null when there is none below MAX_ANGLE. */
export function trimAngle(d: Design): number | null {
  const step = 0.25;
  for (let a = 0; a < MAX_ANGLE; a += step) {
    if (pitchTorque(d, a) <= 0 || pitchTorque(d, a + step) > 0) continue;
    let low = a;
    let high = a + step;
    for (let i = 0; i < 30; i += 1) {
      const middle = (low + high) / 2;
      if (pitchTorque(d, middle) > 0) low = middle;
      else high = middle;
    }
    return low;
  }
  return null;
}

/** Angle of attack (degrees) every `step` seconds after a gust leaves the kite at `start`. The damping is an example value. */
export function settle(d: Design, start: number, step: number, count: number): number[] {
  const h = kiteHeight(d.area);
  const inertia = d.mass * h * h * ((1 - SPAR + SPAR ** 2) / 18 + (GRAVITY_CENTRE - d.knot) ** 2 + KNOT_DEPTH ** 2) + TAIL.mass * d.tail * h * h * ((1 - d.knot) ** 2 + KNOT_DEPTH ** 2);
  const damping = 0.5 * SEA_LEVEL_DENSITY * d.air * d.area * h * h * 0.15;
  const inner = 20;
  const dt = step / inner;
  const list = [start];
  let angle = rad(start);
  let rate = 0;
  for (let i = 0; i < count; i += 1) {
    for (let j = 0; j < inner; j += 1) {
      rate += ((pitchTorque(d, (angle * 180) / Math.PI) - damping * rate) / inertia) * dt;
      angle += rate * dt;
      if (angle < 0 || angle > rad(MAX_ANGLE)) {
        angle = Math.min(Math.max(angle, 0), rad(MAX_ANGLE));
        rate = 0;
      }
    }
    list.push((angle * 180) / Math.PI);
  }
  return list;
}
