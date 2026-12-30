// Shared colours, texts, graph axes, digital displays, sheet drawing and clock for the quantum Hall scenes.
import { formatNumber } from '../../../core/format';
import { R_K, sheet, ordinary } from '../../../core/physics/quantum-hall';
import type { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
export { stage } from '../../../core/stage3d';

export type Kit = ReturnType<typeof stage>['kit'];
export const COLORS = { electron: '#67e8f9', hall: '#fbbf24', along: '#4ade80', field: '#a78bfa', plate: '#33506f', thick: '#64748b', plain: '#94a3b8', good: '#4ade80', warn: '#fb923c', idle: '#e2e8f0' };
export const GRAPH = { x: 284, y: 66, width: 100, height: 126 };
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const part = (x: number) => x - Math.floor(x);
export const DENSITY = 1e15; // per m^2, unit of the density sliders

/** Resistance for a line of text: kΩ above 1000 Ω, and no false "0". */
export const ohms = (r: number, digits = 2) => (r >= 1000 ? `${formatNumber(r / 1000, digits)} kΩ` : r < 1 ? '< 1 Ω' : `${formatNumber(r, 0)} Ω`);
/** Value of a step, Ω. */
export const stepText = (nu: number, digits = 0) => `${formatNumber(R_K / nu, digits)} Ω`;

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, color: string, rightColor = COLORS.hall): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', rightColor);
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

/** A digital meter with a name above the number. */
export function meter(kit: Kit, x: number, width: number, name: string, value: string, color: string): void {
  kit.rect(x, 224, width, 32, '#020617', '#475569', 4);
  kit.text(x + width / 2, 235, name, 'k-muted', 'middle');
  kit.text(x + width / 2, 250, value, 'k-strong', 'middle', color);
}

/** Both resistances; below 1 T, where the steps are far too fine to draw, the ordinary line is used. */
export const measured = (density: number, field: number, kelvin: number) => (field < 1 ? { hall: ordinary(density, field), along: 0 } : sheet(density, field, kelvin));

/** Curves of both resistances, kΩ against T, kept until the settings change. */
export function curves() {
  const store = new Map<string, { hall: [number, number][]; along: [number, number][] }>();
  return (density: number, kelvin: number) => {
    const key = `${density}/${kelvin}`;
    let found = store.get(key);
    if (!found) {
      const all = Array.from({ length: 91 }, (_, i) => { const b = 1 + i / 10; return { b, ...sheet(density, b, kelvin) }; });
      found = { hall: [[0, 0], ...all.map((p): [number, number] => [p.b, p.hall / 1000])], along: all.map((p): [number, number] => [p.b, p.along / 1000]) };
      if (store.size > 12) store.clear();
      store.set(key, found);
    }
    return found;
  };
}

/** Flat plate with its top at y = 0, magnet rings, field arrows as long as the field is strong, and four contacts. */
export function plate(view: View3d, field: number, color: string, thickness: number, size: [number, number] = [170, 92]): void {
  const [w, d] = size;
  view.box([0, -thickness / 2, 0], [w, thickness, d], color, { bias: -400 });
  for (const y of [-46, 62]) {
    const ring: Vec3[] = Array.from({ length: 37 }, (_, i) => [98 * Math.cos((i * Math.PI) / 18), y, 62 * Math.sin((i * Math.PI) / 18)]);
    view.line(ring, '#7c5cc4', 5, { opacity: 0.55, bias: y < 0 ? -900 : 500 });
  }
  for (const x of [-60, 0, 60]) for (const z of [-26, 26]) view.arrow([x, 1, z], [x, 6 + 4 * field, z], COLORS.field, 1.8, { opacity: 0.6, bias: 250 });
  for (const z of [-d / 2, d / 2]) view.box([20, 2, z], [9, 7, 6], '#e2e8f0', { bias: 40 });
}

/** Clock shared by the scenes: before the first tick the picture shows the state at `preview(values)` seconds; it stops at `end`. */
export function runner<V>(first: V, preview: (v: V) => number, end: number, draw: (v: V, t: number) => Readout, resetView: () => void, destroy: () => void, prepare: (v: V) => void = () => {}) {
  let values = first;
  let time = -1;
  const show = () => ({ ...draw(values, time < 0 ? preview(values) : time), done: time >= end });
  const scene: Scene<V> = {
    update(next) { values = next; time = -1; prepare(next); return show(); },
    tick(dt) { time = time < 0 || time >= end ? dt : Math.min(end, time + dt); return show(); },
    reset() { time = -1; resetView(); show(); },
    destroy,
  };
  return { scene, redraw: show };
}
