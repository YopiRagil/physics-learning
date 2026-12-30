// Shared colours, texts and the small graph of the white dwarf scenes.
import type { View3d } from '../../../core/view3d';
import { type Camera, shade } from '../../../core/view3d';
import { litBall } from '../../../core/globe3d';
import { formatNumber } from '../../../core/format';
import type { stage } from '../../../core/stage3d';
export { stage } from '../../../core/stage3d';

export type Kit = ReturnType<typeof stage>['kit'];
export const COLORS = { good: '#4ade80', warn: '#fb923c', bad: '#f87171', plain: '#e2e8f0', earth: '#3b82f6', curve: '#fbbf24', second: '#7dd3fc', gas: '#f472b6', plate: '#334155' };
export const GRAPH = { x: 284, y: 66, width: 100, height: 130 };
export const fraction = (x: number) => x - Math.floor(x);
/** Fixed random-looking number 0..1 for item k. */
export const hash = (k: number) => fraction(Math.sin(k * 12.9898 + 4.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const hex = (rgb: readonly number[]) => `#${rgb.map((c) => Math.round(clamp(c, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a: string, b: string, u: number) => hex([1, 3, 5].map((i) => { const [p, q] = [a, b].map((c) => Number.parseInt(c.slice(i, i + 2), 16)); return p + (q - p) * clamp(u); }));

/** Rough screen colours of a black body, K. */
const GLOW: [number, string][] = [[2500, '#ff9d3c'], [3500, '#ffb56b'], [4500, '#ffd2a1'], [5800, '#fff0e3'], [6500, '#fff9fd'], [8000, '#e3e9ff'], [10000, '#ccdbff'], [15000, '#b3ccff'], [30000, '#9fbfff']];
export function glowColor(temperature: number): string {
  const t = clamp(temperature, 2500, 30000);
  const i = Math.max(1, GLOW.findIndex(([stop]) => t <= stop));
  const [[t0, a], [t1, b]] = [GLOW[i - 1], GLOW[i]];
  return mix(a, b, (t - t0) / (t1 - t0));
}
export const glowName = (t: number) => (t < 3700 ? 'merah jingga' : t < 5200 ? 'jingga' : t < 6000 ? 'kuning' : t < 7500 ? 'putih kekuningan' : t < 10000 ? 'putih' : 'putih kebiruan');

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, tone: keyof typeof COLORS = 'good', color = COLORS.curve): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', color);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', COLORS[tone]);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}

type Marks = [number, string][];
/** Graph with free ranges on both axes; returns the mapping functions and a curve builder. */
export function graph(kit: Kit, [x0, x1]: [number, number], [y0, y1]: [number, number], xMarks: Marks, yMarks: Marks, xName: string, yName: string) {
  const X = (value: number) => GRAPH.x + clamp((value - x0) / (x1 - x0)) * GRAPH.width;
  const Y = (value: number) => GRAPH.y + (1 - clamp((value - y0) / (y1 - y0))) * GRAPH.height;
  const bottom = GRAPH.y + GRAPH.height;
  kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${bottom} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
  for (const [value, name] of yMarks) kit.text(GRAPH.x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
  for (const [value, name] of xMarks) kit.text(X(value), bottom + 14, name, 'k-muted', 'middle');
  kit.text(388, 54, yName, 'k-muted', 'end');
  kit.text(334, bottom + 28, xName, 'k-muted', 'middle');
  // points above the top are left out; a dashed curve skips every third step
  const curve = (f: (x: number) => number, from = x0, to = x1, count = 50, dashed = false) => {
    let pen = false;
    return Array.from({ length: count + 1 }, (_, i) => {
      const x = from + ((to - from) * i) / count;
      const y = f(x);
      if ((y - y1) * Math.sign(y1 - y0) > 1e-9) { pen = false; return ''; }
      const step = `${pen && !(dashed && i % 3 === 0) ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
      pen = true;
      return step;
    }).join(' ');
  };
  return { X, Y, curve, bottom };
}
/** Notes below the graph, one per line. */
export const notes = (kit: Kit, ...lines: [string, string][]) => lines.forEach(([text, color], i) => kit.text(text.length > 24 ? 392 : 334, 239 + 13 * i, text, 'k-muted', text.length > 24 ? 'end' : 'middle', color));
export const dot = (kit: Kit, x: number, y: number) => kit.circle(x, y, 4, '#ffffff', '#0f172a');

/** Share of light speed as text, never rounded up to 100. */
export const lightShare = (beta: number) => (beta > 0.999 ? 'lebih dari 99,9' : formatNumber(100 * beta, beta > 0.99 ? 1 : 0));

/** Glowing ball with a soft halo. */
export function glow(view: View3d, camera: Camera, center: [number, number, number], radius: number, color: string, halo: number, bias = 0): void {
  for (const [grow, opacity] of [[1.3, 0.1], [1.18, 0.16], [1.08, 0.25]] as const) disc(view, center, radius * (1 + (grow - 1) * halo), color, opacity, bias - 1);
  litBall(view, camera, center, radius, 'glow', color, shade(color, 0.85), bias);
}
/** Flat round patch facing the viewer, made of screen-facing points. */
export function disc(view: View3d, center: [number, number, number], radius: number, color: string, opacity: number, bias = 0): void {
  // the direction across the screen and up the screen, found from the camera itself
  const o = view.at([0, 0, 0]);
  const [ex, ey, ez] = [view.at([1, 0, 0]), view.at([0, 1, 0]), view.at([0, 0, 1])];
  const unit = Math.hypot(ex.x - o.x, ez.x - o.x) || 1;
  const right = [(ex.x - o.x) / unit, 0, (ez.x - o.x) / unit];
  const up = [-(ex.y - o.y) / unit, -(ey.y - o.y) / unit, -(ez.y - o.y) / unit];
  const points = Array.from({ length: 28 }, (_, i) => { const [c, s] = [radius * Math.cos((i * Math.PI) / 14), radius * Math.sin((i * Math.PI) / 14)]; return [0, 1, 2].map((k) => center[k] + right[k] * c + up[k] * s) as [number, number, number]; });
  view.face(points, color, { opacity, bias, stroke: 'none' });
}
