// Shared colours, texts and clock of the neutrino scenes.
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import type { stage } from '../../../core/stage3d';
import { screenAxes } from '../../../core/globe3d';
import type { Camera, Vec3, View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export type Kit = ReturnType<typeof stage>['kit'];
export const COLORS = { electron: '#38bdf8', other: '#fb923c', hit: '#fde047', sun: '#fbbf24', earth: '#2563eb', lead: '#64748b', water: '#0e4a6b', light: '#7dd3fc', skin: '#d6a07a', steel: '#64748b', good: '#4ade80', warn: '#fb923c' };
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export const fraction = (x: number) => x - Math.floor(x);
/** Fixed random-looking number 0..1 for item k. */
export const hash = (k: number) => fraction(Math.sin(k * 12.9898 + 4.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const mix = (a: string, b: string, u: number) => `#${[1, 3, 5].map((i) => { const [p, q] = [a, b].map((c) => Number.parseInt(c.slice(i, i + 2), 16)); return Math.round(p + (q - p) * clamp(u)).toString(16).padStart(2, '0'); }).join('')}`;
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
/** Percentage 0..100 that never rounds a real rest away to 0 or 100. */
export function percent(share: number): string {
  const p = 100 * share;
  if (p > 0 && p < 0.1) return 'kurang dari 0,1%';
  if (p < 100 && p > 99.9) return 'lebih dari 99,9%';
  return `${formatNumber(p, p < 10 || p > 90 || Math.abs(p - 50) < 5 ? 1 : 0)}%`;
}

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, good: boolean, color = COLORS.hit): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', color);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', good ? COLORS.good : COLORS.warn);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}

/** Times of chance events with mean number `mean` between 0 and 1 (as a share of the run), from a fixed list. */
export function events(mean: number, seed: number): number[] {
  const list: number[] = [];
  for (let k = 0, t = 0; k < 600; k += 1) {
    t -= Math.log(1 - 0.999 * hash(k * 7.3 + seed)) / mean;
    if (t > 1) break;
    list.push(t);
  }
  return list;
}

/** A flat round patch that always faces the learner: glows and see-through spheres. */
export function disc(view: View3d, camera: Camera, at: Vec3, radius: number, color: string, opacity: number, bias = 0): void {
  const { right, up } = screenAxes(camera);
  const corner = (i: number): Vec3 => { const [c, s] = [radius * Math.cos((i * Math.PI) / 18), radius * Math.sin((i * Math.PI) / 18)]; return [at[0] + c * right[0] + s * up[0], at[1] + c * right[1] + s * up[1], at[2] + c * right[2] + s * up[2]]; };
  view.face(Array.from({ length: 36 }, (_, i) => corner(i)), color, { opacity, bias });
}

/** A yellow flash that fades after an event; `age` in s. */
export function flash(view: View3d, camera: Camera, at: Vec3, age: number): void {
  if (age < 0 || age > 0.7) return;
  disc(view, camera, at, 4 + 14 * age, COLORS.hit, 0.9 * (1 - age / 0.7), 400);
}

/** Clock shared by the scenes: before the first tick the picture shows the state at `preview` seconds; it ends after `end` s. */
export function runner<V>(first: V, preview: number, end: number, draw: (v: V, t: number) => Readout, resetView: () => void, destroy: () => void) {
  let values = first;
  let time = -1;
  const show = () => ({ ...draw(values, time < 0 ? preview : time), done: time >= end });
  const scene: Scene<V> = {
    update(next) { values = next; time = -1; return show(); },
    tick(dt) { time = time < 0 || time >= end ? dt : Math.min(end, time + dt); return show(); },
    reset() { time = -1; resetView(); show(); },
    destroy,
  };
  return { scene, redraw: show };
}
