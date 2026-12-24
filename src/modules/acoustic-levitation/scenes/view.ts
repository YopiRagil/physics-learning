// Shared colours and helpers for these scenes.
import type { Vec3 } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { high: '#f97316', low: '#3b82f6', node: '#4ade80', bead: '#f8fafc', metal: '#94a3b8', plate: '#cbd5e1', force: '#4ade80', weight: '#f87171', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Points of a circle lying flat at height `y`. */
export const flatRing = (x: number, y: number, z: number, r: number, count = 28): Vec3[] =>
  Array.from({ length: count + 1 }, (_, i) => [x + r * Math.cos((2 * Math.PI * i) / count), y, z + r * Math.sin((2 * Math.PI * i) / count)]);
