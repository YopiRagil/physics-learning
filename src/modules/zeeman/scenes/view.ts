// Shared colours, texts, the eyepiece with its brightness curve, the level shelves and the clock for the Zeeman scenes.
import { peak } from '../../../core/physics/zeeman';
import { formatNumber } from '../../../core/format';
import type { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type View3d } from '../../../core/view3d';
export { stage } from '../../../core/stage3d';

export type Kit = ReturnType<typeof stage>['kit'];
/** Marker colours: shorter wave, unmoved, longer wave. */
export const COLORS = { short: '#60a5fa', same: '#fbbf24', long: '#f87171', field: '#38bdf8', good: '#4ade80', warn: '#fb923c', idle: '#e2e8f0', metal: '#94a3b8', shelf: '#4f7fb5', low: '#6d5aa8', electron: '#67e8f9' };
export const PANEL = { x: 280, width: 104, eye: 62, eyeHeight: 44, curve: 114, curveHeight: 76 };
export const END = 10; // s on screen
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const ease = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const num = (x: number, digits = 2) => formatNumber(x, digits).replace('-', '−');
export const half = (m: number) => (Number.isInteger(m) ? num(m, 0) : `${m < 0 ? '−' : ''}${Math.abs(m) * 2}/2`);
export const colorOf = (q: number) => (q === 0 ? COLORS.same : q > 0 ? COLORS.short : COLORS.long);

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, color: string): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', COLORS.same);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', color);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}
export const legend = (kit: Kit, row: 0 | 1 | 2, text: string, color?: string) => kit.text(332, 230 + 12 * row, text, 'k-muted', 'middle', color);

export interface Glow { at: number; weight: number; color: string }

/** What the eyepiece shows (top) and the brightness curve (below). `span` is the distance from the middle to the edge. */
export function eyepiece(kit: Kit, lines: Glow[], width: number, span: number, marks: [number, string][], name: string, title = 'di lubang intip', top = 1): (value: number) => number {
  const { x, width: w, eye, eyeHeight, curve, curveHeight } = PANEL;
  const X = (value: number) => x + w * (0.5 + value / (2 * span));
  kit.text(x + w / 2, 54, title, 'k-muted', 'middle');
  kit.rect(x, eye, w, eyeHeight, '#020617', '#475569', 2);
  // a line narrower than the drawing still gets 2.4 px
  const seen = Math.max(width, (2.4 / w) * 2 * span);
  for (const l of lines) {
    if (l.weight < 0.002 || Math.abs(l.at) > span) continue;
    const px = (seen / (2 * span)) * w;
    const light = clamp(l.weight / top) ** 0.6;
    for (const [grow, dim] of [[2, 0.1], [1.6, 0.16], [1.25, 0.24], [0.9, 0.36], [0.5, 0.5]]) {
      const [a, b] = [Math.max(x, X(l.at) - (px * grow) / 2), Math.min(x + w, X(l.at) + (px * grow) / 2)];
      kit.path(`M ${a.toFixed(1)} ${eye + 3} H ${b.toFixed(1)} V ${eye + eyeHeight - 3} H ${a.toFixed(1)} Z`, 'none', 0, `color-mix(in srgb, ${l.color} ${Math.round(100 * light * dim)}%, transparent)`);
    }
  }
  const base = curve + curveHeight;
  const grid = new Set(Array.from({ length: 105 }, (_, i) => -span + (2 * span * i) / 104));
  for (const l of lines) for (const d of [-1, -0.5, 0, 0.5, 1]) if (Math.abs(l.at + d * seen) < span) grid.add(l.at + d * seen);
  const points = [...grid].sort((a, b) => a - b).map((v) => {
    const sum = lines.reduce((all, l) => all + l.weight * peak(v - l.at, seen), 0);
    return `${X(v).toFixed(1)} ${(base - (curveHeight - 4) * Math.min(1, sum / top)).toFixed(1)}`;
  });
  kit.path(`M ${points.join(' L ')}`, '#e2e8f0', 1.6);
  kit.path(`M ${x} ${base} H ${x + w}`, 'var(--c-stage-muted)', 1);
  for (const [value, text] of marks) { kit.line(X(value), base, X(value), base + 3, 'var(--c-stage-muted)', 1); kit.text(X(value), base + 13, text, 'k-muted', 'middle'); }
  kit.text(x + w / 2, base + 24, name, 'k-muted', 'middle');
  return X;
}

/** One level: a shelf for the state m at height `y`, 38 px per step of m. */
export function shelf(view: View3d, m: number, y: number, color: string, bias = 0): void {
  view.box([m * 38, y - 2.5, 0], [28, 5, 34], color, { bias });
}

/** Wave packet between two points, bending in the direction of y. */
export function photon(view: View3d, x: number, y: number, z: number, color: string, phase: number, bias = 300): void {
  view.line(Array.from({ length: 25 }, (_, i) => [x + (i - 12) * 1.3, y + 6 * Math.sin(i * 0.9 - phase) * Math.exp(-(((i - 12) / 7) ** 2)), z] as const), color, 2.2, { bias });
}

/** Clock shared by all scenes: at rest it shows `rest` seconds, Mulai plays 0..END once. */
export function clocked<V>(kit: Kit, svg: SVGSVGElement, camera: Camera, first: V, rest: (v: V) => number, paint: (v: V, time: number, playing: boolean) => Readout, limits = { yaw: 0.3, pitch: [0.15, 0.9] as [number, number] }): Scene<V> {
  let v = first;
  let played: number | null = null;
  const draw = (): Readout => {
    kit.clear();
    return { ...paint(v, played ?? rest(v), played !== null), done: played !== null && played >= END };
  };
  const orbit = attachOrbit(svg, camera, () => draw(), limits);
  return {
    update(values) { v = values; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
