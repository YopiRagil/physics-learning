// Shared colours, ball-and-stick drawing and clock of the graphene scenes.
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { atom: '#64748b', other: '#94a3b8', bond: '#7dd3fc', far: '#33506b', steel: '#cbd5e1', electron: '#67e8f9', hole: '#fb923c', upper: '#38bdf8', lower: '#a78bfa', light: '#fde047', good: '#4ade80', warn: '#fb923c', bad: '#f87171', tape: '#e2c98a', slab: '#475569' };
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Atoms as balls and bonds as lines, both in px. */
export function molecule(view: View3d, atoms: Vec3[], bonds: [number, number][], radius: number, color = COLORS.atom, bias = 0): void {
  for (const [i, j] of bonds) view.line([atoms[i], atoms[j]], COLORS.bond, 2, { bias });
  for (const p of atoms) view.ball(p, radius, color, { bias: bias + 1 });
}

/** Clock shared by the scenes: before the first tick the picture shows the state at `preview(values)` seconds. */
export function runner<V>(first: V, preview: (v: V) => number, draw: (v: V, t: number) => Readout, resetView: () => void, destroy: () => void) {
  let values = first;
  let time = -1;
  const show = () => draw(values, time < 0 ? preview(values) : time);
  const scene: Scene<V> = {
    update(next) {
      values = next;
      time = -1;
      return show();
    },
    tick(dt) {
      time = Math.max(0, time) + dt;
      return show();
    },
    reset() {
      time = -1;
      resetView();
      show();
    },
    destroy,
  };
  return { scene, redraw: show };
}
