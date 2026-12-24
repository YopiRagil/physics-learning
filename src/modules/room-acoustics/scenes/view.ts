// Shared colours and helpers for these scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { wall: '#475569', floor: '#1e293b', sound: '#fde047', absorb: '#a78bfa', wood: '#b45309', person: '#f97316', good: '#4ade80', warn: '#fb923c', high: '#f87171', low: '#60a5fa', muted: '#64748b' };

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
