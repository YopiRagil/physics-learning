// Shared colours, clock and small helpers of the fermion and boson scenes.
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import type { Kind } from '../../../core/physics/quantum-gases';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS: Record<Kind, string> & Record<'good' | 'warn' | 'heat' | 'step' | 'line' | 'cloud', string> = {
  fermion: '#38bdf8', boson: '#fde047', classical: '#cbd5e1', good: '#4ade80', warn: '#fb923c', heat: '#fb923c', step: '#475569', line: '#94a3b8', cloud: '#7dd3fc',
};
export const NAMES: Record<Kind, string> = { fermion: 'fermion', boson: 'boson', classical: 'partikel biasa' };
export const GRAPH = { x: 284, y: 66, width: 104, height: 128 };

export const part = (x: number): number => x - Math.floor(x);
export const hash = (n: number): number => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1): number => Math.min(high, Math.max(low, x));
export const ease = (x: number): number => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const curve = (points: [number, number][]): string => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
/** Percent that never claims 0% or 100% for a share that only comes close. */
export const percent = (share: number): string => {
  const p = share * 100;
  if (p <= 0) return '0%';
  if (p < 0.01) return 'kurang dari 0,01%';
  if (p > 99.9 && p < 100) return 'lebih dari 99,9%';
  return `${formatNumber(p, p < 1 ? 2 : p < 10 ? 1 : p < 99 ? 0 : 1)}%`;
};

/** Clock: before the first tick the picture shows the final state; `end` seconds of play lead there. */
export function runner<V>(first: V, end: number, prepare: (v: V) => void, draw: (v: V, t: number) => Readout, resetView: () => void, destroy: () => void) {
  let values = first;
  let played: number | null = null;
  prepare(first);
  const show = (): Readout => ({ ...draw(values, played ?? end), done: played !== null && played >= end });
  const scene: Scene<V> = {
    update(next) { values = next; prepare(next); played = null; return show(); },
    tick(dt) { if (played === null || played >= end) played = 0; played = Math.min(end, played + dt); return show(); },
    reset() { played = null; resetView(); show(); },
    destroy,
  };
  return { scene, redraw: show };
}
