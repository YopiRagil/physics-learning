// Shared colours, chip plate and clock for the processor speed scenes.
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { board: '#14532d', chip: '#334155', block: '#64748b', register: '#a78bfa', gate: '#94a3b8', a: '#fb923c', b: '#38bdf8', mark: '#fde047', good: '#4ade80', warn: '#fb923c', bad: '#f87171', setup: '#f472b6' };
/** Colours that tell successive pieces of data apart. */
export const DATA = ['#fde047', '#38bdf8', '#fb923c', '#4ade80', '#f472b6'];
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 60) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
export const smooth = (x: number) => x * x * (3 - 2 * x);

/** Chip on a green board, top of the chip at y = 0. */
export function chip(view: View3d, width: number, depth: number): void {
  view.box([0, -9, 0], [width + 18, 4, depth + 18], COLORS.board, { bias: -900 });
  view.box([0, -3.5, 0], [width, 7, depth], COLORS.chip, { bias: -800 });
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
