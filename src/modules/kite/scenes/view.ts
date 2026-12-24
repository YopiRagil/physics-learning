// Shared colours and helpers for these scenes.
import { KNOT_DEPTH, SPAN_RATIO, SPAR } from '../../../core/physics/kite';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { sail: '#7c3aed', sail2: '#ede9fe', arc: '#fde047', frame: '#1e1b4b', line: '#e2e8f0', lift: '#4ade80', drag: '#fb923c', weight: '#f87171', pull: '#38bdf8', wind: '#bae6fd', ground: '#3f6212', good: '#4ade80', warn: '#fb923c', muted: '#94a3b8' };
/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export interface KiteLook { /** knot in the picture */ knot: Vec3; /** degrees */ angle: number; /** px */ height: number; /** knot from the nose, fraction */ at: number; /** px */ tail: number; /** slope of the tail, rad below the horizontal */ droop: number; time: number; /** height of the ground, px */ floor?: number }

/** Draws the diamond with its bridle and tail. Returns the picture point at `u` (fraction from the nose), `z` and `out` (px above the sail). */
export function drawKite(view: View3d, k: KiteLook): (u: number, z?: number, out?: number) => Vec3 {
  const a = (k.angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  const h = k.height;
  const on = (u: number, z = 0, out = 0): Vec3 => {
    const along = (k.at - u) * h;
    const up = KNOT_DEPTH * h + out;
    return [k.knot[0] - along * cos + up * sin, k.knot[1] + along * sin + up * cos, k.knot[2] + z];
  };
  const wing = (SPAN_RATIO * h) / 2;
  const bow = h * 0.05;
  const [nose, base, middle, near, far] = [on(0), on(1), on(SPAR), on(SPAR, wing, bow), on(SPAR, -wing, bow)];
  view.face([nose, middle, far], COLORS.sail, { bias: 40, stroke: '#0f172a' });
  view.face([nose, middle, near], COLORS.sail2, { bias: 42, stroke: '#0f172a' });
  view.face([base, middle, far], COLORS.sail2, { bias: 40, stroke: '#0f172a' });
  view.face([base, middle, near], COLORS.sail, { bias: 42, stroke: '#0f172a' });
  view.line([nose, base], COLORS.frame, 2, { bias: 60 });
  view.line([far, middle, near], COLORS.frame, 2, { bias: 60 });
  view.line([nose, k.knot, base], COLORS.line, 1.1, { bias: -60 });
  if (k.tail > 0) {
    const count = 14;
    const path: Vec3[] = Array.from({ length: count + 1 }, (_, i) => {
      const s = (i / count) * k.tail;
      const wave = Math.min(4, s * 0.2) * Math.sin(s * 0.22 - k.time * 9);
      return [base[0] + s * Math.cos(k.droop), Math.max((k.floor ?? -Infinity) + 1, base[1] - s * Math.sin(k.droop) + wave), base[2] + wave * 0.7];
    });
    view.line(path, COLORS.sail2, 2, { bias: 30 });
    for (let i = 3; i <= count; i += 3) view.face([[path[i][0] - 2, path[i][1] + 4, path[i][2]], [path[i][0] + 2, path[i][1] + 4, path[i][2]], [path[i][0] - 2, path[i][1] - 4, path[i][2]], [path[i][0] + 2, path[i][1] - 4, path[i][2]]], COLORS.sail, { bias: 35 });
  }
  return on;
}

/** Moving streaks of air. Behind the kite they are bent down by `bend` px, most of all near its height `level`. */
export function drawWind(view: View3d, run: number, speed: number, low: number, high: number, level: number, start: number, bend: number): void {
  if (speed <= 0) return;
  const long = 7 + speed * 1.1;
  for (let i = 0; i < 34; i += 1) {
    const x = -98 + ((scatter(i, 1) * 190 + run) % 190);
    const y = low + scatter(i, 2) * (high - low);
    const z = -46 + scatter(i, 3) * 92;
    const drop = (at: number) => (Math.abs(z) > 36 ? 0 : (bend * Math.exp(-Math.abs(y - level) / 28)) / (1 + Math.exp((start - at) / 9)));
    const path: Vec3[] = [0, 0.5, 1].map((part) => { const at = Math.min(96, x + part * long); return [at, y - drop(at), z]; });
    view.line(path, COLORS.wind, 1.2, { opacity: 0.55, bias: z > 0 ? 20 : -80 });
  }
}
