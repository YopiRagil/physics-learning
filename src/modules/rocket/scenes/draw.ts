// The rocket of this module as a solid: round body, nozzle, four fins, a window and a flame that points down.
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';

const FACETS = 14;
/** Radius of the body at a height above its middle, px. */
const BODY: [number, number][] = [[-28, 12], [-10, 14], [8, 13], [22, 10], [33, 5], [40, 0.5]];
const NOZZLE: [number, number][] = [[-33, 9], [-28, 6]];

/** Solid of revolution about the vertical through `foot`; `profile` lists [height, radius] from bottom to top. */
export function lathe(view: View3d, camera: Camera, foot: Vec3, profile: [number, number][], color: string, options: { opacity?: number; bias?: number } = {}): void {
  // only the half that faces the camera is drawn
  const angle = (k: number) => camera.yaw + (Math.PI * k) / FACETS;
  const on = (k: number, [height, radius]: [number, number]): Vec3 => [foot[0] + radius * Math.cos(angle(k)), foot[1] + height, foot[2] + radius * Math.sin(angle(k))];
  for (let i = 0; i + 1 < profile.length; i += 1) {
    for (let k = 0; k < FACETS; k += 1) {
      const light = 0.6 + 0.45 * Math.sin((Math.PI * (k + 0.5)) / FACETS);
      view.face([on(k, profile[i]), on(k + 1, profile[i]), on(k + 1, profile[i + 1]), on(k, profile[i + 1])], shade(color, light), options);
    }
  }
}

/** `flame` is its length in px, 0 without exhaust; `at` is the middle of the body. */
export function drawRocket(view: View3d, camera: Camera, at: Vec3, flame: number, time: number): void {
  const [x, y, z] = at;
  if (flame > 0) {
    const length = flame * (1 + 0.15 * Math.sin(time * 25));
    lathe(view, camera, at, [[-33 - length, 0.5], [-33 - length * 0.4, 6], [-33, 8]], '#facc15', { bias: -12 });
  }
  lathe(view, camera, at, NOZZLE, '#64748b', { bias: -8 });
  lathe(view, camera, at, BODY, '#d5dde8');
  for (let i = 0; i < 4; i += 1) {
    const angle = 0.5 + (i * Math.PI) / 2;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const p = (out: number, up: number, side: number): Vec3 => [x + out * c - side * s, y + up, z + out * s + side * c];
    for (const side of [-1.2, 1.2]) view.face([p(12, 8, side), p(25, -32, side), p(11, -28, side)], shade('#f87171', side < 0 ? 0.8 : 1));
    view.face([p(12, 8, -1.2), p(12, 8, 1.2), p(25, -32, 1.2), p(25, -32, -1.2)], '#dc5b5b');
  }
  if (Math.cos(camera.yaw) > 0.1) {
    const disc = (radius: number): Vec3[] => Array.from({ length: 14 }, (_, k) => [x + radius * Math.cos((k * Math.PI) / 7), y + 15 + radius * Math.sin((k * Math.PI) / 7), z + 13]);
    view.face(disc(6.5), '#64748b', { bias: 20 });
    view.face(disc(5), '#38bdf8', { bias: 21 });
  }
}

/** Upright glass tank filled up to `share` (0 to 1) of its height. */
export function drawTank(view: View3d, base: Vec3, radius: number, height: number, share: number): void {
  const [x, y, z] = base;
  view.cylinder([x, y - 5, z], radius + 4, 5, '#64748b', { bias: -30 });
  if (share > 0.002) view.cylinder(base, radius - 2, height * share, '#fb923c');
  view.cylinder(base, radius, height, '#94a3b8', { opacity: 0.28, bias: 30 });
}
