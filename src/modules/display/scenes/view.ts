// Shared colours and helpers for these scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { red: '#ef4444', green: '#22c55e', blue: '#3b82f6', white: '#f8fafc', frame: '#334155', wood: '#78350f', metal: '#94a3b8', sun: '#fde68a', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
