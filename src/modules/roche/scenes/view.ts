// Shared by the scenes: colours, a planet, flat rings and circles in the orbit plane (y = 0), small pieces, and graph axes.
import type { createKit } from '../../../core/scene-kit';
import { litBall } from '../../../core/globe3d';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

export { stage } from '../../../core/stage3d';

export const COLORS = { ice: '#dbeafe', piece: '#fde047', far: '#f472b6', moon: '#cbd5e1', own: '#38bdf8', tide: '#fb923c', good: '#4ade80', warn: '#fb923c', bad: '#f87171', path: '#4ade80', dim: '#94a3b8', loose: '#38bdf8' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const LIGHT: Vec3 = [-0.55, 0.45, 0.7];

/** Place in the orbit plane, counter-clockwise seen from above. */
export const onPlane = (r: number, angle: number, y = 0): Vec3 => [r * Math.cos(angle), y, -r * Math.sin(angle)];

export const planetBall = (view: View3d, camera: Camera, radius: number, color: string, center: Vec3 = [0, 0, 0]) => litBall(view, camera, center, radius, LIGHT, color);

export function band(view: View3d, inner: number, outer: number, color: string, opacity: number): void {
  const parts = 40;
  for (let i = 0; i < parts; i += 1) {
    const [a, b] = [(2 * Math.PI * i) / parts, (2 * Math.PI * (i + 1)) / parts];
    view.face([onPlane(inner, a), onPlane(outer, a), onPlane(outer, b), onPlane(inner, b)], color, { opacity, stroke: 'none' });
  }
}

export function circle(view: View3d, r: number, color: string, width = 1, dash?: string, y = 0, opacity = 1): void {
  const parts = 12;
  for (let k = 0; k < parts; k += 1) {
    view.line(Array.from({ length: 6 }, (_, i) => onPlane(r, ((k + i / 5) * 2 * Math.PI) / parts, y)), color, width, { dash, opacity });
  }
}

/** A tiny piece: a round dot that costs one element. */
export function dot(view: View3d, p: Vec3, size: number, color: string, bias = 0): void {
  view.line([p, [p[0] + 0.01, p[1], p[2]]], color, size, { bias });
}

/** Repeatable value from 0 to 1. */
export const chance = (k: number) => {
  const s = Math.sin(k * 12.9898 + 4.137) * 43758.5453;
  return s - Math.floor(s);
};

type Mark = [number, string];
/** Axes with free ranges and named marks; `log` uses a logarithmic scale on both axes. */
export function frame(kit: ReturnType<typeof createKit>, x: [number, number], y: [number, number], xMarks: Mark[], yMarks: Mark[], xName: string, yName: string, log = false) {
  const g = GRAPH;
  const f = log ? Math.log10 : (n: number) => n;
  const X = (value: number) => g.x + ((f(value) - f(x[0])) / (f(x[1]) - f(x[0]))) * g.width;
  const Y = (value: number) => g.y + g.height * (1 - (f(value) - f(y[0])) / (f(y[1]) - f(y[0])));
  kit.path(`M ${g.x} ${g.y} V ${g.y + g.height} H ${g.x + g.width}`, 'var(--c-stage-muted)', 1);
  kit.text(g.x - 20, g.y - 12, yName, 'k-muted');
  for (const [value, name] of yMarks) kit.text(g.x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
  for (const [value, name] of xMarks) kit.text(X(value), g.y + g.height + 14, name, 'k-muted', 'middle');
  kit.text(g.x + g.width / 2, g.y + g.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
}

/** Curve through the values of `y` at evenly spaced x, left out where it leaves the graph. */
export function plot(kit: ReturnType<typeof createKit>, map: { X(v: number): number; Y(v: number): number }, xs: number[], y: (x: number) => number, color: string, width = 2): void {
  let d = '';
  let open = false;
  for (const x of xs) {
    const [px, py] = [map.X(x), map.Y(y(x))];
    const inside = Number.isFinite(py) && py >= GRAPH.y - 0.5 && py <= GRAPH.y + GRAPH.height + 0.5;
    if (inside) d += `${open ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)} `;
    open = inside;
  }
  if (d) kit.path(d, color, width);
}
export const steps = (from: number, to: number, count = 60) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
