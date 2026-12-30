// Shared colours, texts, graph axes, clock and apparatus parts for the Aharonov-Bohm scenes.
import { formatNumber } from '../../../core/format';
import type { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
export { stage } from '../../../core/stage3d';

export type Kit = ReturnType<typeof stage>['kit'];
export const COLORS = { electron: '#67e8f9', one: '#fb923c', two: '#38bdf8', magnet: '#a78bfa', field: '#c4b5fd', potential: '#4ade80', plate: '#475569', screen: '#1e293b', shield: '#94a3b8', mark: '#fde047', good: '#4ade80', warn: '#fb923c', idle: '#e2e8f0' };
export const GRAPH = { x: 284, y: 66, width: 100, height: 126 };
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const part = (x: number) => x - Math.floor(x);
export const span = (from: number, to: number, count: number) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
/** Number with a real minus sign. */
export const num = (x: number, digits = 2) => formatNumber(x, digits).replace('-', '−');

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, color: string, rightColor = COLORS.mark): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', rightColor);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', color);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}

/** Graph axes between any two limits; marks are [value, text]. */
export function graph(kit: Kit, xs: [number, number], ys: [number, number], xMarks: [number, string][], yMarks: [number, string][], xName: string, yName: string) {
  const { x, y, width, height } = GRAPH;
  const X = (value: number) => x + clamp((value - xs[0]) / (xs[1] - xs[0])) * width;
  const Y = (value: number) => y + height * (1 - clamp((value - ys[0]) / (ys[1] - ys[0])));
  kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
  for (const [value, name] of yMarks) kit.text(x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
  for (const [value, name] of xMarks) kit.text(X(value), y + height + 14, name, 'k-muted', 'middle');
  kit.text(388, 54, yName, 'k-muted', 'end');
  kit.text(x + width / 2 - 2, y + height + 28, xName, 'k-muted', 'middle');
  const curve = (points: [number, number][]) => points.map(([a, b], i) => `${i ? 'L' : 'M'} ${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join(' ');
  return { X, Y, curve };
}
export const legend = (kit: Kit, row: 0 | 1, text: string, color?: string) => kit.text(332, 236 + 13 * row, text, 'k-muted', 'middle', color);

/** Clock hand on a dial; the angle runs clockwise from the top for a growing phase. */
export function hand(kit: Kit, x: number, y: number, length: number, angle: number, color: string, width = 2.4): [number, number] {
  const end: [number, number] = [x + length * Math.sin(angle), y - length * Math.cos(angle)];
  kit.line(x, y, end[0], end[1], color, width);
  kit.circle(end[0], end[1], width, color);
  return end;
}

// ---- apparatus along x: source, plate with two slits, screen; sideways is z
export const PLACE = { source: -112, plate: -22, screen: 104, slit: 17, half: 60, tall: 34 };

/** Plate with two slits; `open` tells whether the left (-z) and right (+z) slit let electrons through. */
export function plate(view: View3d, open: [boolean, boolean] = [true, true]): void {
  const { plate: x, slit, tall } = PLACE;
  const wide = 40;
  const wall = (from: number, to: number) => view.box([x, 0, (from + to) / 2], [4, 2 * tall, to - from], COLORS.plate, { bias: 2 });
  wall(-wide, -slit - 3);
  wall(-slit + 3, slit - 3);
  wall(slit + 3, wide);
  if (!open[0]) wall(-slit - 3, -slit + 3);
  if (!open[1]) wall(slit - 3, slit + 3);
}

/** Slim upright magnet right behind the plate; the arrow inside shows the field direction. */
export function magnet(view: View3d, x: number, steps: number, radius = 5): void {
  view.cylinder([x, -30, 0], radius, 60, COLORS.magnet, { bias: 6, top: '#ddd6fe' });
  if (steps) view.arrow([x, -20 * Math.sign(steps), 0], [x, 20 * Math.sign(steps), 0], '#ffffff', 3, { bias: 40 });
}

export function source(view: View3d): void {
  view.box([PLACE.source - 8, 0, 0], [18, 16, 16], '#64748b', { bias: 1 });
  view.ball([PLACE.source + 2, 0, 0], 3, COLORS.electron, { bias: 4 });
}

/** Screen painted with a smooth pattern between -reach and reach stripe gaps, seen from the source side. */
export function paintedScreen(view: View3d, pattern: (u: number) => number, reach: number): void {
  const { screen: x, half, tall } = PLACE;
  view.face([[x + 1, -tall - 3, -half - 3], [x + 1, tall + 3, -half - 3], [x + 1, tall + 3, half + 3], [x + 1, -tall - 3, half + 3]], '#64748b', { bias: -300 });
  const parts = 50;
  for (let i = 0; i < parts; i += 1) {
    const [a, b] = [(2 * i) / parts - 1, (2 * (i + 1)) / parts - 1];
    const p = clamp(pattern(((a + b) / 2) * reach));
    const mix = [15 + 88 * p, 23 + 209 * p, 42 + 207 * p].map(Math.round);
    view.face([[x, -tall, a * half], [x, tall, a * half], [x, tall, b * half], [x, -tall, b * half]], `rgb(${mix.join(',')})`, { bias: -290 });
  }
}

export const arc = (x: number, z: number, radius: number, from: number, to: number, y = 0): Vec3[] => span(from, to, 12).map((a) => [x + radius * Math.cos(a), y, z + radius * Math.sin(a)] as Vec3);

/** Clock shared by the scenes: before the first tick the picture shows the state at `preview` seconds; it stops at `end`. */
export function runner<V>(first: V, preview: (v: V) => number, end: (v: V) => number, draw: (v: V, t: number) => Readout, resetView: () => void, destroy: () => void) {
  let values = first;
  let time = -1;
  const show = (): Readout => ({ ...draw(values, time < 0 ? preview(values) : time), done: time >= end(values) });
  const scene: Scene<V> = {
    update(next) { values = next; time = -1; return show(); },
    tick(dt) { if (time < 0 || time >= end(values)) time = 0; time = Math.min(end(values), time + dt); return show(); },
    reset() { time = -1; resetView(); show(); },
    destroy,
  };
  return { scene, redraw: show };
}
