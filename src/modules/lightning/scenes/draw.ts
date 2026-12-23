// Shared solids of the lightning scenes: the ground, a cloud of round puffs and a steady bolt (no rapid flashing).
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = { ground: '#3f6212', cloud: '#64748b', bolt: '#fde047', plus: '#fca5a5', minus: '#93c5fd' };

const PUFFS: [number, number, number, number][] = [
  [-45, -8, 0, 26], [-12, 8, -6, 36], [28, 2, 4, 32], [52, -14, 0, 22], [5, -16, 6, 30], [-26, -8, 26, 22], [22, -10, 28, 23], [-20, -4, -30, 25], [26, -6, -30, 24],
];

/** Ground slab with its top at height 0. */
export function drawGround(view: View3d, width = 372, depth = 130): void {
  view.box([0, -7, 0], [width, 14, depth], COLORS.ground, { bias: -10000 });
}

/** Round soft puffs: three discs that face the camera, lighter toward the upper left. */
export function drawCloud(view: View3d, camera: Camera, [x, y, z]: Vec3): void {
  const across: Vec3 = [Math.cos(camera.yaw), 0, Math.sin(camera.yaw)];
  const up: Vec3 = [Math.sin(camera.yaw) * Math.sin(camera.pitch), Math.cos(camera.pitch), -Math.cos(camera.yaw) * Math.sin(camera.pitch)];
  for (const [dx, dy, dz, r] of PUFFS) {
    [[1, 0, 0.62], [0.78, 0.13, 0.76], [0.5, 0.28, 0.92]].forEach(([size, shift, light], layer) => {
      const disc = Array.from({ length: 24 }, (_, i): Vec3 => {
        const a = (2 * Math.PI * i) / 24;
        const [h, v] = [r * (size * Math.cos(a) - shift), r * (size * Math.sin(a) + shift)];
        return [x + dx + across[0] * h + up[0] * v, y + dy + up[1] * v, z + dz + across[2] * h + up[2] * v];
      });
      view.face(disc, shade(COLORS.cloud, light), { bias: 100 + layer * 0.5 });
    });
  }
}

/** Zigzag from `top` to `bottom`; `share` is the part that is already there. */
export function drawBolt(view: View3d, top: Vec3, bottom: Vec3, share = 1): void {
  const offsets: [number, number][] = [[0, 0], [-14, 7], [6, -8], [-10, 9], [12, -5], [-4, 6], [0, 0]];
  const count = Math.max(1, Math.round(share * 6));
  const path = offsets.slice(0, count + 1).map(([dx, dz], i): Vec3 => {
    const part = i / 6;
    return [top[0] + (bottom[0] - top[0]) * part + dx, top[1] + (bottom[1] - top[1]) * part, top[2] + (bottom[2] - top[2]) * part + dz];
  });
  view.line(path, COLORS.bolt, 9, { opacity: 0.22, bias: 59 });
  view.line(path, COLORS.bolt, 3, { bias: 60 });
}
