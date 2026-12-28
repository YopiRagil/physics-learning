// Shared colours, light waves and small motions for the fluorescence scenes.
import type { Vec3, View3d } from '../../../core/view3d';
export { axes, stage } from '../../../core/stage3d';

export const COLORS = { glow: '#4ade80', heat: '#fb923c', quencher: '#c084fc', metal: '#94a3b8', floor: '#475569', upper: '#818cf8', electron: '#fde047', good: '#4ade80', warn: '#fb923c', idle: '#cbd5e1' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

/** Screen colours for wavelengths in nm, light enough to read on the dark stage. Below 400 nm is invisible; it is drawn violet. */
const HUES: [number, number[]][] = [[400, [167, 120, 250]], [450, [90, 125, 255]], [490, [56, 208, 240]], [530, [74, 222, 128]], [580, [253, 224, 71]], [610, [251, 146, 60]], [650, [248, 80, 80]], [700, [215, 55, 55]]];
export function waveColor(nm: number): string {
  const at = Math.min(700, Math.max(400, nm));
  const k = Math.max(1, HUES.findIndex(([edge]) => at <= edge));
  const [[from, a], [to, b]] = [HUES[k - 1], HUES[k]];
  return `#${a.map((part, i) => Math.round(part + ((b[i] - part) * (at - from)) / (to - from)).toString(16).padStart(2, '0')).join('')}`;
}

const part = (x: number) => x - Math.floor(x);
export const fraction = part;
const hash = (n: number) => part(Math.sin(n) * 43758.5453);
/** k-th point of a fixed random-looking sequence, each coordinate 0..1. */
export const scattered = (k: number): [number, number, number] => [hash(k * 12.9898 + 1), hash(k * 78.233 + 2), hash(k * 37.719 + 3)];
/** 0..count-1 in a fixed mixed order: position of item k. */
export function mixed(count: number): number[] {
  const order = Array.from({ length: count }, (_, k) => k).sort((a, b) => scattered(a + 500)[0] - scattered(b + 500)[0]);
  const place: number[] = [];
  order.forEach((k, i) => { place[k] = i; });
  return place;
}

/** Short wave train around `middle`, travelling along x. */
export function photon(view: View3d, middle: Vec3, color: string, length = 34, turns = 3): void {
  view.line(Array.from({ length: 41 }, (_, i): Vec3 => {
    const s = (i / 40) * 2 - 1;
    return [middle[0] + (s * length) / 2, middle[1] + 7 * Math.sin(s * turns * Math.PI) * Math.cos((s * Math.PI) / 2), middle[2]];
  }), color, 2.2, { bias: 80 });
}
