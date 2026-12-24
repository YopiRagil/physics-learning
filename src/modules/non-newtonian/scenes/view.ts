// Shared colours and helpers for these scenes.
import { FLUIDS, type Fluid } from '../../../core/physics/non-newtonian';
import type { Vec3 } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS: Record<string, string> = { water: '#38bdf8', syrup: '#f59e0b', ketchup: '#ef4444', starch: '#e7e0c9', mayo: '#fef08a', glass: '#64748b', metal: '#cbd5e1', skin: '#f0b98d', sleeve: '#2563eb', solid: '#a8895a', push: '#f97316', flow: '#4ade80', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export const fluidOf = (id: string): Fluid => FLUIDS[id];

/** Points of an upright ellipse in the plane z = const. */
export const oval = (x: number, y: number, z: number, rx: number, ry: number, from = 0, to = 2 * Math.PI, count = 28): Vec3[] =>
  Array.from({ length: count + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / count;
    return [x + rx * Math.cos(a), y + ry * Math.sin(a), z];
  });

/** Path string for a graph line. */
export const track = (points: (readonly [number, number])[]) => (points.length ? `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}` : 'M 0 0');
