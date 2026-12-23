// Small solid models of the household appliances. Sizes and shapes are only illustrations.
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

const DARK = '#334155';
const METAL = '#94a3b8';

/** Draws the appliance `id` (a key of APPLIANCES, or anything else for a plain socket box) standing on `base`; about 40 px
 *  wide and up to 36 px high. `on` lights its lamp or screen. */
export function drawAppliance(view: View3d, id: string, base: Vec3, on: boolean): void {
  const at = (dx: number, dy: number, dz = 0): Vec3 => [base[0] + dx, base[1] + dy, base[2] + dz];
  const light = on ? '#facc15' : '#64748b';
  if (id === 'led') {
    view.cylinder(at(0, 0), 9, 3, DARK);
    view.cylinder(at(0, 3), 4, 11, METAL, { bias: 1 });
    view.ball(at(0, 22), 10, on ? '#fde047' : '#cbd5e1', { bias: 2 });
  } else if (id === 'fan') {
    view.cylinder(at(0, 0), 9, 3, DARK);
    view.cylinder(at(0, 3), 2, 14, METAL);
    view.box(at(0, 21, -5), [8, 8, 10], DARK);
    view.wheel(at(0, 21, 2), 13, 4, on ? '#38bdf8' : '#94a3b8', { bias: 4 });
  } else if (id === 'tv') {
    view.box(at(0, 1.5), [18, 3, 10], DARK);
    view.box(at(0, 5), [4, 5, 3], METAL);
    view.box(at(0, 18), [40, 24, 4], '#1e293b', { bias: 1 });
    view.face([at(-18, 8, 2.2), at(18, 8, 2.2), at(18, 28, 2.2), at(-18, 28, 2.2)], on ? '#7dd3fc' : '#475569', { bias: 4 });
  } else if (id === 'fridge') {
    view.box(at(0, 18), [22, 36, 18], '#cbd5e1');
    view.line([at(-11, 24, 9.2), at(11, 24, 9.2)], '#475569', 1.4, { bias: 12 });
    view.line([at(-7, 27, 9.4), at(-7, 32, 9.4)], '#475569', 2, { bias: 12 });
    view.line([at(-7, 12, 9.4), at(-7, 21, 9.4)], '#475569', 2, { bias: 12 });
  } else if (id === 'pump') {
    view.box(at(0, 2), [34, 4, 16], DARK, { bias: -4 });
    drum(view, at(-14, 13), at(9, 13), 8, on ? '#3b82f6' : '#64748b');
    drum(view, at(9, 13), at(16, 13), 11, METAL, { bias: 2 });
    view.cylinder(at(12, 22), 4, 10, METAL, { bias: 3 });
  } else if (id === 'iron') {
    const [x, y, z] = base;
    view.prism([[x - 18, y], [x + 21, y], [x + 17, y + 4], [x - 18, y + 4]], z, 16, METAL);
    view.prism([[x - 17, y + 4], [x + 15, y + 4], [x + 3, y + 13], [x - 17, y + 13]], z, 13, on ? '#f87171' : '#64748b', { bias: 2 });
    view.line([at(-14, 13), at(-14, 21), at(4, 21), at(5, 12)], '#e2e8f0', 4, { bias: 3 });
  } else if (id === 'ac') {
    view.box(at(0, 17, -7), [44, 34, 3], '#3b4b61', { bias: -10 });
    view.box(at(0, 23), [40, 14, 11], '#e2e8f0');
    view.line([at(-16, 18, 5.7), at(16, 18, 5.7)], '#475569', 2, { bias: 8 });
    view.ball(at(15, 26, 6), 1.6, on ? '#4ade80' : '#64748b', { bias: 9 });
  } else {
    view.box(at(0, 13), [28, 26, 14], '#cbd5e1');
    for (const dx of [-5, 5]) view.ball(at(dx, 13, 7.5), 2.6, DARK, { bias: 9 });
    view.ball(at(0, 22, 7.5), 1.8, light, { bias: 9 });
  }
}
