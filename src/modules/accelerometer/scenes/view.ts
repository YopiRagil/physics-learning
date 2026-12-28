// Shared colours, number formats and solid parts (phone, spring, graph) for the accelerometer scenes.
import { formatNumber } from '../../../core/format';
import type { createKit } from '../../../core/scene-kit';
import type { Box } from '../../../core/stage3d';
import type { Vec3, View3d } from '../../../core/view3d';

export { niceMax, stage } from '../../../core/stage3d';

export const COLORS = { body: '#64748b', screen: '#1e3a5f', mass: '#fbbf24', spring: '#cbd5e1', x: '#38bdf8', y: '#4ade80', good: '#4ade80', warn: '#fb923c', bad: '#f87171', base: '#475569', push: '#f472b6' };
export const GRAPH: Box = { x: 276, y: 66, width: 108, height: 130 };
export const TAU = 2 * Math.PI;
export const RAD = Math.PI / 180;

export const num = (x: number, digits = 2): string => formatNumber(x, digits).replace('-', '−');
/** Three significant digits, and at least all digits before the comma. */
export const sig = (x: number): string => (Math.abs(x) < 1e-12 ? '0' : num(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-9))));

/** Point of a plane that is turned by `turn` about z and centred on `center`. */
export const placed = (center: Vec3, turn: number) => (x: number, y: number, z = 0): Vec3 => [center[0] + x * Math.cos(turn) - y * Math.sin(turn), center[1] + x * Math.sin(turn) + y * Math.cos(turn), center[2] + z];

/** Zigzag spring from a to b (both in a plane of constant z). */
export function spring(view: View3d, a: Vec3, b: Vec3, width: number, bias = 0, teeth = 8): void {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [(-dy / length) * width, (dx / length) * width];
  const path = Array.from({ length: teeth + 1 }, (_, k): Vec3 => {
    const side = k === 0 || k === teeth ? 0 : k % 2 ? 1 : -1;
    return [a[0] + (dx * k) / teeth + nx * side, a[1] + (dy * k) / teeth + ny * side, a[2]];
  });
  view.line(path, COLORS.spring, 1.4, { bias });
}

export const PHONE = { width: 60, height: 104, cell: 25, shift: -16 };

/** Phone with a glass front, the sensor drawn huge inside it, and a small house on the screen whose roof is turned by `up` rad counter-clockwise from the top of the phone. */
export function phone(view: View3d, center: Vec3, turn: number, mass: [number, number], up: number): void {
  const at = placed(center, turn);
  const { width, height, cell, shift } = PHONE;
  view.box(center, [width, height, 9], COLORS.body, { turn, bias: -20 });
  const flat = (w: number, h: number, y: number, z: number): Vec3[] => [at(-w, y - h, z), at(w, y - h, z), at(w, y + h, z), at(-w, y + h, z)];
  view.face(flat(width / 2 - 3, height / 2 - 4, 0, 5), COLORS.screen, { bias: -14 });
  view.face(flat(cell, cell, shift, 5.5), '#0f172a', { bias: -4, stroke: '#94a3b8' });
  const [mx, my] = [mass[0], shift + mass[1]];
  for (const [x, y] of [[cell, 0], [-cell, 0], [0, cell], [0, -cell]]) spring(view, at(x, shift + y, 6), at(mx + Math.sign(x) * 6, my + Math.sign(y) * 6, 6), 3, 10, 6);
  view.ball(at(mx, my, 7), 7, COLORS.mass, { bias: 24 });
  const [s, c] = [Math.sin(up), Math.cos(up)];
  // `up` = 0 points to the top of the phone; the axis to the right of the house is a quarter turn clockwise from it
  const house = (x: number, y: number): Vec3 => at(x * c - y * s, 34 + x * s + y * c, 6);
  view.face([house(-7, -8), house(7, -8), house(7, 2), house(-7, 2)], '#e2e8f0', { bias: 2 });
  view.face([house(-10, 2), house(10, 2), house(0, 11)], '#f87171', { bias: 3 });
}

export interface PlotLabels {
  x: string;
  y: string;
  xMarks: number[];
  yMarks: number[];
}

/** Axes from `left` to `right` and from `low` to `high`; the horizontal axis lies at `base`. */
export function plot(kit: ReturnType<typeof createKit>, [left, right]: [number, number], [low, high]: [number, number], base: number, labels: PlotLabels) {
  const X = (value: number) => GRAPH.x + ((value - left) / (right - left)) * GRAPH.width;
  const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - (value - low) / (high - low));
  kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} M ${GRAPH.x} ${Y(base).toFixed(1)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
  kit.text(388, GRAPH.y - 12, labels.y, 'k-muted', 'end');
  for (const value of labels.yMarks) kit.text(GRAPH.x - 5, Y(value) + 3.5, num(value, 2), 'k-muted', 'end');
  for (const value of labels.xMarks) kit.text(X(value), GRAPH.y + GRAPH.height + 14, num(value, 2), 'k-muted', 'middle');
  kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, labels.x, 'k-muted', 'middle');
  const curve = (from: number, to: number, f: (x: number) => number, steps = 60) => `M ${Array.from({ length: steps + 1 }, (_, k) => {
    const x = from + ((to - from) * k) / steps;
    return `${X(x).toFixed(1)} ${Y(Math.min(high, Math.max(low, f(x)))).toFixed(1)}`;
  }).join(' L ')}`;
  return { X, Y, curve };
}
