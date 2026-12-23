// The sound front shared by the echo and the sea floor scenes.
import { shade, type Vec3, type View3d } from '../../../core/view3d';

/**
 * A curved, bowl-shaped sound front around `center`, moving along `direction` (one of the world axes): its round edge and two arcs
 * over the bulge, on a see-through sheet.
 */
export function drawFront(view: View3d, center: Vec3, direction: Vec3, radius: number, color: string, width: number, bias = 0): void {
  const sideways: Vec3 = Math.abs(direction[0]) > 0.5 ? [0, 1, 0] : [1, 0, 0];
  /** Point at `across` and `deep` (parts of the radius) from the middle; the edge lags behind the middle. */
  const at = (across: number, deep: number): Vec3 => {
    const ahead = 0.25 * radius * (1 - across ** 2 - deep ** 2);
    const point = (axis: 0 | 1 | 2) => center[axis] + direction[axis] * ahead + sideways[axis] * across * radius;
    return [point(0), point(1), point(2) + deep * radius];
  };
  const edge = Array.from({ length: 25 }, (_, i) => at(Math.cos((Math.PI * i) / 12), Math.sin((Math.PI * i) / 12)));
  const steps = Array.from({ length: 13 }, (_, i) => i / 6 - 1);
  view.face(edge, color, { opacity: 0.2, bias });
  view.line(edge, color, width * 0.7, { bias });
  view.line(steps.map((u) => at(u, 0)), color, width, { bias });
  view.line(steps.map((u) => at(0, u)), shade(color, 0.8), width * 0.7, { bias });
}
