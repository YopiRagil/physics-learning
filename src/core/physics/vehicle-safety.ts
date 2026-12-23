// Crash safety: a passenger with and without a belt, the crumple zone, and the head injury criterion of a padded stop. SI units.
// Distances are example values; see docs/specs/2026-12-23-vehicle-safety-design.md.

export const G = 9.81;
export const CRASH = { crumple: 0.6, belt: 0.2, room: 0.5, dash: 0.08 }; // m

export interface CrashStep {
  car: number; // m travelled since the bumper touched the wall
  body: number; // m the passenger moved forward inside the car
  slowing: number; // m/s^2 felt by the passenger
  speed: number; // m/s of the passenger over the ground
}
/** State `t` seconds after the bumper touches the wall; before that everything moves at `v`. */
export function crash(v: number, belted: boolean, t: number): CrashStep {
  if (t < 0) return { car: v * t, body: 0, slowing: 0, speed: v };
  const slow = (v * v) / (2 * CRASH.crumple);
  const end = v / slow;
  const s = Math.min(t, end);
  const car = v * s - (slow * s * s) / 2;
  const carSpeed = v - slow * s;
  if (belted) {
    const own = (v * v) / (2 * (CRASH.crumple + CRASH.belt));
    const p = Math.min(t, v / own);
    return { car, body: v * p - (own * p * p) / 2 - car, slowing: t < v / own ? own : 0, speed: v - own * p };
  }
  const hit = Math.sqrt((2 * CRASH.room) / slow); // the car is still braking when the passenger reaches the dashboard
  if (t < hit) return { car, body: (slow * t * t) / 2, slowing: 0, speed: v };
  const into = slow * hit; // speed relative to the car
  const stop = (into * into) / (2 * CRASH.dash);
  const p = Math.min(t - hit, into / stop);
  const moving = t - hit < into / stop;
  return { car, body: CRASH.room + into * p - (stop * p * p) / 2, slowing: moving ? stop + (t < end ? slow : 0) : 0, speed: carSpeed + into - stop * p };
}
/** Speed at which an unbelted passenger meets the dashboard, m/s. */
export const dashSpeed = (v: number) => v * Math.sqrt(CRASH.room / CRASH.crumple);
/** Height of a fall that ends at the same speed. */
export const fallHeight = (v: number) => (v * v) / (2 * G);

/** Steady stop over `distance` metres. */
export function steadyStop(v: number, distance: number, mass: number) {
  const slowing = (v * v) / (2 * distance);
  return { slowing, time: v / slowing, force: mass * slowing };
}

export const HEAD = { mass: 4.5, hard: 5e5, vent: 0.3 }; // kg, N/m of the wheel behind the padding, share of the push left while it springs back
export interface HeadStep {
  t: number;
  x: number; // m into the padding
  a: number; // m/s^2
}
/** Head pressed into padding of a given stiffness (N/m) and thickness (m), with a hard wheel behind it. */
export function headStop(v: number, stiffness: number, thickness: number): HeadStep[] {
  const dt = 2e-5;
  let [x, speed] = [0, v];
  const steps: HeadStep[] = [];
  for (let n = 0; n < 20000; n += 1) {
    const hard = Math.max(0, x - thickness) * HEAD.hard;
    const a = ((Math.min(x, thickness) * stiffness + hard) * (speed > 0 ? 1 : HEAD.vent)) / HEAD.mass;
    if (n % 10 === 0) steps.push({ t: n * dt, x: Math.max(0, x), a });
    speed -= a * dt;
    x += speed * dt;
    if (x <= 0) break;
  }
  steps.push({ t: steps[steps.length - 1].t + 2e-4, x: 0, a: 0 });
  return steps;
}
/** Head injury criterion with a window of at most 15 ms; acceleration in g, steps of 0.2 ms. */
export function hic(steps: HeadStep[]): number {
  const dt = 2e-4;
  const sum = [0];
  for (let i = 1; i < steps.length; i += 1) sum.push(sum[i - 1] + ((steps[i].a + steps[i - 1].a) / 2 / G) * dt);
  let best = 0;
  for (let i = 0; i < sum.length; i += 1)
    for (let k = 1; k <= 75 && i + k < sum.length; k += 1) {
      const window = k * dt;
      best = Math.max(best, window * ((sum[i + k] - sum[i]) / window) ** 2.5);
    }
  return best;
}
