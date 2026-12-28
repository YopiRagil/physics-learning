// Shared colours, clock, log axes and the closed-shell gold cluster for the nano scenes.
import type { createKit } from '../../../core/scene-kit';
import type { Box } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { ground: '#334155', gold: '#fbbf24', inner: '#38bdf8', cube: '#38bdf8', hair: '#92400e', cell: '#4ade80', virus: '#c084fc', hot: '#fb923c', good: '#4ade80', warn: '#fb923c', bad: '#f87171', mark: '#fde047', dim: '#94a3b8', board: '#1e3a5f' };
export const GRAPH = { x: 282, y: 66, width: 102, height: 130 };
export const MUTED = 'var(--c-stage-muted)';

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const smooth = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Clock shared by the scenes: before the first tick the picture shows the state at `preview(values)` seconds. */
export function runner<V>(first: V, preview: (v: V) => number, draw: (v: V, t: number, started: boolean) => Readout, resetView: () => void, destroy: () => void) {
  let values = first;
  let time = -1;
  const show = () => draw(values, time < 0 ? preview(values) : time, time >= 0);
  const scene: Scene<V> = {
    update(next) { values = next; time = -1; return show(); },
    tick(dt) { time = Math.max(0, time) + dt; return show(); },
    reset() { time = -1; resetView(); show(); },
    destroy,
  };
  return { scene, redraw: show };
}

/** Vertical log scale from 10^low to 10^high beside a linear x axis; returns the two mapping functions. */
export function logAxes(kit: ReturnType<typeof createKit>, box: Box, xMax: number, [low, high]: [number, number], ticks: [number, string][], xName: string, yName: string) {
  const X = (x: number) => box.x + (x / xMax) * box.width;
  const Y = (y: number) => box.y + box.height * (1 - (Math.log10(y) - low) / (high - low));
  kit.path(`M ${box.x} ${box.y} V ${box.y + box.height} H ${box.x + box.width}`, MUTED, 1);
  kit.text(box.x - 20, box.y - 12, yName, 'k-muted');
  for (const [value, name] of ticks) kit.text(box.x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
  for (const u of [0.5, 1]) kit.text(X(xMax * u), box.y + box.height + 14, String(xMax * u), 'k-muted', 'middle');
  kit.text(box.x + box.width / 2, box.y + box.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
}

export interface Atom { at: [number, number, number]; shell: number }

/** Atoms of a cuboctahedral cluster; coordinates in units of the distance between neighbours. */
export function clusterAtoms(shells: number): Atom[] {
  const list: Atom[] = [];
  const n = shells;
  for (let i = -n; i <= n; i += 1) for (let j = -n; j <= n; j += 1) for (let k = -n; k <= n; k += 1) {
    if ((i + j + k) % 2) continue;
    const [a, b, c] = [Math.abs(i), Math.abs(j), Math.abs(k)];
    const shell = Math.max(a, b, c, (a + b + c) / 2);
    if (shell <= n) list.push({ at: [i / Math.SQRT2, j / Math.SQRT2, k / Math.SQRT2], shell });
  }
  return list;
}
