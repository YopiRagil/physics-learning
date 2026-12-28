// Shared colours, graph frame, streamlines and clock for the convection scenes.
import type { Readout, Scene } from '../../../core/types';
import type { createKit } from '../../../core/scene-kit';
import type { Camera, Vec3, View3d } from '../../../core/view3d';
export { niceMax, stage } from '../../../core/stage3d';

export const COLORS = { hot: '#fb923c', cold: '#38bdf8', plate: '#64748b', pot: '#94a3b8', rice: '#fef9c3', mark: '#fde047', good: '#4ade80', calm: '#cbd5e1', warn: '#fb923c', bad: '#f87171', twin: '#f472b6', path: '#38bdf8' };
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

const STOPS = [[37, 99, 235], [100, 90, 170], [249, 115, 22]];
/** Colour of a temperature: 0 is cold (blue), 1 is hot (orange). */
export function heat(value: number): string {
  const u = clamp(value) * 2;
  const i = Math.min(1, Math.floor(u));
  const rgb = STOPS[i].map((c, k) => Math.round(c + (STOPS[i + 1][k] - c) * (u - i)));
  return `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/** Axes with free ranges; marks are [value, text] pairs. */
export function frame(kit: ReturnType<typeof createKit>, [x0, x1]: [number, number], [y0, y1]: [number, number], xMarks: [number, string][], yMarks: [number, string][], xName: string, yName: string) {
  const X = (value: number) => GRAPH.x + ((value - x0) / (x1 - x0)) * GRAPH.width;
  const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - (value - y0) / (y1 - y0));
  kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
  kit.text(GRAPH.x - 20, GRAPH.y - 12, yName, 'k-muted');
  for (const [value, text] of yMarks) kit.text(GRAPH.x - 5, Y(value) + 3.5, text, 'k-muted', 'end');
  for (const [value, text] of xMarks) kit.text(X(value), GRAPH.y + GRAPH.height + 14, text, 'k-muted', 'middle');
  kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
}

const POINTS = 48;
/** Closed streamlines of the flow sin(πx) sin(πy) in a unit cell, as points equally spaced in time; they rise at x = 0. */
const LOOPS = [0.12, 0.2, 0.29, 0.38].map((start) => {
  const path: [number, number][] = [];
  let [x, y] = [start, 0.5];
  const go = (px: number, py: number): [number, number] => [-Math.sin(Math.PI * px) * Math.cos(Math.PI * py), Math.cos(Math.PI * px) * Math.sin(Math.PI * py)];
  const h = 0.004;
  // follow the flow until it has crossed the middle height upward again
  for (let i = 0; i < 4000; i += 1) {
    path.push([x, y]);
    const [ax, ay] = go(x, y);
    const [bx, by] = go(x + (h / 2) * ax, y + (h / 2) * ay);
    const next: [number, number] = [x + h * bx, y + h * by];
    if (i > 50 && y < 0.5 && next[1] >= 0.5 && x < 0.5) break;
    [x, y] = next;
  }
  return Array.from({ length: POINTS }, (_, i) => path[Math.floor((i * path.length) / POINTS)]);
});

/** Place in the unit cell after `phase` turns on loop number `loop`. */
export function onLoop(loop: number, phase: number): [number, number] {
  const line = LOOPS[loop % LOOPS.length];
  const u = part(phase) * POINTS;
  const i = Math.floor(u) % POINTS;
  const [a, b] = [line[i], line[(i + 1) % POINTS]];
  return [a[0] + (b[0] - a[0]) * (u - i), a[1] + (b[1] - a[1]) * (u - i)];
}

export interface Slab { x: number; y: number; width: number; height: number; depth: number }

/** Paints a temperature field on the front and on the visible side of a layer. `field(u, w)`: u along the width, w upward, both 0..1. */
export function paintLayer(view: View3d, camera: Camera, s: Slab, field: (u: number, w: number) => number, columns: number, rows: number): void {
  const left = s.x - s.width / 2;
  const front = s.depth / 2;
  for (let j = 0; j < rows; j += 1) {
    const [low, high] = [s.y + (j / rows) * s.height, s.y + ((j + 1) / rows) * s.height];
    for (let i = 0; i < columns; i += 1) {
      const [a, b] = [left + (i / columns) * s.width, left + ((i + 1) / columns) * s.width];
      view.face([[a, low, front], [b, low, front], [b, high, front], [a, high, front]], heat(field((i + 0.5) / columns, (j + 0.5) / rows)), { bias: -200 });
    }
    const end = camera.yaw > 0 ? left : left + s.width;
    view.face([[end, low, -front], [end, low, front], [end, high, front], [end, high, -front]], heat(field(camera.yaw > 0 ? 0 : 1, (j + 0.5) / rows) * 0.92), { bias: -210 });
  }
}

/** Hot plate under and cold plate over a layer. */
export function plates(view: View3d, s: Slab, bottom: string, top: string): void {
  view.box([s.x, s.y - 4, 0], [s.width + 8, 8, s.depth + 8], bottom, { bias: -400 });
  view.box([s.x, s.y + s.height + 3, 0], [s.width + 8, 6, s.depth + 8], top, { bias: 40 });
}

export const at = (s: Slab, u: number, w: number, z: number): Vec3 => [s.x - s.width / 2 + u * s.width, s.y + w * s.height, z];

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
