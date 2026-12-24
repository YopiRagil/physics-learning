// Shared colours, the pool and the swimmer for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { skin: '#d6a37a', suit: '#7c3aed', cap: '#fbbf24', water: '#0ea5e9', tile: '#155e75', wall: '#164e63', rope: '#f87171', push: '#4ade80', drag: '#fb923c', weight: '#f87171', lift: '#38bdf8', foam: '#f472b6', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

export interface Look {
  /** picture point of the body axis at `at` metres from the crown */
  origin: Vec3;
  at: number;
  /** degrees, legs down */
  tilt: number;
  /** px per metre */
  scale: number;
  /** arm angles in rad: 0 stretched forward, -pi/2 straight down, pi or -pi along the body */
  arms: [number, number];
  /** leg swing in m at the feet */
  kick: number;
  foam?: number;
  bias?: number;
}

/** Draws the swimmer, head toward +x. Returns the picture point `down` metres from the crown, `up` metres above the axis and `z` px aside. */
export function drawSwimmer(view: View3d, look: Look) {
  const a = (look.tilt * Math.PI) / 180;
  const [cos, sin, k, b] = [Math.cos(a), Math.sin(a), look.scale, look.bias ?? 0];
  const on = (down: number, up = 0, z = 0): Vec3 => {
    const along = (look.at - down) * k;
    return [look.origin[0] + along * cos - up * k * sin, look.origin[1] + along * sin + up * k * cos, look.origin[2] + z];
  };
  const wide = k / 52;
  const hands: Vec3[] = [];
  look.arms.forEach((angle, i) => {
    const z = (i === 0 ? 1 : -1) * 9 * wide;
    const lift = angle > 0.2 && angle < 2.9 ? 0.1 : 0; // a bent elbow above the water
    const elbow = on(0.33 - 0.29 * Math.cos(angle), 0.29 * Math.sin(angle) + lift, z);
    const hand = on(0.33 - 0.6 * Math.cos(angle), 0.6 * Math.sin(angle), z);
    view.line([on(0.33, 0, z * 0.8), elbow, hand], COLORS.skin, 5 * wide, { bias: b + (i === 0 ? 12 : -12) });
    hands.push(hand);
  });
  [1, -1].forEach((side) => {
    const swing = side * look.kick;
    const z = side * 4.5 * wide;
    view.line([on(0.88, 0, z), on(1.25, swing * 0.35, z), on(1.62, swing, z), on(1.74, swing * 1.1 - 0.02, z)], COLORS.skin, 6 * wide, { bias: b + side * 4 });
  });
  view.line([on(0.34), on(0.72)], COLORS.skin, 15 * wide, { bias: b });
  view.line([on(0.7), on(0.86)], COLORS.suit, 14.5 * wide, { bias: b + 1 });
  if (look.foam) view.line([on(1, 0, -4), on(1.12, 0, 4)], COLORS.foam, (5 + 3 * look.foam) * wide, { bias: b + 8 });
  view.ball(on(0.12, 0.02), 6.5 * wide, COLORS.cap, { bias: b + 3 });
  return { on, hands };
}

/** Pool with tiles that slide back by `run` px. The surface lies at y = 0. */
export function drawPool(view: View3d, floor: number, run: number, time: number, lanes = false): void {
  const [w, d] = [98, 44];
  view.face([[-w, floor, -d], [w, floor, -d], [w, floor, d], [-w, floor, d]], COLORS.tile, { bias: -700 });
  view.face([[-w, floor, -d], [w, floor, -d], [w, 6, -d], [-w, 6, -d]], COLORS.wall, { bias: -690 });
  for (let i = 0; i < 8; i += 1) {
    const x = w - ((run + i * 24.5) % (2 * w));
    view.line([[x, 6, -d], [x, floor, -d], [x, floor, d]], '#0e7490', 1, { bias: -650 });
  }
  for (const z of [-d / 3, d / 3]) view.line([[-w, floor, z], [w, floor, z]], '#0e7490', 1, { bias: -650 });
  view.face([[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d]], COLORS.water, { bias: 200, opacity: 0.17 });
  for (let i = 0; i < 9; i += 1) {
    const z = -d + 5 + ((i * 37) % 80);
    const x = w - ((run + i * 53) % (2 * w));
    const path: Vec3[] = [0, 1, 2, 3, 4].map((n) => [Math.max(-w, x - n * 4), Math.sin(n * 1.6 + time * 3 + i), z]);
    view.line(path, '#e0f2fe', 1.1, { bias: 210, opacity: 0.7 });
  }
  if (lanes) for (let i = 0; i < 20; i += 1) view.ball([-w + 5 + i * 9.8, 0, 0], 2, i % 2 ? '#f8fafc' : COLORS.rope, { bias: 205 });
}
