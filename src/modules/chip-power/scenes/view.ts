// Shared colours, clock and rising heat for the chip power scenes.
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { ground: '#334155', chip: '#475569', metal: '#94a3b8', charge: '#38bdf8', heat: '#fb923c', hot: '#f87171', plate: '#7f1d1d', dark: '#1e293b', on: '#4ade80', mark: '#fde047', good: '#4ade80', warn: '#fb923c', bad: '#f87171', board: '#166534' };
export const GRAPH = { x: 282, y: 66, width: 102, height: 130 };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** `count` heat balls rising from a square `side` wide around `base`, fading at the top. */
export function heat(view: View3d, [x, y, z]: Vec3, side: number, tall: number, count: number, t: number, seed = 0): void {
  for (let i = 0; i < count; i += 1) {
    const p = part(hash(i + seed) + t * 0.45);
    const drift = 3 * Math.sin(5 * p + i);
    view.ball([x + (hash(i + seed + 200) - 0.5) * side + drift, y + p * tall, z + (hash(i + seed + 400) - 0.5) * side], 2.6, p < 0.4 ? COLORS.hot : COLORS.heat, { bias: 40, opacity: Number((0.95 - 0.7 * p).toFixed(2)) });
  }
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
