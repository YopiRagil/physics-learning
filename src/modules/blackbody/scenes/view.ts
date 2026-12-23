// Shared 3D shapes of the black-body scenes: a glowing ball in its exact colour, a dark board and solid curves.
import { BEHIND } from '../../../core/picture3d';
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';

/** Circle around `center` that always faces the viewer. */
export function facing(camera: Camera, center: Vec3, radius: number, parts = 40): Vec3[] {
  const [cy, sy, cp, sp] = [Math.cos(camera.yaw), Math.sin(camera.yaw), Math.cos(camera.pitch), Math.sin(camera.pitch)];
  return Array.from({ length: parts }, (_, i): Vec3 => {
    const a = (2 * Math.PI * i) / parts;
    const [right, up] = [radius * Math.cos(a), radius * Math.sin(a)];
    return [center[0] + right * cy + up * sy * sp, center[1] + up * cp, center[2] + right * sy - up * cy * sp];
  });
}

/** Ball that shines by itself: the exact `fill` over the whole disc, only a thin darker rim shows that it is round. */
export function glowBall(view: View3d, camera: Camera, center: Vec3, radius: number, fill: string): void {
  view.face(facing(camera, center, radius), fill);
  [0.98, 0.93, 0.87].forEach((part, i) => {
    const rim = facing(camera, center, radius * part);
    view.line([...rim, rim[0]], '#0f172a', radius * 0.07, { opacity: 0.3 - 0.1 * i, bias: 1 + i });
  });
}

/** Thin dark board behind a graph. */
export function board(view: View3d, x0: number, x1: number, y0: number, y1: number, z: number): void {
  view.box([(x0 + x1) / 2, (y0 + y1) / 2, z - 3], [x1 - x0, y1 - y0, 6], '#1e293b', { bias: BEHIND });
}

/** A curve in the xy plane made solid: a ribbon from depth `back` to `front` with a bright front edge. */
export function ribbon(view: View3d, points: [number, number][], back: number, front: number, color: string, bias = 0): void {
  for (let i = 1; i < points.length; i += 1) {
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
    const light = 0.5 + (0.3 * (x1 - x0)) / (Math.hypot(x1 - x0, y1 - y0) || 1);
    view.face([[x0, y0, back], [x1, y1, back], [x1, y1, front], [x0, y0, front]], shade(color, light), { bias });
  }
  view.line(points.map(([x, y]): Vec3 => [x, y, front]), color, 2.4, { bias: bias + 40 });
}
