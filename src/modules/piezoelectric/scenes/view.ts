// Shared colours and helpers for these scenes.
import { formatNumber } from '../../../core/format';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { crystal: '#67e8f9', plate: '#cbd5e1', wire: '#b45309', plus: '#ef4444', minus: '#3b82f6', force: '#fb923c', spark: '#fde047', good: '#4ade80', warn: '#fb923c', muted: '#64748b', steel: '#64748b', gold: '#eab308' };

/** Number with a real minus sign. */
export const signed = (value: number, digits: number) => formatNumber(value, digits).replace('-', '−');

/** Jagged spark between two points; `seed` changes its shape. */
export function spark(view: View3d, from: Vec3, to: Vec3, seed: number): void {
  const n = 7;
  const path = Array.from({ length: n + 1 }, (_, i): Vec3 => {
    const s = i / n;
    const off = i === 0 || i === n ? 0 : 4.5 * Math.sin(seed * 5.3 + i * 2.6);
    return [from[0] + (to[0] - from[0]) * s + off, from[1] + (to[1] - from[1]) * s, from[2] + off * 0.6];
  });
  view.line(path, '#fef9c3', 5, { bias: 300, opacity: 0.45 });
  view.line(path, COLORS.spark, 2.2, { bias: 301 });
}

/** Force arrow with its tail in the air above `y`. */
export function press(view: View3d, x: number, y: number, long: number, name: string, side: 1 | -1 = 1): void {
  if (long < 3) return;
  view.arrow([x, y + long, 0], [x, y, 0], COLORS.force, 5, { bias: 200 });
  view.label([x, y + long, 0], 'k-strong', name, { dx: side * 12, dy: 6, anchor: side > 0 ? 'start' : 'end', fill: COLORS.force });
}
