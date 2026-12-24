// Shared picture: a cloud of measured positions around the nucleus, drawn as a few paths so that a thousand dots stay cheap.
import { formatNumber } from '../../../core/format';
import { chanceWithin } from '../../../core/physics/hydrogen-orbitals';
import { svgEl } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { plus: '#38bdf8', minus: '#fb923c', mixed: '#a78bfa', last: '#fde047', nucleus: '#f87171', node: '#94a3b8', good: '#4ade80', warn: '#fb923c', bar: '#38bdf8' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
export const CENTER = { cx: 128, cy: 143 };
export const REACH = 84; // px from the nucleus to the edge of the picture
const EDGE = 96; // dots farther out are left out

export const minus = (x: number, digits: number) => formatNumber(x, digits).replace('-', '−');
/** Turns a point about the vertical axis. */
export const turned = ([x, y, z]: Vec3, angle: number): Vec3 => [x * Math.cos(angle) + z * Math.sin(angle), y, z * Math.cos(angle) - x * Math.sin(angle)];

export const scaled = ([x, y, z]: Vec3, k: number): Vec3 => [x * k, y * k, z * k];

export interface Dot {
  p: Vec3; // px from the nucleus
  color: string;
}

/** Splits the dots into depth layers: those behind the nucleus go on the layer first, those in front after everything else. */
export function dots(view: View3d, layer: SVGElement, list: Dot[]): { back(): void; front(): void } {
  const parts = new Map<string, string>();
  for (const { p, color } of list) {
    if (Math.hypot(...p) > EDGE) continue;
    const q = view.at(p);
    const bin = q.depth < -28 ? 0 : q.depth < 0 ? 1 : q.depth < 28 ? 2 : 3;
    const key = `${bin}${color}`;
    parts.set(key, `${parts.get(key) ?? ''}M${q.x.toFixed(1)} ${q.y.toFixed(1)}h0`);
  }
  const add = (bins: number[]) => {
    for (const bin of bins)
      for (const [key, d] of parts)
        if (Number(key[0]) === bin) layer.append(svgEl('path', { d, stroke: key.slice(1), 'stroke-width': 1.7 + 0.4 * bin, 'stroke-linecap': 'round', opacity: 0.4 + 0.17 * bin, fill: 'none' }));
  };
  return { back: () => add([0, 1]), front: () => add([2, 3]) };
}

/** Circle of radius r px in the plane spanned by two unit vectors. */
export const ring = (r: number, a: Vec3, b: Vec3, height = 0): Vec3[] =>
  Array.from({ length: 49 }, (_, i) => {
    const [c, s] = [Math.cos((i * Math.PI) / 24) * r, Math.sin((i * Math.PI) / 24) * r];
    return [a[0] * c + b[0] * s, a[1] * c + b[1] * s + height, a[2] * c + b[2] * s];
  });

export function nucleus(view: View3d): void {
  view.ball([0, 0, 0], 3.2, COLORS.nucleus);
}

/** Share of the measured distances in each of `count` equal bins up to `max`. */
export function histogram(radii: number[], max: number, count: number): number[] {
  const bins = new Array<number>(count).fill(0);
  for (const r of radii) if (r < max) bins[Math.floor((r / max) * count)] += 1;
  return bins;
}
/** Chance of each bin from the wave function. */
export const expected = (n: number, l: number, max: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => chanceWithin(n, l, ((i + 1) * max) / count) - chanceWithin(n, l, (i * max) / count));

export const curve = (f: (x: number) => number, max: number, X: (x: number) => number, Y: (y: number) => number, parts = 120): string =>
  Array.from({ length: parts + 1 }, (_, i) => `${i ? 'L' : 'M'}${X((i * max) / parts).toFixed(1)} ${Y(f((i * max) / parts)).toFixed(1)}`).join('');
