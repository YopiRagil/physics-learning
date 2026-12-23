// Electromagnets: a coil on an iron rod, the bell that switches itself off and on, and a lifting magnet with an air gap. SI units.
// Sizes are example values; see docs/specs/2026-12-23-electromagnet-design.md.

const MU0 = 1.25663706e-6;
export const SATURATION = 1.6; // T
const G = 9.81;

export const ROD = { length: 0.1, diameter: 0.008, permeability: 1000 };
/** Demagnetising factor along the axis of a long ellipsoid, `ratio` = length over diameter. */
export function demagnetising(ratio: number): number {
  const root = Math.sqrt(ratio * ratio - 1);
  return ((ratio / root) * Math.log(ratio + root) - 1) / (ratio * ratio - 1);
}
/** How many times the iron rod raises the field of the bare coil, before saturation. */
export const GAIN = ROD.permeability / (1 + demagnetising(ROD.length / ROD.diameter) * (ROD.permeability - 1));

/** Field in the middle of the rod; the sign follows the current. */
export function rodField(turns: number, current: number, iron: boolean): number {
  const bare = (MU0 * turns * current) / ROD.length;
  return iron ? SATURATION * Math.tanh((GAIN * bare) / SATURATION) : bare;
}
/** Field on the axis at a distance from the middle, with the rod as a small dipole. */
export function fieldAt(field: number, distance: number): number {
  const volume = (Math.PI * ROD.diameter ** 2 * ROD.length) / 4;
  return (field * volume) / (2 * Math.PI * distance ** 3);
}
export const EARTH_FIELD = 40e-6; // T, horizontal part

export const BELL = { mass: 0.005, reach: 0.003, gong: 0.002, contact: 0.0005, preload: 0.001, resistance: 8, inductance: 0.02, fade: 0.001, pull: 5e-5, rest: 0.0005 };
export interface BellStep {
  t: number;
  x: number; // m towards the magnet
  current: number;
  closed: boolean;
  hits: number;
}
/** Armature on a spring; it opens its own contact as it moves. One stored step is 0.2 ms. */
export function bell(volts: number, spring: number, seconds: number): BellStep[] {
  const dt = 2e-5;
  let [x, v, i, hits] = [0, 0, 0, 0];
  const steps: BellStep[] = [];
  for (let n = 0; n * dt <= seconds; n += 1) {
    const closed = x < BELL.contact;
    if (n % 10 === 0) steps.push({ t: n * dt, x, current: i, closed, hits });
    i += closed ? ((volts - BELL.resistance * i) / BELL.inductance) * dt : (-i / BELL.fade) * dt;
    const force = (BELL.pull * i * i) / (BELL.reach - x + BELL.rest) ** 2 - spring * (x + BELL.preload);
    v += (force / BELL.mass) * dt;
    x += v * dt;
    if (x > BELL.gong) {
      if (v > 0.02) hits += 1;
      x = BELL.gong;
      v *= -0.5;
    }
    if (x < 0) {
      x = 0;
      v *= -0.2;
    }
  }
  return steps;
}
/** Strokes per second, from the second half of a run. */
export function strokes(steps: BellStep[]): number {
  const late = steps.filter((step, i) => i > steps.length / 2 && step.hits > steps[i - 1].hits);
  if (late.length < 2) return 0;
  const [first, last] = [late[0], late[late.length - 1]];
  return (last.hits - first.hits) / (last.t - first.t);
}

export const LIFT = { turns: 500, pole: 0.01, path: 0.5, permeability: 2000 };
/** Lifting magnet with two poles; `gap` in m is the paint, rust or air between each pole and the load. */
export function lifting(current: number, gap: number) {
  const free = (MU0 * LIFT.turns * current) / (2 * gap + LIFT.path / LIFT.permeability);
  const field = Math.min(SATURATION, free);
  const force = (field * field * LIFT.pole) / MU0; // B^2 A / (2 mu0) on each of the two poles
  return { field, saturated: free > SATURATION, force, mass: force / G };
}
