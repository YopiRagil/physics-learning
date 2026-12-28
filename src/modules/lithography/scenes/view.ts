// Shared colours and the graph frame for the lithography scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { light: '#c4b5fd', wafer: '#475569', film: '#38bdf8', resist: '#fb923c', chrome: '#94a3b8', glass: '#7dd3fc', filler: '#cbd5e1', good: '#4ade80', warn: '#fb923c', idle: '#cbd5e1', second: '#f472b6', water: '#38bdf8' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
export const fraction = (x: number) => x - Math.floor(x);
/** Fixed random-looking number 0..1 for item k. */
export const hash = (k: number) => fraction(Math.sin(k * 12.9898 + 4.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
