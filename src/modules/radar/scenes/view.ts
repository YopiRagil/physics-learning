// Shared colours and helpers for these scenes.
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { dish: '#cbd5e1', wave: '#fde047', echo: '#4ade80', plane: '#e2e8f0', ground: '#1e3a2f', mast: '#64748b', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Points of a circle that faces along the x axis. */
export const ring = (x: number, y: number, z: number, r: number, count = 28): Vec3[] =>
  Array.from({ length: count + 1 }, (_, i) => [x, y + r * Math.cos((2 * Math.PI * i) / count), z + r * Math.sin((2 * Math.PI * i) / count)]);

/** Small aircraft that flies toward -x. */
export function plane(view: View3d, [x, y, z]: Vec3, size: number, color: string, bias = 0): void {
  const p = (a: number, b: number, c: number): Vec3 => [x + a * size, y + b * size, z + c * size];
  view.face([p(-0.1, 0, 0), p(0.45, 0, 1.1), p(0.65, 0, 1.1), p(0.35, 0, 0), p(0.65, 0, -1.1), p(0.45, 0, -1.1)], shade(color, 0.8), { bias });
  view.line([p(-0.8, 0, 0), p(1, 0, 0)], color, size * 0.32, { bias: bias + 1 });
  view.face([p(0.7, 0, 0), p(1.05, 0.5, 0), p(1.15, 0.5, 0), p(1.05, 0, 0)], shade(color, 0.9), { bias: bias + 2 });
}
