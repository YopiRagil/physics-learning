// Shared by the scenes: colours, a sailing boat that can turn, heel and trim its sail, water, wind streaks and graph axes.
// The wind blows from the back of the picture (-z) to the front (+z). Courses are measured from where the wind comes from.
import type { createKit } from '../../../core/scene-kit';
import type { Vec3, View3d } from '../../../core/view3d';

export { stage } from '../../../core/stage3d';

export const COLORS = { hull: '#e2e8f0', deck: '#b45309', sail: '#f8fafc', wind: '#7dd3fc', felt: '#fde047', own: '#c084fc', lift: '#38bdf8', drag: '#fb923c', push: '#4ade80', side: '#fde047', keel: '#c084fc', water: '#f87171', good: '#4ade80', warn: '#fb923c', bad: '#f87171', dim: '#94a3b8', sea: '#0c2f4a' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const RAD = Math.PI / 180;

/** Directions of a boat on `course` deg from the wind; tack 1 heads to the right, -1 to the left. */
export function axesOf(course: number, tack: 1 | -1 = 1): { ahead: Vec3; lee: Vec3 } {
  const [s, c] = [Math.sin(course * RAD), Math.cos(course * RAD)];
  return { ahead: [tack * s, 0, -c], lee: [tack * c, 0, s] };
}
/** a along the boat, b to leeward, c up. */
export const place = (at: Vec3, { ahead, lee }: { ahead: Vec3; lee: Vec3 }, a: number, b: number, c = 0): Vec3 => [at[0] + ahead[0] * a + lee[0] * b, at[1] + c, at[2] + ahead[2] * a + lee[2] * b];

export interface Rig {
  size: number; // drawn length
  course: number;
  tack?: 1 | -1;
  boom: number; // deg
  heel?: number; // deg
  flap?: number; // phase of a flapping sail, rad; left out when the sail is full
  keel?: boolean;
  reef?: number; // drawn height of the sail, 0..1
  hull?: string;
}

export function boat(view: View3d, at: Vec3, rig: Rig): void {
  const L = rig.size;
  const axes = axesOf(rig.course, rig.tack);
  const tilt = (rig.heel ?? 0) * RAD;
  const p = (a: number, b: number, c: number) => place(at, axes, a * L, (b * Math.cos(tilt) + c * Math.sin(tilt)) * L, (c * Math.cos(tilt) - b * Math.sin(tilt)) * L);
  const color = rig.hull ?? COLORS.hull;
  const rim: [number, number][] = [[0.5, 0], [0.28, 0.1], [0, 0.15], [-0.45, 0.11], [-0.45, -0.11], [0, -0.15], [0.28, -0.1]];
  const foot = ([a, b]: [number, number]): [number, number] => [a * 0.88, b * 0.55];
  if (rig.keel) view.face([p(0.12, 0, -0.04), p(-0.1, 0, -0.04), p(-0.12, 0, -0.32), p(0.04, 0, -0.32)], '#64748b', { bias: -30, opacity: 0.9 });
  rim.forEach((one, i) => {
    const two = rim[(i + 1) % rim.length];
    const [f1, f2] = [foot(one), foot(two)];
    view.face([p(one[0], one[1], 0.1), p(two[0], two[1], 0.1), p(f2[0], f2[1], -0.05), p(f1[0], f1[1], -0.05)], i % 2 ? '#94a3b8' : color, { stroke: '#64748b' });
  });
  view.face(rim.map(([a, b]) => p(a, b, 0.1)), COLORS.deck, { bias: L * 0.12, stroke: color });
  const mast = 0.12;
  const top = 0.18 + 0.95 * (rig.reef ?? 1);
  const boomLength = 0.5;
  const swing = rig.boom * RAD;
  // points of the sail: u from mast to leech, h from foot to head; it bulges to leeward
  const cloth = (u: number, h: number) => {
    const chord = boomLength * (1 - h) * u;
    const belly = rig.flap === undefined ? 0.09 * Math.sin(Math.PI * u) * (1 - h * 0.7) : 0.07 * Math.sin(rig.flap + u * 7 + h * 3) * u;
    const a = -chord * Math.cos(swing) + belly * Math.sin(swing);
    const b = chord * Math.sin(swing) + belly * Math.cos(swing);
    return p(mast + a, b, 0.2 + (top - 0.2) * h);
  };
  const foots = [0, 0.25, 0.5, 0.75, 1].map((u) => cloth(u, 0));
  const leech = [0.25, 0.5, 0.75, 1].map((h) => cloth(1, h));
  view.line([p(mast, 0, 0.08), p(mast, 0, 1.15)], '#cbd5e1', Math.max(1, L / 28), { bias: L * 0.3 });
  view.face([...foots, ...leech], COLORS.sail, { opacity: 0.88, stroke: '#94a3b8', bias: L * 0.32 });
  view.line([p(mast, 0, 0.2), cloth(1, 0)], '#a16207', Math.max(1, L / 30), { bias: L * 0.34 });
}

export function sea(view: View3d, x: number, near: number, far: number, opacity = 1): void {
  view.face([[-x, 0, -far], [x, 0, -far], [x, 0, near], [-x, 0, near]], COLORS.sea, { bias: -400, opacity });
}

const part = (n: number) => n - Math.floor(n);
export const chance = (k: number) => part(Math.sin(k * 12.9898 + 4.137) * 43758.5453);

/** Short strokes in a box of half width x and half depth z, moved by `shift` and drawn along `dir`; they wrap round. */
export function strokes(view: View3d, count: number, x: number, z: number, y: number, shift: [number, number], dir: [number, number], length: number, color: string, opacity: number, seed = 0): void {
  for (let i = 0; i < count; i += 1) {
    const px = (part(chance(2 * i + seed) + shift[0] / (2 * x)) * 2 - 1) * x;
    const pz = (part(chance(2 * i + 1 + seed) + shift[1] / (2 * z)) * 2 - 1) * z;
    const edge = Math.max(-x, Math.min(x, px + dir[0] * length));
    const deep = Math.max(-z, Math.min(z, pz + dir[1] * length));
    view.line([[px, y, pz], [edge, y, deep]], color, 1.2, { opacity, bias: y > 0 ? 0 : -300 });
  }
}

export const spread = (from: number, to: number, count = 60) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);

type Mark = [number, string];
export function frame(kit: ReturnType<typeof createKit>, x: [number, number], y: [number, number], xMarks: Mark[], yMarks: Mark[], xName: string, yName: string) {
  const g = GRAPH;
  const X = (value: number) => g.x + ((value - x[0]) / (x[1] - x[0])) * g.width;
  const Y = (value: number) => g.y + g.height * (1 - (value - y[0]) / (y[1] - y[0]));
  kit.path(`M ${g.x} ${g.y} V ${g.y + g.height} H ${g.x + g.width}`, 'var(--c-stage-muted)', 1);
  kit.text(g.x - 20, g.y - 12, yName, 'k-muted');
  for (const [value, name] of yMarks) kit.text(g.x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
  for (const [value, name] of xMarks) kit.text(X(value), g.y + g.height + 14, name, 'k-muted', 'middle');
  kit.text(g.x + g.width / 2, g.y + g.height + 28, xName, 'k-muted', 'middle');
  const plot = (xs: number[], f: (value: number) => number, color: string, width = 2) => {
    let d = '';
    let open = false;
    for (const value of xs) {
      const n = f(value);
      const inside = Number.isFinite(n) && n >= y[0] - 1e-9 && n <= y[1] + 1e-9;
      if (inside) d += `${open ? 'L' : 'M'} ${X(value).toFixed(1)} ${Y(n).toFixed(1)} `;
      open = inside;
    }
    if (d) kit.path(d, color, width);
  };
  const dot = (a: number, b: number, color = '#ffffff') => kit.circle(X(a), Y(Math.max(y[0], Math.min(y[1], b))), 4, color, '#0f172a');
  return { X, Y, plot, dot };
}
