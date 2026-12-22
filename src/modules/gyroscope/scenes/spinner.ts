// Shared 3D drawing for the gyroscope scenes: axle directions and a spoked wheel whose axle can point anywhere.
import { createKit } from '../../../core/scene-kit';
import { createView3d, shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = { spin: '#38bdf8', torque: '#4ade80', weight: '#f87171', trace: '#facc15', wheel: '#94a3b8', axle: '#e2e8f0', wood: '#a16207' };

export const along = (from: Vec3, direction: Vec3, distance: number): Vec3 => [
  from[0] + direction[0] * distance,
  from[1] + direction[1] * distance,
  from[2] + direction[2] * distance,
];

export interface Axes {
  /** Along the axle. */
  axle: Vec3;
  /** Two directions across the axle; a right-hand turn about the axle goes from `u` to `v`. */
  u: Vec3;
  v: Vec3;
}

/** Axle at `tilt` from the vertical, leaning toward `azimuth` (counter-clockwise seen from above). `v` is always horizontal. */
export function axes(tilt: number, azimuth: number): Axes {
  const [c, s, ca, sa] = [Math.cos(tilt), Math.sin(tilt), Math.cos(azimuth), Math.sin(azimuth)];
  return { axle: [s * ca, c, -s * sa], u: [c * ca, -s, -c * sa], v: [-sa, 0, -ca] };
}

/** Point at `angle` on a circle across the axle. */
export function rimPoint(centre: Vec3, { u, v }: Axes, radius: number, angle: number): Vec3 {
  return along(along(centre, u, radius * Math.cos(angle)), v, radius * Math.sin(angle));
}

const SPOKES = 8;
const PARTS = 32;

/** Bicycle wheel; one yellow spoke shows the turning. */
export function wheel(view: View3d, centre: Vec3, frame: Axes, radius: number, turn: number): void {
  for (let i = 0; i < SPOKES; i += 1) {
    const marked = i === 0;
    const angle = turn + (2 * Math.PI * i) / SPOKES;
    view.line([centre, rimPoint(centre, frame, radius, angle)], marked ? COLORS.trace : '#64748b', marked ? 2.6 : 1);
  }
  for (let i = 0; i < PARTS; i += 1) {
    const points = [0, 0.5, 1].map((part) => rimPoint(centre, frame, radius, (2 * Math.PI * (i + part)) / PARTS));
    // the far side of the rim is darker, so the picture reads as a solid ring
    const near = (view.at(points[1]).depth - view.at(centre).depth) / radius;
    view.line(points, shade(COLORS.wheel, 0.8 + 0.3 * near), 6);
  }
  view.ball(centre, 4, COLORS.axle);
}

export function circle(centre: Vec3, radius: number, from = 0, to = 2 * Math.PI): Vec3[] {
  const count = Math.max(2, Math.ceil((40 * Math.abs(to - from)) / (2 * Math.PI)));
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = from + ((to - from) * i) / count;
    return [centre[0] + radius * Math.cos(angle), centre[1], centre[2] - radius * Math.sin(angle)];
  });
}

/** Kit and 3D view that share one layer. */
export function stage(host: HTMLElement, ariaLabel: string, camera: Camera) {
  const kit = createKit(host, ariaLabel);
  const view = createView3d(camera, (_layer, cls, x, y, content, anchor, fill) => kit.text(x, y, content, cls, anchor, fill));
  return { kit, view, svg: kit.layer.ownerSVGElement as SVGSVGElement };
}
