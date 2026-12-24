// Shared colours and helpers for these scenes.
import { formatNumber } from '../../../core/format';
import { shade, type Camera, type PaintOptions, type Vec3, type View3d } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { sodium: '#ef4444', potassium: '#60a5fa', chloride: '#4ade80', axon: '#fbbf24', sheath: '#e7d3a1', pulse: '#fb923c', membrane: '#b08968', body: '#64748b', good: '#4ade80', warn: '#fb923c', plate: '#cbd5e1', m: '#f87171', h: '#c084fc', n: '#60a5fa' };

/** Number with a real minus sign. */
export const signed = (value: number, digits: number) => formatNumber(value, digits).replace('-', '−');
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

/** Tube along x from x0 to x1 around the line (y, z): only the half that faces the camera, plus the visible end. */
export function tube(view: View3d, camera: Camera, x0: number, x1: number, y: number, z: number, radius: number, color: string, options: PaintOptions = {}): void {
  const parts = 12;
  const rim = (x: number, a: number): Vec3 => [x, y + radius * Math.sin(a), z + radius * Math.cos(a)];
  const toward = Math.atan2(Math.sin(camera.pitch), Math.cos(camera.pitch) * Math.cos(camera.yaw)); // angle of the side facing the camera
  for (let i = 0; i < parts; i += 1) {
    const a0 = toward - Math.PI / 2 + (Math.PI * i) / parts;
    const a1 = a0 + Math.PI / parts;
    view.face([rim(x0, a0), rim(x1, a0), rim(x1, a1), rim(x0, a1)], shade(color, 0.55 + 0.55 * clamp(0.5 + 0.5 * Math.sin((a0 + a1) / 2 + 0.4))), options);
  }
  const end = Math.sin(camera.yaw) > 0 ? x0 : x1;
  view.face(Array.from({ length: 20 }, (_, i) => rim(end, (i * Math.PI) / 10)), shade(color, 0.7), { ...options, bias: (options.bias ?? 0) + 1 });
}

/** Two-layer membrane lying flat, with holes (x from, x to) for channels. */
export function membrane(view: View3d, holes: [number, number][], half: number, depth: number, y: number): void {
  const edges = [-half, ...holes.flat(), half];
  for (let i = 0; i < edges.length; i += 2) {
    const [a, b] = [edges[i], edges[i + 1]];
    for (const s of [-1, 1]) view.box([(a + b) / 2, y + s * 5, 0], [b - a, 9, depth], COLORS.membrane, { bias: s * 2 - 20 });
  }
}
