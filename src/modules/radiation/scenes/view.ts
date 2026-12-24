// Shared colours and helpers for these scenes.
import type { Vec3 } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { alpha: '#f87171', beta: '#60a5fa', gamma: '#fde047', source: '#f97316', tube: '#94a3b8', lead: '#475569', soil: '#78350f', bone: '#fef3c7', person: '#0ea5e9', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Points of a circle that faces along the x axis. */
export const ring = (x: number, y: number, z: number, r: number, count = 28): Vec3[] =>
  Array.from({ length: count + 1 }, (_, i) => [x, y + r * Math.cos((2 * Math.PI * i) / count), z + r * Math.sin((2 * Math.PI * i) / count)]);

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
