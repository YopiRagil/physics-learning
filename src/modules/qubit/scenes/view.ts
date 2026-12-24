// Shared colours and helpers for these scenes.
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { up: '#fb923c', down: '#38bdf8', atom: '#cbd5e1', north: '#ef4444', south: '#3b82f6', oven: '#64748b', screen: '#1e3a5f', stop: '#475569', arrow: '#fde047', wanted: '#4ade80', negative: '#f472b6', other: '#60a5fa', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Repeatable random number between 0 and 1 for item `i`, so every run shows the same draws. */
export function draws(i: number, series: number): number {
  let t = (i * 0x9e3779b1 + series * 0x85ebca6b + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Repeatable normal scatter with standard deviation 1, cut at 2.5. */
export const spread = (i: number, series: number): number =>
  Math.max(-2.5, Math.min(2.5, Math.sqrt(-2 * Math.log(1 - 0.9999 * draws(i, series))) * Math.cos(2 * Math.PI * draws(i, series + 50))));

/** Bar along x whose convex cross-section `shape` holds [along, across] points; `turn` rad tilts it about the beam, y towards +z. */
export function bar(view: View3d, camera: Camera, shape: [number, number][], from: number, to: number, middle: Vec3, turn: number, color: string, options: { opacity?: number; bias?: number } = {}): void {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const place = ([along, across]: [number, number], x: number): Vec3 => [x, middle[1] + along * cos - across * sin, middle[2] + along * sin + across * cos];
  const toward = ([x, y, z]: Vec3) => (z * Math.cos(camera.yaw) - x * Math.sin(camera.yaw)) * Math.cos(camera.pitch) + y * Math.sin(camera.pitch);
  const mean = [0, 1].map((k) => shape.reduce((sum, p) => sum + p[k], 0) / shape.length);
  shape.forEach((p, i) => {
    const q = shape[(i + 1) % shape.length];
    let [a, b] = [q[1] - p[1], p[0] - q[0]];
    if (a * (p[0] - mean[0]) + b * (p[1] - mean[1]) < 0) [a, b] = [-a, -b];
    const normal: Vec3 = [0, a * cos - b * sin, a * sin + b * cos];
    if (toward(normal) <= 0) return;
    const size = Math.hypot(a, b) || 1;
    view.face([place(p, from), place(q, from), place(q, to), place(p, to)], shade(color, 0.75 + (0.3 * normal[1]) / size), options);
  });
  const end = toward([1, 0, 0]) > 0 ? to : from;
  view.face(shape.map((p) => place(p, end)), shade(color, 0.6), options);
}
