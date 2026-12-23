// Shared 3D shapes of the X-ray scenes.
import { shade, type Vec3, type View3d } from '../../../core/view3d';

/** Glass tube lying along x, so thin that the things inside stay visible. */
export function glassTube(view: View3d, x0: number, x1: number, radius: number, color: string): void {
  const parts = 16;
  const at = (x: number, i: number): Vec3 => {
    const a = (2 * Math.PI * i) / parts;
    return [x, radius * Math.cos(a), radius * Math.sin(a)];
  };
  for (let i = 0; i < parts; i += 1) view.face([at(x0, i), at(x1, i), at(x1, i + 1), at(x0, i + 1)], color, { opacity: 0.1, stroke: 'none' });
  for (const x of [x0, x1]) {
    const end = Array.from({ length: parts * 2 + 1 }, (_, i) => at(x, i / 2));
    view.face(end, color, { opacity: 0.12, stroke: 'none' });
    view.line(end, color, 1.4);
  }
}

/** Solid rod lying along x. */
export function rod(view: View3d, x0: number, x1: number, radius: number, color: string, bias = 0): void {
  const parts = 12;
  const at = (x: number, i: number): Vec3 => {
    const a = (2 * Math.PI * i) / parts;
    return [x, radius * Math.cos(a), radius * Math.sin(a)];
  };
  for (let i = 0; i < parts; i += 1) {
    const light = 0.7 + 0.35 * Math.cos((2 * Math.PI * (i + 0.5)) / parts);
    view.face([at(x0, i), at(x1, i), at(x1, i + 1), at(x0, i + 1)], shade(color, light), { bias });
  }
  for (const x of [x0, x1]) view.face(Array.from({ length: parts }, (_, i) => at(x, i)), shade(color, 0.8), { bias, stroke: shade(color, 0.5) });
}
