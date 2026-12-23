// Ships and submarines: loading a barge, diving with ballast water, and staying upright. SI units.
// See docs/specs/2026-12-23-ship-design.md for the sources.
const GRAVITY = 9.81;
export const WATERS = { sea: { name: 'Air laut', density: 1025, color: '#0e7490' }, river: { name: 'Air tawar', density: 1000, color: '#0369a1' } } as const;
export type WaterKey = keyof typeof WATERS;

export const BARGE = { length: 20, width: 8, height: 3, mass: 80e3 };
/** Depth of the bottom of the barge below the surface, m; more than the height means that it sinks. */
export const draft = (cargo: number, density: number) => (BARGE.mass + cargo) / (density * BARGE.length * BARGE.width);
export const mostCargo = (density: number, freeboard: number) => density * BARGE.length * BARGE.width * (BARGE.height - freeboard) - BARGE.mass;

/** Example submarine: outer volume, mass with empty tanks and the most ballast water. */
export const SUB = { volume: 1000, empty: 940e3, tank: 120e3, area: 200, floor: 100, start: 50 };
export const netForce = (ballast: number, density: number) => (SUB.empty + SUB.tank * ballast - density * SUB.volume) * GRAVITY; // down positive
export const evenBallast = (density: number) => (density * SUB.volume - SUB.empty) / SUB.tank;
/** Depth every 0.5 s; water drag limits the speed and the moving water adds half of the mass. */
export function dive(ballast: number, density: number, seconds: number): number[] {
  const mass = (SUB.empty + SUB.tank * ballast) * 1.5;
  const pull = netForce(ballast, density);
  const dt = 0.05;
  let [depth, speed]: [number, number] = [SUB.start, 0];
  const out = [depth];
  for (let i = 1; i <= Math.round(seconds / dt); i += 1) {
    speed += ((pull - 0.5 * density * SUB.area * speed * Math.abs(speed)) / mass) * dt;
    depth += speed * dt;
    if (depth <= 0 || depth >= SUB.floor) {
      depth = Math.min(SUB.floor, Math.max(0, depth));
      speed = 0;
    }
    if (i % 10 === 0) out.push(depth);
  }
  return out;
}
export const waterPressure = (depth: number, density: number) => density * GRAVITY * depth;

/** Box-shaped ship: height of the metacentre above the centre of gravity, m. */
export function metacentre(width: number, deep: number, gravity: number) {
  const bm = width ** 2 / (12 * deep);
  return { bm, gm: deep / 2 + bm - gravity };
}
/** Righting arm (m) at a heel angle (rad), for straight sides that stay in the water line. */
export const arm = (gm: number, bm: number, heel: number) => Math.sin(heel) * (gm + 0.5 * bm * Math.tan(heel) ** 2);
export const rollPeriod = (width: number, gm: number) => (gm > 0 ? (2 * Math.PI * 0.4 * width) / Math.sqrt(GRAVITY * gm) : Infinity);
/** Heel angle (rad) every 0.1 s after the ship is let go; stops at 50 degrees, when it is taken as lost. */
export function roll(width: number, gm: number, bm: number, heel: number, seconds: number): number[] {
  const k2 = (0.4 * width) ** 2;
  const dt = 0.01;
  const lost = (50 * Math.PI) / 180;
  let [a, w] = [heel, 0];
  const out = [a];
  for (let i = 1; i <= Math.round(seconds / dt); i += 1) {
    w += (-(GRAVITY * arm(gm, bm, a)) / k2 - 0.12 * w) * dt;
    a += w * dt;
    if (Math.abs(a) >= lost) {
      a = Math.sign(a) * lost;
      w = 0;
    }
    if (i % 10 === 0) out.push(a);
  }
  return out;
}
