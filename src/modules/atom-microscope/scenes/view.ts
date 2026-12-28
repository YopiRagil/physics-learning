// Shared colours, tip shape, graph frame, number text and clock for the STM and AFM scenes.
import { formatNumber } from '../../../core/format';
import type { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import type { Camera, Vec3, View3d } from '../../../core/view3d';
export { stage } from '../../../core/stage3d';

export const COLORS = { atom: '#4f7fb5', under: '#39587c', extra: '#f59e0b', tip: '#cbd5e1', lever: '#94a3b8', block: '#475569', slab: '#33506f', electron: '#67e8f9', light: '#4ade80', laser: '#f87171', mark: '#fde047', ideal: '#94a3b8', back: '#fb923c', go: '#38bdf8', good: '#4ade80', warn: '#fb923c', bad: '#f87171' };
export const GRAPH = { x: 284, y: 66, width: 100, height: 130 };

type Kit = ReturnType<typeof createKit>;
export const part = (x: number) => x - Math.floor(x);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Number with a real minus sign. */
export const num = (x: number, digits = 2) => formatNumber(x, digits).replace('-', '−');
/** Current with a fitting unit. */
export function amps(value: number): [string, string] {
  const [size, unit] = value >= 0.9995e-6 ? [1e-6, 'µA'] : value >= 0.9995e-9 ? [1e-9, 'nA'] : value >= 0.9995e-12 ? [1e-12, 'pA'] : value >= 0.9995e-15 ? [1e-15, 'fA'] : [1e-18, 'aA'];
  const x = value / size;
  return [formatNumber(x, x >= 100 ? 0 : x >= 10 ? 1 : 2), unit];
}

/** Axes for any range, with marks at the given values. */
export function frame(kit: Kit, xs: [number, number], ys: [number, number], names: [string, string], xMarks: [number, string][], yMarks: [number, string][]) {
  const { x, y, width, height } = GRAPH;
  const X = (v: number) => x + ((v - xs[0]) / (xs[1] - xs[0])) * width;
  const Y = (v: number) => y + height * (1 - (v - ys[0]) / (ys[1] - ys[0]));
  kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
  kit.text(x - 26, y - 11, names[1], 'k-muted');
  for (const [v, text] of yMarks) { kit.line(x - 3, Y(v), x, Y(v), 'var(--c-stage-muted)', 1); kit.text(x - 5, Y(v) + 3.5, text, 'k-muted', 'end'); }
  for (const [v, text] of xMarks) kit.text(X(v), y + height + 13, text, 'k-muted', 'middle');
  kit.text(x + width / 2, y + height + 27, names[0], 'k-muted', 'middle');
  return { X, Y };
}

/** Needle seen from any side: a ball of `radius` px at the end of a cone, cut off at `height` px and at `wide` px from the axis. */
export function needle(view: View3d, camera: Camera, apex: Vec3, radius: number, height: number, wide = 30, color = COLORS.tip, bias = 0): void {
  const slope = 0.32; // tan of the half angle of the cone
  const angle = Math.atan(slope);
  const join = radius * (1 - Math.sin(angle));
  const half = (h: number) => Math.min(wide, h < join ? Math.sqrt(Math.max(0, 2 * radius * h - h * h)) : radius * Math.cos(angle) + (h - join) * slope);
  const heights = [0, 0.02, 0.06, 0.12, 0.2, 0.3, 0.45, 0.7, 1].map((u) => u * height);
  const [cos, sin] = [Math.cos(camera.yaw), Math.sin(camera.yaw)];
  const edge = (h: number, k: number): Vec3 => [apex[0] + half(h) * k * cos, apex[1] + h, apex[2] + half(h) * k * sin];
  const strip = (from: number, to: number) => [...heights.map((h) => edge(h, to)), ...heights.map((h) => edge(h, from)).reverse()];
  view.face(strip(-1, 1), color, { stroke: '#475569', bias });
  view.face(strip(-0.6, -0.15), '#f1f5f9', { bias: bias + 0.5 });
}

/** Clock shared by the scenes: before the first tick the picture shows the state at `preview(values)` seconds. */
export function runner<V>(first: V, preview: (v: V) => number, draw: (v: V, t: number) => Readout, resetView: () => void, destroy: () => void) {
  let values = first;
  let time = -1;
  const show = () => draw(values, time < 0 ? preview(values) : time);
  const scene: Scene<V> = {
    update(next) { values = next; time = -1; return show(); },
    tick(dt) { time = Math.max(0, time) + dt; return show(); },
    reset() { time = -1; resetView(); show(); },
    destroy,
  };
  return { scene, redraw: show };
}
