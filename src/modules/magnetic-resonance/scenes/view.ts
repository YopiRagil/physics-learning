// Shared colours for the magnetic resonance scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { field: '#60a5fa', total: '#facc15', along: '#4ade80', across: '#f472b6', radio: '#fb923c', coil: '#c2773a', spin: '#38bdf8', north: '#dc2626', south: '#2563eb' };

/** Direction with polar angle `tip` from the upward field and azimuth `turn`, scaled to `length`. */
export const direction = (tip: number, turn: number, length: number): Vec3 => [length * Math.sin(tip) * Math.cos(turn), length * Math.cos(tip), length * Math.sin(tip) * Math.sin(turn)];

export function circle(radius: number, y: number, parts = 40): Vec3[] {
  return Array.from({ length: parts + 1 }, (_, i) => [radius * Math.cos((2 * Math.PI * i) / parts), y, radius * Math.sin((2 * Math.PI * i) / parts)]);
}

/** Field direction shown by faint arrows around the sample. */
export function fieldArrows(view: View3d, radius: number, low: number, high: number): void {
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI * i) / 3 + 0.3;
    view.arrow([radius * Math.cos(a), low, radius * Math.sin(a)], [radius * Math.cos(a), high, radius * Math.sin(a)], COLORS.field, 2, { opacity: 0.4 });
  }
}
