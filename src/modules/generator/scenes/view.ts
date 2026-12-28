// Shared colours, number formats and solid parts (coil, magnet, wire with moving points, graph) for the generator scenes.
import { formatNumber } from '../../../core/format';
import type { createKit } from '../../../core/scene-kit';
import type { Box } from '../../../core/stage3d';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export { niceMax, stage } from '../../../core/stage3d';

export const COLORS = { north: '#ef4444', south: '#60a5fa', copper: '#d97706', steel: '#94a3b8', wire: '#cbd5e1', lamp: '#fde047', induced: '#38bdf8', good: '#4ade80', warn: '#fb923c', bad: '#f87171', base: '#475569' };
/** Phases A, B, C. */
export const PHASES = ['#f87171', '#fbbf24', '#60a5fa'];
export const NAMES = ['A', 'B', 'C'];
export const GRAPH: Box = { x: 276, y: 66, width: 108, height: 130 };
export const TAU = 2 * Math.PI;

/** Three significant digits, and at least all digits before the comma. */
export const sig = (x: number): string => (Math.abs(x) < 1e-9 ? '0' : formatNumber(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-9))).replace('-', '−'));

export const mix = (from: string, to: string, part: number): string => {
  const [a, b] = [from, to].map((hex) => Number.parseInt(hex.slice(1), 16));
  const at = (shift: number) => Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * Math.min(1, Math.max(0, part)));
  return `#${[16, 8, 0].map((shift) => at(shift).toString(16).padStart(2, '0')).join('')}`;
};

/** Coil with its axis along x, wound so that a current that runs from the left end to the right end makes a field to the right. */
export function coil(view: View3d, x0: number, y: number, length: number, radius: number, loops: number): void {
  const steps = loops * 16;
  const at = (k: number): Vec3 => {
    const angle = (TAU * loops * k) / steps;
    return [x0 + (length * k) / steps, y + radius * Math.cos(angle), radius * Math.sin(angle)];
  };
  for (let k = 0; k < steps; k += 4) {
    const strand = [0, 1, 2, 3, 4].map((j) => at(k + j));
    const near = view.at(strand[2]).depth > view.at([strand[2][0], y, 0]).depth;
    view.line(strand, near ? COLORS.copper : shade(COLORS.copper, 0.5), 2.6, { bias: near ? 14 : -14 });
  }
}

/** Bar magnet in the xy plane, its north end pointing along `turn`. */
export function magnet(view: View3d, [x, y, z]: Vec3, length: number, width: number, turn: number, bias = 0): void {
  for (const end of [1, -1]) {
    const reach = (end * length) / 4;
    view.box([x + reach * Math.cos(turn), y + reach * Math.sin(turn), z], [length / 2, width, 14], end > 0 ? COLORS.north : COLORS.south, { turn, bias });
  }
}

/** Points on a wire that have moved `shift` along it: they show the way of the current. */
export function flow(view: View3d, path: Vec3[], shift: number, spacing = 17): void {
  view.line(path, COLORS.wire, 2, { bias: -2 });
  const lengths = path.slice(1).map((p, k) => Math.hypot(p[0] - path[k][0], p[1] - path[k][1], p[2] - path[k][2]));
  const total = lengths.reduce((sum, l) => sum + l, 0);
  for (let s = ((shift % spacing) + spacing) % spacing; s < total; s += spacing) {
    let rest = s;
    let k = 0;
    while (k < lengths.length - 1 && rest > lengths[k]) rest -= lengths[k++];
    const u = rest / lengths[k];
    const [a, b] = [path[k], path[k + 1]];
    view.ball([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], 2.6, COLORS.lamp, { bias: 30 });
  }
}

export interface PlotLabels {
  x: string;
  y: string;
  /** Marks on the axes. */
  xMarks: number[];
  yMarks: number[];
}

/** Axes from 0 to `xMax` and from `low` to `high`, with the horizontal axis drawn at `base`. */
export function plot(kit: ReturnType<typeof createKit>, xMax: number, low: number, high: number, base: number, labels: PlotLabels) {
  const X = (value: number) => GRAPH.x + (value / xMax) * GRAPH.width;
  const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - (value - low) / (high - low));
  kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} M ${GRAPH.x} ${Y(base).toFixed(1)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
  kit.text(388, GRAPH.y - 12, labels.y, 'k-muted', 'end');
  for (const value of labels.yMarks) kit.text(GRAPH.x - 5, Y(value) + 3.5, formatNumber(value, 1).replace('-', '−'), 'k-muted', 'end');
  for (const value of labels.xMarks) kit.text(X(value), GRAPH.y + GRAPH.height + 14, formatNumber(value, 1), 'k-muted', 'middle');
  kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, labels.x, 'k-muted', 'middle');
  return { X, Y };
}

/** Path of y(x) for x from 0 to `to` in `steps` parts. */
export const curve = (to: number, steps: number, X: (x: number) => number, Y: (y: number) => number, f: (x: number) => number): string =>
  `M ${Array.from({ length: steps + 1 }, (_, k) => `${X((to * k) / steps).toFixed(1)} ${Y(f((to * k) / steps)).toFixed(1)}`).join(' L ')}`;
