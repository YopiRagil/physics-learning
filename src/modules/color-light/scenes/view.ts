// Shared solids for the colour scenes: a tube in any direction (spotlight housing) and a lamp on a stand.
import { shade, type Camera, type PaintOptions, type Vec3, type View3d } from '../../../core/view3d';

const PARTS = 16;

/** Corners of a disc of `radius` around `center`, at right angles to `axis` (any length). */
export function disc(center: Vec3, axis: Vec3, radius: number, parts = PARTS): Vec3[] {
  const length = Math.hypot(...axis);
  const [ax, ay, az] = axis.map((value) => value / length);
  const flat = Math.hypot(ax, az);
  const side: Vec3 = flat < 1e-6 ? [1, 0, 0] : [az / flat, 0, -ax / flat];
  const other: Vec3 = [ay * side[2] - az * side[1], az * side[0] - ax * side[2], ax * side[1] - ay * side[0]];
  return Array.from({ length: parts }, (_, i) => {
    const angle = (2 * Math.PI * i) / parts;
    const [c, s] = [radius * Math.cos(angle), radius * Math.sin(angle)];
    return [center[0] + side[0] * c + other[0] * s, center[1] + side[1] * c + other[1] * s, center[2] + side[2] * c + other[2] * s];
  });
}

/** Does a side with this outward direction face the camera? */
const faces = (camera: Camera, [x, y, z]: Vec3) => (z * Math.cos(camera.yaw) - x * Math.sin(camera.yaw)) * Math.cos(camera.pitch) + y * Math.sin(camera.pitch) > 0;

/** Tube or cone between two points with a radius at each end; `mouth` is the colour of the disc at the end `to`. */
export function tube(view: View3d, camera: Camera, from: Vec3, to: Vec3, r0: number, r1: number, color: string, mouth: string, options: PaintOptions = {}): void {
  const axis: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const [a, b] = [disc(from, axis, r0), disc(to, axis, r1)];
  for (let i = 0; i < PARTS; i += 1) {
    const j = (i + 1) % PARTS;
    const out: Vec3 = [a[i][0] + a[j][0] - 2 * from[0], a[i][1] + a[j][1] - 2 * from[1], a[i][2] + a[j][2] - 2 * from[2]];
    if (faces(camera, out)) view.face([a[i], a[j], b[j], b[i]], shade(color, 0.75 + (0.35 * out[1]) / Math.hypot(...out)), options);
  }
  const forward = faces(camera, axis);
  view.face(forward ? b : a, forward ? mouth : shade(color, 0.6), { ...options, bias: (options.bias ?? 0) + 4, stroke: shade(color, 0.5) });
}

/** Spotlight at `at` shining toward `target`, on a stand that reaches down to the floor. */
export function spotlight(view: View3d, camera: Camera, at: Vec3, target: Vec3, floorY: number, light: string): void {
  const d: Vec3 = [target[0] - at[0], target[1] - at[1], target[2] - at[2]];
  const length = Math.hypot(...d);
  const along = (px: number): Vec3 => [at[0] + (d[0] * px) / length, at[1] + (d[1] * px) / length, at[2] + (d[2] * px) / length];
  view.cylinder([at[0], floorY, at[2]], 9, 3, '#475569');
  view.line([[at[0], floorY + 3, at[2]], at], '#94a3b8', 3);
  tube(view, camera, along(-14), along(12), 8, 13, '#64748b', light, { bias: 6 });
}
