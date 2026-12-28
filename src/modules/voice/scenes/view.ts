// Shared colours and parts for the voice scenes.
import type { Box } from '../../../core/stage3d';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { flesh: '#e58a8a', tongue: '#f43f5e', fold: '#fecdd3', lung: '#f9a8d4', air: '#e0f2fe', wave: '#38bdf8', source: '#fb923c', filter: '#c084fc', result: '#4ade80', mark: '#fde047', warn: '#fb923c', post: '#94a3b8' };
export const GRAPH: Box = { x: 276, y: 66, width: 108, height: 130 };

export const trace = (points: [number, number][]): string => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;

/** Sheet that follows `path` in the xy plane and reaches from -depth/2 to depth/2 in z. */
export function sheet(view: View3d, path: [number, number][], depth: number, color: string, bias: number, opacity = 1): void {
  path.slice(1).forEach(([x1, y1], k) => {
    const [x0, y0] = path[k];
    const level = Math.abs(x1 - x0) / (Math.hypot(x1 - x0, y1 - y0) || 1);
    const corners: Vec3[] = [[x0, y0, -depth / 2], [x1, y1, -depth / 2], [x1, y1, depth / 2], [x0, y0, depth / 2]];
    view.face(corners, shade(color, 0.55 + 0.4 * level), { bias, opacity });
  });
}

/** Point at the part `u` (0 to 1) of the length of a path. */
export function along(path: [number, number][], u: number): [number, number] {
  const lengths = path.slice(1).map(([x, y], k) => Math.hypot(x - path[k][0], y - path[k][1]));
  let rest = u * lengths.reduce((a, b) => a + b, 0);
  let k = 0;
  while (k < lengths.length - 1 && rest > lengths[k]) rest -= lengths[k++];
  const part = rest / lengths[k];
  return [path[k][0] + (path[k + 1][0] - path[k][0]) * part, path[k][1] + (path[k + 1][1] - path[k][1]) * part];
}
