// Shared colours and shapes for these scenes: a disc of stars and a halo of dark matter.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { visible: '#fbbf24', halo: '#a78bfa', star: '#67e8f9', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Flat ring in the disc plane. */
export const ring = (radius: number, y = 0): Vec3[] =>
  Array.from({ length: 61 }, (_, i): Vec3 => [radius * Math.cos((i * Math.PI) / 30), y, radius * Math.sin((i * Math.PI) / 30)]);

/** Glow of the visible disc and the bulge, `size` px in radius. */
export function disc(view: View3d, size: number): void {
  for (const [part, opacity] of [[1, 0.1], [0.7, 0.14], [0.42, 0.2]]) view.face(ring(size * part), COLORS.visible, { opacity, bias: -400 });
  view.ball([0, 0, 0], size * 0.16, '#fde68a', { bias: 0 });
}

/** Halo as dots spread evenly over radius (that is how mass grows with radius); dots beyond `lit` are dim. */
export function halo(view: View3d, size: number, count: number, lit = Infinity): void {
  for (let i = 0; i < count; i += 1) {
    const r = size * (0.08 + (0.92 * ((i * 0.754878) % 1)));
    const y = 1 - (2 * (i + 0.5)) / count;
    const flat = Math.sqrt(1 - y * y);
    const at: Vec3 = [r * flat * Math.cos(i * GOLDEN), r * y, r * flat * Math.sin(i * GOLDEN)];
    view.line([at, [at[0] + 0.1, at[1], at[2]]], COLORS.halo, 3.2, { opacity: r <= lit ? 0.75 : 0.22 });
  }
}
