// Solid parts for the 3D inductor pictures: a round bar in any direction, a coil, a battery, a wire, a lever switch and a circuit board.
import { BEHIND, floor } from '../../../core/picture3d';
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

/** Helix of `loops` turns around the line from `from` to `to`. Each turn is a bright strand in front and a dim one behind, so a
 *  core drawn with drum() between the same points sits inside it. Returns the two ends of the wire. */
export function coil(view: View3d, from: Vec3, to: Vec3, radius: number, loops: number, color: string, width = 2.5): [Vec3, Vec3] {
  const [axis, u, w] = frame(from, to);
  const depth = (p: Vec3) => view.at(p).depth;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const middle = depth([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]);
  const toward = Math.atan2(depth(w) - depth([0, 0, 0]), depth(u) - depth([0, 0, 0])); // angle of the side facing the camera
  const start = -Math.PI / 2;
  const end = start + 2 * Math.PI * loops;
  const at = (angle: number) => add(add(add(from, axis, (length * (angle - start)) / (end - start)), u, radius * Math.cos(angle)), w, radius * Math.sin(angle));
  let a = start;
  while (a < end - 1e-6) {
    const next = toward + Math.PI / 2 + Math.PI * (Math.floor((a - toward) / Math.PI - 0.5 + 1e-9) + 1);
    const b = Math.min(end, next);
    const front = Math.cos((a + b) / 2 - toward) > 0;
    const strand = Array.from({ length: 9 }, (_, i) => at(a + ((b - a) * i) / 8));
    const own = strand.reduce((sum, p) => sum + depth(p), 0) / strand.length;
    view.line(strand, front ? color : shade(color, 0.55), width, { bias: middle - own + (front ? 1 : -1) * radius * 0.6 });
    a = b;
  }
  return [at(start), at(end)];
}

/** Insulated wire through the given points. */
export function wire(view: View3d, path: Vec3[], bias = 0): void {
  view.line(path, '#94a3b8', 3, { bias });
}

/** Battery standing on `base`: the + pole is the cap on top. Returns the points where the wires start. */
export function battery(view: View3d, base: Vec3, height: number, radius: number): { plus: Vec3; minus: Vec3 } {
  const [x, y, z] = base;
  view.cylinder(base, radius, height * 0.68, '#334155');
  view.cylinder([x, y + height * 0.68, z], radius, height * 0.22, '#d97706', { bias: 0.5 });
  view.cylinder([x, y + height * 0.9, z], radius * 0.4, height * 0.1, '#e2e8f0', { bias: 1 });
  return { plus: [x, y + height, z], minus: base };
}

/** Closed or open lever between two contacts on a wire along x; `open` is the angle of the lever, rad. */
export function lever(view: View3d, x0: number, x1: number, y: number, z: number, open = 0): void {
  view.box([(x0 + x1) / 2, y - 3, z], [x1 - x0 + 14, 4, 14], '#1e293b', { bias: -5 });
  for (const x of [x0, x1]) view.cylinder([x, y - 1, z], 3.4, 6, '#94a3b8');
  const length = x1 - x0;
  view.line([[x0, y + 5, z], [x0 + length * Math.cos(open), y + 5 + length * Math.sin(open), z]], '#f1f5f9', 4, { bias: 10 });
}

/** Board on which a circuit is laid out, its top at height 0. */
export function board(view: View3d, half: number, deep: number): void {
  floor(view, -half, half, 0, deep, '#27405c');
  view.line([[-half, 0, deep / 2], [half, 0, deep / 2]], '#4b6b8f', 1, { bias: BEHIND / 2 });
}
