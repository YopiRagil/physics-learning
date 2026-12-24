// Shared colours and helpers for these scenes.
import type { Vec3 } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { electric: '#fbbf24', magnetic: '#38bdf8', positive: '#ef4444', negative: '#3b82f6', metal: '#94a3b8', wire: '#b45309', surface: '#a78bfa', along: '#4ade80', against: '#fb923c', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Points of a circle that faces along the x axis. */
export const ring = (x: number, y: number, z: number, r: number, count = 28): Vec3[] =>
  Array.from({ length: count + 1 }, (_, i) => [x, y + r * Math.cos((2 * Math.PI * i) / count), z + r * Math.sin((2 * Math.PI * i) / count)]);
