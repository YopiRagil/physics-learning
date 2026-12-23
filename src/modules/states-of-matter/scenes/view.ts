// The round glass vessel on a hotplate that the heating and boiling levels share.
import { arc } from '../../../core/picture3d';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

const GLASS = '#cbd5e1';

/** Vessel of `height` px standing on `base`; what is inside is drawn by the scene with a bias between -500 and 200. */
export function vessel(view: View3d, camera: Camera, [x, y, z]: Vec3, radius: number, height: number): void {
  view.cylinder([x, y - 8, z], radius + 12, 8, '#475569', { top: '#f97316', bias: -3000 });
  view.cylinder([x, y, z], radius, height, '#e2e8f0', { opacity: 0.14, bias: 300 });
  const [dx, dz] = [radius * Math.cos(camera.yaw), radius * Math.sin(camera.yaw)];
  for (const side of [1, -1]) view.line([[x + side * dx, y, z + side * dz], [x + side * dx, y + height, z + side * dz]], GLASS, 1.5, { bias: 301 });
  view.line(arc([x, y + height, z], radius, 0, 2 * Math.PI, 'level'), GLASS, 1.3, { bias: 301 });
}

/** Fixed place of bubble or steam puff `i` in the round vessel: distance from the middle (at most `radius`) and height share. */
export function spot(i: number, radius: number): { x: number; z: number; share: number } {
  const [r, angle] = [radius * Math.sqrt((i * 0.754878 + 0.2) % 1), i * 2.399963];
  return { x: r * Math.cos(angle), z: r * Math.sin(angle), share: (i * 0.7320508 + 0.1) % 1 };
}
