// Shared colours, cone and clock for the granular scenes.
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { ground: '#334155', sand: '#e8b84a', rice: '#e2e8f0', marble: '#67b7f7', water: '#38bdf8', glass: '#94a3b8', wall: '#94a3b8', push: '#fb923c', hold: '#4ade80', mark: '#fde047', good: '#4ade80', warn: '#fb923c', bad: '#f87171', rock: '#64748b' };
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

const tint = (hex: string, factor: number) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgb(${[16, 8, 0].map((s) => Math.min(255, Math.round(((n >> s) & 255) * factor))).join(',')})`;
};

/** Upright cone standing on `base`. */
export function cone(view: View3d, [x, y, z]: Vec3, radius: number, height: number, color: string, bias = 0): void {
  const count = 28;
  const rim = (i: number): Vec3 => [x + radius * Math.cos((i * 2 * Math.PI) / count), y, z + radius * Math.sin((i * 2 * Math.PI) / count)];
  for (let i = 0; i < count; i += 1) view.face([rim(i), rim(i + 1), [x, y + height, z]], tint(color, 0.72 + 0.2 * Math.sin(((i + 0.5) * 2 * Math.PI) / count + 0.7)), { bias });
}

/** Thin vertical stream of drops or grains between two heights. */
export function stream(view: View3d, [x, y, z]: Vec3, to: number, t: number, count: number, size: number, color: string, wide = 1.5): void {
  for (let i = 0; i < count; i += 1) {
    const p = part(hash(i) + t * 1.3);
    view.ball([x + (hash(i + 40) - 0.5) * 2 * wide, y + (to - y) * p * p, z + (hash(i + 80) - 0.5) * 2 * wide], size, color, { bias: 90 });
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
