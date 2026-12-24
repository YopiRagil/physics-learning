// Shared colours and drawings for these scenes: bows that really bend, arrows and a target face.
import type { BowKind } from '../../../core/physics/archery';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { stored: '#fb923c', motion: '#4ade80', lost: '#f87171', force: '#fb923c', wood: '#b45309', riser: '#64748b', limb: '#38bdf8', string: '#e2e8f0', cable: '#94a3b8', arrow: '#fde047', skin: '#fdba74', shirt: '#38bdf8', trousers: '#6366f1', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

const BRACE = 0.18; // m between the grip and the resting string

/** Archer's target face that looks towards -x, on a stand. */
export function drawTarget(view: View3d, x: number, y: number, radius: number, ground: number): void {
  const ring = (r: number, dx: number): Vec3[] => Array.from({ length: 32 }, (_, i) => [x + dx, y + r * Math.cos((i * Math.PI) / 16), r * Math.sin((i * Math.PI) / 16)]);
  for (const z of [-0.6, 0.6]) view.line([[x + 6, y, z * radius], [x + 14, ground, z * radius]], COLORS.wood, 4, { bias: -300 });
  view.face(ring(radius * 1.08, 6), '#92400e', { bias: -280 });
  view.face(ring(radius * 1.08, 1), '#d6a76a', { bias: -270 });
  ['#f8fafc', '#1e293b', '#0ea5e9', '#ef4444', '#facc15'].forEach((color, i) => view.face(ring(radius * (1 - i * 0.2), 0), color, { bias: -260 + i }));
}

/** Arrow with its tail (nock) at `nock`, pointing along the angle `tilt` (rad, up is positive). */
export function drawArrow(view: View3d, nock: Vec3, length: number, tilt = 0, bias = 90, width = 2.4): void {
  const on = (s: number, up = 0, z = 0): Vec3 => [nock[0] + s * Math.cos(tilt) - up * Math.sin(tilt), nock[1] + s * Math.sin(tilt) + up * Math.cos(tilt), nock[2] + z];
  view.line([on(0), on(length)], COLORS.arrow, width, { bias });
  const w = width * 1.7;
  view.face([on(length + 5), on(length - 2, w / 2), on(length - 2, -w / 2)], '#cbd5e1', { bias: bias + 1 });
  view.face([on(2), on(5, w), on(13, w), on(16)], '#f472b6', { bias: bias + 1 });
  view.face([on(2), on(5, -w), on(13, -w), on(16)], '#f472b6', { bias: bias + 1 });
  view.face([on(2), on(5, 0, w), on(13, 0, w), on(16)], '#fb7185', { bias: bias + 1 });
}

const curve = (a: Vec3, b: Vec3, c: Vec3, count = 10): Vec3[] =>
  Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    const mix = (k: 0 | 1 | 2) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k];
    return [mix(0), mix(1), mix(2)];
  });

/** A flat limb: a strip with some width along z. */
function limb(view: View3d, path: Vec3[], color: string, width: number, bias: number): void {
  for (let i = 0; i + 1 < path.length; i += 1) {
    const [a, b] = [path[i], path[i + 1]];
    view.face([[a[0], a[1], -width], [b[0], b[1], -width], [b[0], b[1], width], [a[0], a[1], width]], color, { bias });
  }
  view.line(path, color, 3.4, { bias: bias + 1 });
}

export interface BowDrawing {
  kind: BowKind;
  /** Position of the grip, px. */
  x: number;
  y: number;
  /** Pixels per metre. */
  scale: number;
  /** How far the string is pulled now, m. */
  draw: number;
  /** Full draw, m; the wheels of a compound bow have turned completely there. */
  full: number;
}

/** Bow in the xy plane that shoots towards +x. Returns the nocking point on the string. */
export function drawBow(view: View3d, { kind, x, y, scale, draw, full }: BowDrawing): Vec3 {
  const nock: Vec3 = [x - (BRACE + draw) * scale, y, 0];
  if (kind === 'compound') {
    const u = Math.min(1, draw / full);
    const [reach, back] = [0.52 * scale, (0.02 + 0.05 * u) * scale];
    const r = 0.065 * scale;
    const turn = u * 3.6;
    for (const s of [1, -1]) {
      const axle: Vec3 = [x - back - 0.06 * scale, y + s * (reach - 0.03 * u * scale), 0];
      limb(view, curve([x + 0.05 * scale, y + s * 0.3 * scale, 0], [x + 0.06 * scale, y + s * 0.44 * scale, 0], axle), COLORS.limb, 4, 10);
      // the wheel sits off its axle, so its lever arm changes while it turns
      const angle = s * (turn - 0.6);
      const middle: Vec3 = [axle[0] + 0.45 * r * Math.cos(angle), axle[1] + 0.45 * r * Math.sin(angle), 0];
      view.wheel(middle, r, 5, '#a78bfa', { turn: angle, bias: 40 });
      view.ball(axle, 2.6, '#f8fafc', { bias: 60 });
      view.line([[middle[0] - r * (0.35 + 0.6 * u), middle[1] + s * r * (0.94 - 0.2 * u), 3], nock], COLORS.string, 1.6, { bias: 70 });
      view.line([[axle[0] + 0.35 * r, axle[1], -5], [axle[0] + 0.1 * r, 2 * y - axle[1], -5]], COLORS.cable, 1.2, { bias: -20 });
    }
    view.line([[x + 0.05 * scale, y + 0.3 * scale, 0], [x, y + 0.1 * scale, 0], [x, y - 0.1 * scale, 0], [x + 0.05 * scale, y - 0.3 * scale, 0]], COLORS.riser, 8, { bias: 20 });
    return nock;
  }
  const size = 0.8 * scale;
  const rest = Math.asin((BRACE * scale) / size);
  const half = size * Math.cos(rest); // length of half the string
  // turn the tips back until the string, which does not stretch, just reaches them
  let [low, high] = [0, 1.5];
  for (let i = 0; i < 30; i += 1) {
    const mid = (low + high) / 2;
    if (Math.hypot(x - size * Math.sin(mid) - nock[0], size * Math.cos(mid)) > half) low = mid;
    else high = mid;
  }
  const bend = high;
  for (const s of [1, -1]) {
    const tip: Vec3 = [x - size * Math.sin(bend), y + s * size * Math.cos(bend), 0];
    const root: Vec3 = [x, y + s * 0.1 * scale, 0];
    const middle: Vec3 = [x + 0.03 * scale, y + s * 0.55 * scale * Math.cos(bend * 0.4), 0];
    limb(view, curve(root, middle, tip), kind === 'long' ? COLORS.wood : COLORS.limb, 3, 10);
    if (kind === 'recurve') {
      const out = bend * 0.7;
      const hook: Vec3 = [tip[0] + 0.11 * scale * Math.cos(out), tip[1] + s * 0.05 * scale, 0];
      limb(view, curve(tip, [tip[0] - 0.01 * scale, tip[1] + s * 0.05 * scale, 0], hook, 5), COLORS.limb, 3, 12);
    }
    view.line([tip, nock], COLORS.string, 1.5, { bias: 70 });
  }
  view.line([[x, y + 0.12 * scale, 0], [x, y - 0.12 * scale, 0]], kind === 'long' ? '#78350f' : COLORS.riser, 7, { bias: 20 });
  return nock;
}
