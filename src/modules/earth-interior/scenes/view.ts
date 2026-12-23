// Shared colours and the Earth cut in half, with its flat side towards +z.
import { LAYERS, RADIUS } from '../../../core/physics/earth-interior';
import { screenAxes } from '../../../core/globe3d';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { probe: '#4ade80', heat: '#f97316', cold: '#38bdf8', line: '#facc15', even: '#94a3b8', force: '#f472b6', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Turning stops before the cut side is seen from behind. */
export const LIMITS = { yaw: 1.05, pitch: [0.05, 1.1] as [number, number] };

export function cutEarth(view: View3d, camera: Camera, size: number): void {
  const { right, up } = screenAxes(camera);
  // the outside that stays visible beside the cut: the half of the outline that lies behind the flat side
  const outline: Vec3[] = [];
  const start = Math.atan2(up[2], right[2]) + Math.PI / 2;
  for (let i = 0; i <= 36; i += 1) {
    const a = start + (i * Math.PI) / 36;
    const on = (k: 0 | 1 | 2) => size * (right[k] * Math.cos(a) + up[k] * Math.sin(a));
    outline.push([on(0), on(1), on(2)]);
  }
  view.face(outline, '#1d4ed8', { bias: -400 });
  LAYERS.forEach((layer, i) => {
    const r = size * (1 - layer.top / RADIUS);
    view.face(Array.from({ length: 60 }, (_, k): Vec3 => [r * Math.cos((k * Math.PI) / 30), r * Math.sin((k * Math.PI) / 30), 0]), layer.color, { bias: -300 + i });
  });
  // the crust is far thinner than a pixel, so its line is drawn thicker
  view.line(Array.from({ length: 61 }, (_, k): Vec3 => [size * Math.cos((k * Math.PI) / 30), size * Math.sin((k * Math.PI) / 30), 0]), LAYERS[0].color, 3, { bias: -290 });
}
