// Shared colours, axes, texts and clock for the laser cooling scenes.
import { formatNumber } from '../../../core/format';
import type { stage as makeStage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
export { stage } from '../../../core/stage3d';

export type Kit = ReturnType<typeof makeStage>['kit'];
export const COLORS = { atom: '#60a5fa', glow: '#fde047', na: '#fbbf24', rb: '#f87171', out: '#a78bfa', slab: '#334155', laser: '#64748b', bead: '#e2e8f0', mark: '#fde047', line: '#38bdf8', second: '#f472b6', muted: '#94a3b8', good: '#4ade80', warn: '#fb923c', bad: '#f87171' };
export const GRAPH = { x: 284, y: 66, width: 100, height: 130 };
export const part = (x: number) => x - Math.floor(x);
/** Fixed random-looking number 0..1 for item k. */
export const hash = (k: number) => part(Math.sin(k * 12.9898 + 4.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 60) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
export const num = (x: number, digits = 2) => formatNumber(x, digits).replace('-', '−');
/** Three significant digits, no trailing zeros. */
export const digits3 = (x: number) => { const a = Math.abs(x); return num(x, a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3); };
/** Short time with a fitting unit. */
export const duration = (s: number) => (s >= 0.9995e-3 ? `${digits3(s * 1e3)} ms` : `${digits3(s * 1e6)} µs`);
/** Rounded factor for "slowed down ... times". */
export const roughly = (x: number) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return formatNumber(Math.round(x / p) * p, 0); };

export function frame(kit: Kit, xs: [number, number], ys: [number, number], names: [string, string], xMarks: [number, string][], yMarks: [number, string][]) {
  const { x, y, width, height } = GRAPH;
  const X = (v: number) => x + ((v - xs[0]) / (xs[1] - xs[0])) * width;
  const Y = (v: number) => y + height * (1 - (v - ys[0]) / (ys[1] - ys[0]));
  kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
  kit.text(x - 22, y - 11, names[1], 'k-muted');
  for (const [v, text] of yMarks) kit.text(x - 5, Y(v) + 3.5, text, 'k-muted', 'end');
  for (const [v, text] of xMarks) {
    const edge = X(v) > x + width - 1 && text.length > 3; // a long mark must not leave the picture
    kit.text(X(v) + (edge ? 12 : 0), y + height + 13, text, 'k-muted', edge ? 'end' : 'middle');
  }
  kit.text(x + width / 2, y + height + 27, names[0], 'k-muted', 'middle');
  return { X, Y };
}

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, color: string, rightColor = COLORS.mark): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', rightColor);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', color);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}
export const legend = (kit: Kit, row: 0 | 1, text: string, color?: string) => kit.text(388, 240 + 14 * row, text, 'k-muted', 'end', color);

/** Before the first tick the picture shows the state after `preview(values)` seconds. */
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
