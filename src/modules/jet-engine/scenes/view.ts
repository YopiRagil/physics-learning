// Shared drawing of a jet engine for these scenes: the axis lies along x, the air enters on the left and leaves on the right.
import type { Vec3, View3d } from '../../../core/view3d';
import { shade } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { shell: '#475569', duct: '#334155', compressor: '#38bdf8', turbine: '#c084fc', fan: '#e2e8f0', shaft: '#94a3b8', thrust: '#4ade80', cold: '#38bdf8', good: '#4ade80', warn: '#fb923c', hot: '#fb923c', muted: '#94a3b8' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

/** Repeatable number 0..1 for particle `i`. */
export const hash = (i: number, series = 0): number => {
  const x = Math.sin(i * 12.9898 + series * 78.233 + 3.1) * 43758.5453;
  return x - Math.floor(x);
};

type Table = readonly (readonly [number, number])[];

/** Straight lines between the points of a table, constant outside it. */
export function along(table: Table, x: number): number {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i += 1) {
    const [x0, y0] = table[i - 1];
    const [x1, y1] = table[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return table[table.length - 1][1];
}

/** Casing and hub radius of the core, px. */
export const CASE: Table = [[-100, 40], [-60, 34], [-20, 22], [-8, 27], [24, 27], [38, 25], [58, 30], [100, 20]];
export const HUB: Table = [[-100, 6], [-60, 13], [-20, 15], [24, 12], [58, 10], [90, 2], [100, 1]];

const ring = (x: number, r: number, a: number): Vec3 => [x, r * Math.cos(a), r * Math.sin(a)];

/** Shell of revolution, cut open: only the half that is turned away from the viewer is drawn, plus the two rims. */
export function shell(view: View3d, table: Table, color: string, bias: number, size = 1): void {
  const parts = 24;
  for (let i = 1; i < table.length; i += 1) {
    const [x0, r0] = table[i - 1];
    const [x1, r1] = table[i];
    for (let k = 0; k < parts; k += 1) {
      const [a, b] = [(k / parts) * 2 * Math.PI, ((k + 1) / parts) * 2 * Math.PI];
      const mid = (a + b) / 2;
      const facing = view.at(ring(x0, 10, mid)).depth - view.at([x0, 0, 0]).depth;
      if (facing > 0) continue;
      view.face([ring(x0, r0 * size, a), ring(x0, r0 * size, b), ring(x1, r1 * size, b), ring(x1, r1 * size, a)], shade(color, 0.75 + 0.35 * Math.cos(mid)), { bias });
    }
  }
  for (const [x, r] of [table[0], table[table.length - 1]]) view.line(Array.from({ length: 29 }, (_, k) => ring(x, r * size, (k / 28) * 2 * Math.PI)), '#94a3b8', 1.2, { opacity: 0.8 });
}

/** Wheel of blades around the axis. */
export function blades(view: View3d, x: number, hub: number, tip: number, count: number, turn: number, color: string, width = 2): void {
  for (let k = 0; k < count; k += 1) {
    const a = turn + (k / count) * 2 * Math.PI;
    view.line([ring(x - 1.5, hub, a), ring(x + 1.5, tip, a + 0.12)], color, width, { opacity: 0.85 });
  }
}

/** Core of the engine: casing, shaft, compressor, flames and turbine. `lit` turns the flames on. */
export function core(view: View3d, turn: number, time: number, lit: boolean, size = 1): void {
  shell(view, CASE, COLORS.shell, -400, size);
  view.line([[-96, 0, 0], [66, 0, 0]], COLORS.shaft, 5 * size + 1, { bias: 0 });
  for (const x of [-88, -72, -56, -42, -30]) blades(view, x, along(HUB, x) * size, along(CASE, x) * size * 0.94, 12, turn * (x === -88 ? 1 : 1.2), COLORS.compressor, 1.8);
  for (const x of [44, 56]) blades(view, x, along(HUB, x) * size, along(CASE, x) * size * 0.94, 14, turn * 1.2, COLORS.turbine, 2);
  if (!lit) return;
  for (let k = 0; k < 14; k += 1) {
    const s = (hash(k, 1) + time * (1.2 + hash(k, 2))) % 1;
    const a = hash(k, 3) * 2 * Math.PI;
    view.ball(ring(-6 + 30 * s, 20 * size, a), (4.2 - 2.4 * s) * (0.4 + 0.6 * size), k % 2 ? '#fde047' : '#f97316', { opacity: 0.75 });
  }
}

/** Path through stretches [x0, x1, drawn speed]: place after `t` seconds, and the total time. */
export function path(stretches: [number, number, number][]): { total: number; at: (t: number) => number } {
  const total = stretches.reduce((sum, [a, b, u]) => sum + (b - a) / u, 0);
  return {
    total,
    at(t) {
      let left = t;
      for (const [a, b, u] of stretches) {
        const need = (b - a) / u;
        if (left <= need) return a + left * u;
        left -= need;
      }
      return stretches[stretches.length - 1][1];
    },
  };
}

/** Place of an air particle in the core: `f` 0..1 between hub and casing, at angle `a`. */
export function coreAir(x: number, f: number, a: number, size = 1): Vec3 {
  const [hub, outer] = [along(HUB, x) * size, along(CASE, x) * size];
  return ring(x, hub + (outer - hub) * (0.15 + 0.7 * f), a);
}
export const around = ring;

const HEAT: [number, [number, number, number]][] = [[288, [56, 189, 248]], [650, [190, 220, 230]], [900, [253, 224, 71]], [1300, [251, 146, 60]], [1800, [239, 68, 68]]];
/** Colour of air at temperature `t` K, from blue to red. */
export function heatColor(t: number): string {
  const part = (k: 0 | 1 | 2) => Math.round(along(HEAT.map(([x, c]) => [x, c[k]] as const), t)).toString(16).padStart(2, '0');
  return `#${part(0)}${part(1)}${part(2)}`;
}
