// Shared colours, graph box and clock for the memory scenes.
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { ground: '#334155', chip: '#475569', cache: '#4ade80', ram: '#38bdf8', ssd: '#c084fc', charge: '#fde047', glass: '#94a3b8', gate: '#fb923c', silicon: '#3b5b85', good: '#4ade80', warn: '#fb923c', bad: '#f87171' };
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Colour of a conductor between 0 V (dark blue) and the full voltage (yellow). */
export function voltColor(share: number): string {
  const mix = (low: number, high: number) => Math.round(low + (high - low) * clamp(share)).toString(16).padStart(2, '0');
  return `#${mix(30, 253)}${mix(64, 224)}${mix(110, 71)}`;
}

/** Nanoseconds as text, in µs from 1.000 ns on. */
export const nano = (seconds: number, digits = 1): string => (seconds >= 0.9995e-6 ? `${formatNumber(seconds * 1e6, 2)} µs` : `${formatNumber(seconds * 1e9, digits)} ns`);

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
