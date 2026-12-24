// Shared colours and helpers for these scenes.
import type { Vec3 } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { body: '#334155', glass: '#7dd3fc', skin: '#fcd9b6', shirt: '#f97316', leaf: '#16a34a', trunk: '#78350f', ground: '#1e3a2f', ray: '#fde047', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Points of a circle that faces along the x axis. */
export const ring = (x: number, y: number, z: number, r: number, count = 28): Vec3[] =>
  Array.from({ length: count + 1 }, (_, i) => [x, y + r * Math.cos((2 * Math.PI * i) / count), z + r * Math.sin((2 * Math.PI * i) / count)]);

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
