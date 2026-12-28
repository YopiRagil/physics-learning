// Shared by the scenes: colours, headings, dots, and lensed images drawn as one filled outline.
import type { createKit } from '../../../core/scene-kit';
import { svgEl } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';
export type Kit = ReturnType<typeof createKit>;

export const COLORS = { lens: '#fbbf24', source: '#7dd3fc', image: '#38bdf8', ray: '#fde047', true: '#f472b6', good: '#4ade80', warn: '#fb923c', dim: '#94a3b8', earth: '#3b82f6', newton: '#fb923c' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
/** Small frame that shows the sky as seen from Earth. */
export const SKY = { x: 330, y: 130, half: 54 };

export function headline(kit: Kit, title: string, right: string, line: string, status: string, tone: string, caption: string): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', tone);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', tone);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}

export function skyFrame(kit: Kit): void {
  kit.rect(SKY.x - SKY.half, SKY.y - SKY.half, 2 * SKY.half, 2 * SKY.half, '#0b1220', '#475569');
  kit.text(SKY.x, SKY.y - SKY.half - 8, 'terlihat dari Bumi', 'k-muted', 'middle');
}

const closed = (points: { x: number; y: number }[]) => `M ${points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')} Z`;
export const outlinePath = (shapes: { x: number; y: number }[][]) => shapes.map(closed).join(' ');
/** Two outlines that lie inside each other leave a ring; apart they are two filled images. */
export function fillShapes(kit: Kit, d: string, color: string, opacity = 1): void {
  kit.layer.append(svgEl('path', { d, fill: color, 'fill-rule': 'evenodd', opacity }));
}

export function dashedCircle(kit: Kit, x: number, y: number, r: number, color: string, dash = '3 3'): void {
  kit.layer.append(svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill: 'none', stroke: color, 'stroke-width': 1.3, 'stroke-dasharray': dash }));
}

export const between = (a: Vec3, b: Vec3, s: number): Vec3 => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];

/** Points of light that run along a path of straight parts; `s` from 0 to 1 is the share of the way along x. */
export function onPath(path: Vec3[], s: number): Vec3 {
  const x = path[0][0] + (path[path.length - 1][0] - path[0][0]) * s;
  const i = Math.max(1, path.findIndex((p, k) => k > 0 && p[0] >= x - 1e-9));
  return between(path[i - 1], path[i], (x - path[i - 1][0]) / (path[i][0] - path[i - 1][0]));
}

export function circle3d(view: View3d, at: (angle: number) => Vec3, color: string, width: number, dash?: string, bias = 0): void {
  view.line(Array.from({ length: 49 }, (_, i) => at((2 * Math.PI * i) / 48)), color, width, { dash, bias });
}

export const pathOf = (points: [number, number][]) => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;
