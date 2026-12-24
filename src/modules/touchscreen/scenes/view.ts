// Shared colours and helpers for these scenes.
import type { Vec3 } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { glass: '#7dd3fc', drive: '#f97316', sense: '#3b82f6', skin: '#d6a27c', field: '#fde047', taken: '#4ade80', good: '#4ade80', warn: '#fb923c', bad: '#f87171', muted: '#64748b', idle: '#475569' };

/** Points of a circle lying flat at height `y`. */
export const flatRing = (x: number, y: number, z: number, r: number, count = 28): Vec3[] =>
  Array.from({ length: count + 1 }, (_, i) => [x + r * Math.cos((2 * Math.PI * i) / count), y, z + r * Math.sin((2 * Math.PI * i) / count)]);
