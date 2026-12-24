// Shared colours and helpers for these scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { red: '#f87171', green: '#4ade80', blue: '#60a5fa', ground: '#365314', road: '#334155', ray: '#fde047', car: '#ef4444', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
