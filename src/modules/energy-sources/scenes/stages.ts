// Small solid models for the steps of an energy chain. Shapes and sizes are only illustrations.
import { shade, type PaintOptions, type Vec3, type View3d } from '../../../core/view3d';

const add = (p: Vec3, q: Vec3, k = 1): Vec3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];

/** Unit vector from `from` to `to` and two directions across it. */
function frame(from: Vec3, to: Vec3): [Vec3, Vec3, Vec3] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1;
  const a: Vec3 = [(to[0] - from[0]) / length, (to[1] - from[1]) / length, (to[2] - from[2]) / length];
  const flat = Math.hypot(a[0], a[2]);
  const u: Vec3 = flat < 1e-6 ? [1, 0, 0] : [-a[2] / flat, 0, a[0] / flat];
  return [a, u, [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]]];
}

/** Round solid bar between two points; only the sides facing the camera are drawn, all at the depth of its middle. */
export function drum(view: View3d, from: Vec3, to: Vec3, radius: number, color: string, { bias = 0, opacity }: PaintOptions = {}): void {
  const [axis, u, w] = frame(from, to);
  const depth = (p: Vec3) => view.at(p).depth;
  const middle = depth([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]);
  const facing = (d: Vec3) => depth(d) - depth([0, 0, 0]);
  const paint = (corners: Vec3[], light: number, extra: number) => {
    const own = corners.reduce((sum, p) => sum + depth(p), 0) / corners.length;
    view.face(corners, shade(color, light), { bias: middle - own + bias + extra, opacity });
  };
  const parts = 16;
  const out = (i: number): Vec3 => add(add([0, 0, 0], u, Math.cos((2 * Math.PI * i) / parts)), w, Math.sin((2 * Math.PI * i) / parts));
  for (let i = 0; i < parts; i += 1) {
    const normal = out(i + 0.5);
    if (facing(normal) < 0) continue;
    const [p, q] = [out(i), out(i + 1)];
    paint([add(from, p, radius), add(from, q, radius), add(to, q, radius), add(to, p, radius)], 0.55 + 0.25 * facing(normal) + 0.35 * Math.max(0, normal[1]), 0);
  }
  const near = facing(axis) > 0 ? to : from;
  paint(Array.from({ length: parts }, (_, i) => add(near, out(i), radius)), 0.75, 0.01);
}

export type Stage =
  | 'sun' | 'panel' | 'wind' | 'rotor' | 'reservoir' | 'falling' | 'wheel' | 'generator' | 'steamSet' | 'lamp'
  | 'earth' | 'steam' | 'coal' | 'fire' | 'gas' | 'rods' | 'fission';

const METAL = '#94a3b8';
const DARK = '#475569';
const WATER = '#38bdf8';

/** Direction of the wind in the pictures: from the front left into the scene; the rotor stands across it. */
const WIND: Vec3 = [0.6, 0, -0.8];
const ACROSS: Vec3 = [0.8, 0, 0.6];

/** Draws one step on the ground around x, about 60 px wide and up to 80 px high, at `time` seconds. */
export function drawStage(view: View3d, stage: Stage, x: number, time: number): void {
  const at = (dx: number, dy: number, dz = 0): Vec3 => [x + dx, dy, dz];
  const run = (i: number, count: number, pace: number) => (time * pace + i / count) % 1;
  if (stage === 'sun') {
    view.ball(at(-8, 74), 16, '#facc15');
    for (let i = 0; i < 6; i += 1) {
      const way = 22 + 40 * run(i % 2, 2, 0.4);
      const angle = -0.35 - i * 0.24;
      const p = (r: number) => at(-8 + r * Math.cos(angle), 74 + r * Math.sin(angle));
      view.line([p(way), p(way + 9)], '#facc15', 2.4);
    }
  } else if (stage === 'panel') {
    view.cylinder(at(4, 0), 3, 30, METAL);
    view.box(at(4, 36), [64, 4, 44], '#1d4ed8', { turn: 0.55, bias: 10 });
    const p = (a: number, b: number): Vec3 => at(4 + a * Math.cos(0.55) - 2.3 * Math.sin(0.55), 36 + a * Math.sin(0.55) + 2.3 * Math.cos(0.55), b);
    for (const a of [-16, 0, 16]) view.line([p(a, -22), p(a, 22)], '#93c5fd', 1, { bias: 20 });
    view.line([p(-32, 0), p(32, 0)], '#93c5fd', 1, { bias: 20 });
  } else if (stage === 'wind') {
    for (let i = 0; i < 12; i += 1) {
      const way = 90 * run((i * 7) % 12, 12, 0.5) - 53;
      const side = ((i * 5) % 7) * 7 - 21;
      const p = (r: number): Vec3 => at(WIND[0] * r + ACROSS[0] * side * 0.6, 16 + 5 * i, WIND[2] * r + ACROSS[2] * side * 0.6);
      view.line([p(way), p(way + 16)], WATER, 2.2);
    }
  } else if (stage === 'rotor') {
    view.cylinder(at(0, 0), 3, 56, '#e2e8f0', { bias: -20 });
    for (let i = 0; i < 3; i += 1) {
      const turn = time * 1.8 + (2 * Math.PI * i) / 3;
      const p = (r: number, off: number): Vec3 => {
        const [across, up] = [r * Math.sin(turn) + off * Math.cos(turn), r * Math.cos(turn) - off * Math.sin(turn)];
        return at(ACROSS[0] * across - WIND[0] * 5, 56 + up, ACROSS[2] * across - WIND[2] * 5);
      };
      view.face([p(0, -2.5), p(9, -4), p(36, 0), p(9, 2), p(0, 2.5)], '#e2e8f0', { bias: 10, stroke: METAL });
    }
    view.ball(at(-3, 56, 4), 4.5, '#f8fafc', { bias: 20 });
  } else if (stage === 'reservoir') {
    view.box(at(-8, 27), [46, 54, 44], WATER, { bias: -10 });
    view.prism([[x + 15, 0], [x + 34, 0], [x + 21, 62], [x + 15, 62]], 0, 50, METAL);
  } else if (stage === 'falling') {
    drum(view, at(-28, 58), at(28, 10), 8, '#475569', { opacity: 0.55 });
    for (let i = 0; i < 6; i += 1) {
      const s = run(i, 6, 0.5) ** 1.5; // the water speeds up on the way down
      view.ball(at(-28 + 56 * s, 58 - 48 * s), 5, WATER, { bias: 20 });
    }
  } else if (stage === 'wheel') {
    for (const z of [-13, 13]) view.box(at(0, 14, z), [8, 28, 4], DARK);
    view.wheel(at(0, 32), 27, 16, WATER, { turn: -time * 2 });
  } else if (stage === 'generator') {
    view.box(at(0, 5), [56, 10, 32], DARK, { bias: -10 });
    drum(view, at(-34, 26), at(30, 26), 4, '#e2e8f0', { bias: -5 });
    drum(view, at(-20, 26), at(22, 26), 17, '#f59e0b');
    view.box(at(4, 46), [14, 8, 12], DARK, { bias: 10 });
  } else if (stage === 'steamSet') {
    view.box(at(0, 5), [68, 10, 32], DARK, { bias: -30 });
    [9, 13, 17].forEach((radius, i) => drum(view, at(-32 + 9 * i, 27), at(-26 + 9 * i, 27), radius, METAL, { bias: i }));
    drum(view, at(-8, 27), at(4, 27), 4, '#e2e8f0');
    drum(view, at(4, 27), at(32, 27), 15, '#f59e0b', { bias: 5 });
  } else if (stage === 'lamp') {
    view.cylinder(at(0, 0), 15, 5, DARK);
    view.cylinder(at(0, 5), 5, 26, METAL, { bias: 1 });
    view.ball(at(0, 48), 19, '#fde047', { bias: 2 });
  } else if (stage === 'earth') {
    ['#dc2626', '#9a3412', '#57534e'].forEach((color, i) => view.box(at(0, 9 + 18 * i), [58, 18, 44], color, { bias: i }));
    for (let i = 0; i < 4; i += 1) {
      const up = 8 + 40 * run(i, 4, 0.35);
      view.line([at(-21 + 14 * i, up, 22.5), at(-21 + 14 * i, up + 8, 22.5)], '#fbbf24', 2.6, { bias: 60 });
    }
  } else if (stage === 'steam') {
    view.cylinder(at(0, 0), 20, 26, METAL);
    view.cylinder(at(0, 26), 7, 8, DARK, { bias: 5 });
    for (let i = 0; i < 7; i += 1) {
      const s = run(i, 7, 0.35);
      view.ball(at(9 * Math.sin(i * 2.4 + s * 3), 36 + 42 * s, 5 * Math.cos(i * 1.7)), 4 + 5 * s, '#e2e8f0', { opacity: 0.85 - 0.6 * s, bias: 10 });
    }
  } else if (stage === 'coal') {
    view.box(at(0, 4), [62, 8, 40], '#78350f', { bias: -20 });
    const heap: [number, number, number][] = [[-20, 14, 8], [-7, 14, 12], [7, 14, 12], [20, 14, 8], [-13, 14, -8], [0, 14, -8], [13, 14, -8], [-12, 25, 3], [1, 26, 5], [13, 25, 3], [0, 36, 1]];
    for (const [dx, dy, dz] of heap) view.ball(at(dx, dy, dz), 8, '#3f3f46');
  } else if (stage === 'fire') {
    view.box(at(0, 5), [54, 10, 34], DARK, { bias: -20 });
    for (let i = 0; i < 5; i += 1) {
      const high = 34 + 9 * Math.sin(time * 7 + i * 2.1) + (i === 2 ? 16 : 0);
      const dx = x - 20 + 10 * i;
      view.prism([[dx - 9, 10], [dx + 9, 10], [dx + 2, 10 + high]], (i % 2) * 8 - 4, 8, i % 2 === 0 ? '#f97316' : '#facc15');
    }
  } else if (stage === 'gas') {
    for (const [dx, dz] of [[-15, 9], [15, 9], [-15, -9], [15, -9]]) view.line([at(dx, 0, dz), at(dx * 0.8, 24, dz * 0.8)], DARK, 4);
    view.ball(at(0, 38), 25, '#cbd5e1');
    drum(view, at(23, 34), at(34, 34), 4, METAL, { bias: -5 });
  } else if (stage === 'rods') {
    view.box(at(0, 4), [56, 8, 40], DARK, { bias: -20 });
    for (const [dx, dz] of [[-10, -10], [10, -10], [-20, 8], [0, 8], [20, 8]]) view.cylinder(at(dx, 8, dz), 5, 44, '#84cc16');
  } else {
    // a nucleus splits into two parts and a few neutrons
    const s = run(0, 1, 0.45);
    const apart = 26 * Math.max(0, (s - 0.35) / 0.65);
    if (apart === 0) view.ball(at(0, 42), 17, '#84cc16');
    else {
      view.ball(at(-7 - apart * 0.75, 42 + apart * 0.2), 12, '#f97316');
      view.ball(at(7 + apart * 0.75, 42 - apart * 0.2), 11, '#facc15');
      for (const angle of [0.9, 1.7, -1.4]) view.ball(at(apart * 1.2 * Math.cos(angle), 42 + apart * 1.2 * Math.sin(angle), 8), 3, '#e2e8f0');
    }
  }
}
