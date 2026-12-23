// Apparent weight: a lift, an aircraft on a parabola, and a spinning station. SI units.
// See docs/specs/2026-12-23-apparent-weight-design.md.

export const G = 9.81;
export type Trip = 'up' | 'down' | 'fall';
export const PHASE = 3; // s for speeding up, steady motion and slowing down

/** Lift trip that starts at rest; `a` is the size of the acceleration, a fall uses g and has no steady part. */
export function lift(trip: Trip, a: number, t: number) {
  const size = trip === 'fall' ? G : a;
  const sign = trip === 'up' ? 1 : -1;
  const steady = trip === 'fall' ? 0 : PHASE;
  const top = size * PHASE;
  const s1 = Math.min(t, PHASE);
  const s2 = Math.max(0, Math.min(t - PHASE, steady));
  const s3 = Math.max(0, Math.min(t - PHASE - steady, PHASE));
  const path = (size * s1 * s1) / 2 + top * s2 + top * s3 - (size * s3 * s3) / 2;
  const acceleration = t < PHASE ? sign * size : t < PHASE + steady || t >= 2 * PHASE + steady ? 0 : -sign * size;
  return { y: sign * path, v: sign * (size * s1 - size * s3), a: acceleration };
}
export const tripTime = (trip: Trip) => (trip === 'fall' ? 2 : 3) * PHASE;
export const tripLength = (trip: Trip, a: number) => (trip === 'fall' ? G * PHASE ** 2 : 2 * a * PHASE ** 2);

export interface FlightStep {
  t: number;
  x: number;
  y: number;
  v: number;
  angle: number; // rad above the horizon
  load: number; // times g, felt on the floor
}
/** Level flight, pull up at `load` g, free flight until the nose points as far down, pull out. Engines only balance the drag. */
export function parabola(speed: number, angleDeg: number, load: number): { steps: FlightStep[]; from: number; to: number } {
  const dt = 0.02;
  const goal = (angleDeg * Math.PI) / 180;
  let [x, y, v, angle, t] = [0, 0, speed, 0, 0];
  const steps: FlightStep[] = [];
  let [from, to, level, stage] = [0, 0, 0, 0];
  for (let n = 0; n < 20000; n += 1) {
    if (stage === 0 && t >= 3) stage = 1;
    if (stage === 1 && angle >= goal) [stage, from] = [2, t];
    if (stage === 2 && angle <= -goal) [stage, to] = [3, t];
    if (stage === 3 && angle >= 0) [stage, angle, level] = [4, 0, t];
    if (stage === 4 && t > level + 3) break;
    const n0 = stage === 0 || stage === 4 ? 1 : stage === 2 ? 0 : load;
    if (n % 5 === 0) steps.push({ t, x, y, v, angle, load: n0 });
    const [s, c] = [Math.sin(angle), Math.cos(angle)];
    x += v * c * dt;
    y += v * s * dt;
    if (stage !== 0 && stage !== 4) {
      angle += (((n0 - c) * G) / v) * dt;
      v -= G * s * dt;
    }
    t += dt;
  }
  return { steps, from, to };
}
export const spinOf = (rpm: number) => (rpm * 2 * Math.PI) / 60;
/** Apparent gravity on the floor when walking at `walk` m/s along the spin. */
export const floorGravity = (radius: number, rpm: number, walk = 0) => (spinOf(rpm) * radius + walk) ** 2 / radius;
/** A ball let go at `height` above the floor: place along the floor (behind the spin is negative) and height over time. */
export function drop(radius: number, rpm: number, height: number) {
  const start = radius - height;
  const turn = Math.sqrt(radius * radius - start * start) / start; // rad the station turns before it lands
  const steps = Array.from({ length: 41 }, (_, i) => {
    const s = (turn * i) / 40;
    return { along: radius * (Math.atan(s) - s), height: radius - start * Math.hypot(1, s) };
  });
  return { steps, time: turn / spinOf(rpm), miss: steps[40].along };
}
