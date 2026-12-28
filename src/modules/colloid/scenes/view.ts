// Shared colours, graph frame, number texts and clock for the colloid scenes.
import type { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { formatNumber } from '../../../core/format';
export { niceMax, stage } from '../../../core/stage3d';

export const COLORS = { water: '#38bdf8', milk: '#e2e8f0', soil: '#b45309', beam: '#fde047', glass: '#94a3b8', good: '#4ade80', warn: '#fb923c', bad: '#f87171', calm: '#cbd5e1', push: '#38bdf8', pull: '#f472b6', plastic: '#7dd3fc', silica: '#c4b5fd', gold: '#fbbf24' };
export const GRAPH = { x: 284, y: 66, width: 100, height: 130 };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Smooth deterministic trembling, about −1..1. */
export const tremble = (seed: number, t: number) => 0.5 * (Math.sin(t * (2.1 + 2 * hash(seed)) + 6 * hash(seed + 7)) + Math.sin(t * (3.7 + 3 * hash(seed + 3)) + 6 * hash(seed + 11)));

/** Three significant digits, Indonesian, with a real minus sign. */
export function digits(value: number): string {
  if (value === 0) return '0';
  const size = Math.floor(Math.log10(Math.abs(value)));
  return formatNumber(value, Math.min(6, Math.max(0, 2 - size))).replace('-', '−');
}
export function duration(seconds: number): string {
  const units: [number, string][] = [[365.25 * 86400, 'tahun'], [86400, 'hari'], [3600, 'jam'], [60, 'menit'], [1, 'detik']];
  const [size, name] = units.find(([length]) => seconds >= length * 0.9995) ?? [1, 'detik'];
  const value = seconds / size;
  if (value > 1e6 || (name === 'tahun' && value > 1e4)) return 'lebih dari 10.000 tahun';
  return `${formatNumber(value, value < 1 ? 2 : value < 100 ? 1 : 0)} ${name}`;
}
export function metres(value: number): string {
  if (value >= 0.9995) return `${digits(value)} m`;
  if (value >= 0.9995e-3) return `${digits(value * 1e3)} mm`;
  if (value >= 0.9995e-6) return `${digits(value * 1e6)} µm`;
  return `${digits(value * 1e9)} nm`;
}
/** A share as a percentage that never reads 0% or 100%. */
export function percent(share: number): string {
  if (share < 0.0005) return 'kurang dari 0,1%';
  if (share > 0.9995) return 'lebih dari 99,9%';
  return `${formatNumber(100 * share, 1)}%`;
}

/** Axes with free ranges; marks are [value, text] pairs. */
export function frame(kit: ReturnType<typeof createKit>, [x0, x1]: [number, number], [y0, y1]: [number, number], xMarks: [number, string][], yMarks: [number, string][], xName: string, yName: string) {
  const X = (value: number) => GRAPH.x + ((value - x0) / (x1 - x0)) * GRAPH.width;
  const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - (value - y0) / (y1 - y0));
  kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
  kit.text(GRAPH.x - 22, GRAPH.y - 12, yName, 'k-muted');
  for (const [value, text] of yMarks) kit.text(GRAPH.x - 5, Y(value) + 3.5, text, 'k-muted', 'end');
  for (const [value, text] of xMarks) kit.text(X(value), GRAPH.y + GRAPH.height + 14, text, 'k-muted', 'middle');
  kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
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
