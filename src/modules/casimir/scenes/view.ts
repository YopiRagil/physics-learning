// Shared colours, texts, graph axes, number formats and clock for the Casimir scenes.
import { formatNumber } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3, type View3d } from '../../../core/view3d';

export type Kit = ReturnType<typeof stage>['kit'];
export const COLORS = { mirror: '#94a3b8', edge: '#cbd5e1', pull: '#fbbf24', wave: '#38bdf8', open: '#a78bfa', bad: '#fb7185', good: '#4ade80', warn: '#fb923c', idle: '#e2e8f0', paper: '#f1f5f9', frame: '#475569', spring: '#4ade80' };
export const GRAPH = { x: 286, y: 66, width: 98, height: 126 };
export const END = 8; // s on screen
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, color: string): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', COLORS.pull);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', color);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}

/** Graph axes between any two limits; marks are [value, text]. */
export function graph(kit: Kit, xs: [number, number], ys: [number, number], xMarks: [number, string][], yMarks: [number, string][], xName: string, yName: string) {
  const { x, y, width, height } = GRAPH;
  const X = (value: number) => x + ((value - xs[0]) / (xs[1] - xs[0])) * width;
  const Y = (value: number) => y + height * (1 - clamp((value - ys[0]) / (ys[1] - ys[0])));
  kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
  for (const [value, name] of yMarks) kit.text(x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
  for (const [value, name] of xMarks) kit.text(X(value), y + height + 14, name, 'k-muted', 'middle');
  kit.text(388, 54, yName, 'k-muted', 'end');
  kit.text(x + width / 2 - 2, y + height + 28, xName, 'k-muted', 'middle');
  const curve = (points: [number, number][]) => points.map(([a, b], i) => `${i ? 'L' : 'M'} ${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join(' ');
  const dot = (a: number, b: number) => kit.circle(X(a), Y(b), 4, '#ffffff', '#0f172a');
  return { X, Y, curve, dot };
}
export const legend = (kit: Kit, row: 0 | 1, text: string, color?: string) => kit.text(332, 234 + 13 * row, text, 'k-muted', 'middle', color);

/** About three significant digits, without scientific notation. */
export const short = (x: number) => formatNumber(x, x >= 100 ? 0 : x >= 10 ? 1 : x >= 1 ? 2 : x >= 0.1 ? 3 : 4);
const PREFIX: [number, string][] = [[1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
/** Value with a fitting SI prefix, as [number, unit]. */
export function si(value: number, unit: string): [string, string] {
  const [size, prefix] = PREFIX.find(([s]) => value >= s * 0.9995) ?? PREFIX[PREFIX.length - 1];
  return [short(value / size), prefix + unit];
}
export const both = (value: number, unit: string) => si(value, unit).join(' ');

/** Zigzag spring standing at x, z between two heights. */
export function spring(view: View3d, [x, , z]: Vec3, low: number, high: number, color: string, bias = 0): void {
  const turns = 7;
  const points = Array.from({ length: turns * 2 + 1 }, (_, i): Vec3 => [x + (i === 0 || i === turns * 2 ? 0 : i % 2 ? 5 : -5), low + ((high - low) * i) / (turns * 2), z]);
  view.line(points, color, 1.8, { bias });
}

export interface Frame<V> { kit: Kit; view: View3d; v: V; time: number }
/** A scene whose picture is a function of the settings and the time 0..END; before the first run it shows `END`. */
export function film<V>(host: HTMLElement, label: string, camera: Camera, first: V, draw: (frame: Frame<V>) => Readout, endless: (v: V) => boolean = () => false): Scene<V> {
  const { kit, view, svg } = stage(host, label, camera);
  const orbit = attachOrbit(svg, camera, () => show(), { yaw: 0.3, pitch: [0.12, 0.8] });
  let v = first;
  let played: number | null = null;
  const show = (): Readout => {
    kit.clear();
    const done = played !== null && played >= END && !endless(v);
    return { ...draw({ kit, view, v, time: played ?? (endless(v) ? 0 : END) }), done };
  };
  return {
    update(values) { v = values; played = null; return show(); },
    tick(dt) {
      if (played === null || (played >= END && !endless(v))) played = 0;
      played = endless(v) ? played + dt : Math.min(END, played + dt);
      return show();
    },
    reset() { played = null; orbit.reset(); show(); },
    destroy: kit.destroy,
  };
}
