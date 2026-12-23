// Shared colours for these scenes, and points moving along a wire.
import type { Vec3 } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { wire: '#cbd5e1', charge: '#facc15', volt: '#38bdf8', amp: '#4ade80', needle: '#ef4444', part: '#c084fc', cell: '#f97316', case: '#475569', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Point at a share 0..1 of the length of a bent wire. */
export function along(path: Vec3[], share: number): Vec3 {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1], p[2] - path[i][2]));
  let left = (((share % 1) + 1) % 1) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i += 1) {
    if (left <= lengths[i]) {
      const [a, b, t] = [path[i], path[i + 1], left / lengths[i]];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    left -= lengths[i];
  }
  return path[path.length - 1];
}
