// Shared colours and helpers for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { hydrogen: '#e2e8f0', oxygen: '#ef4444', proton: '#fb923c', electron: '#38bdf8', plate: '#475569', membrane: '#facc15', wire: '#94a3b8', heat: '#f87171', power: '#4ade80', battery: '#22c55e', chain: '#38bdf8', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Point at a share (0 to 1) of the length of a path. */
export function along(path: Vec3[], share: number): Vec3 {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1], p[2] - path[i][2]));
  let rest = Math.min(1, Math.max(0, share)) * lengths.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < lengths.length - 1 && rest > lengths[i]) {
    rest -= lengths[i];
    i += 1;
  }
  const f = lengths[i] === 0 ? 0 : rest / lengths[i];
  const [a, b] = [path[i], path[i + 1]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** Share of the way between two moments, 0 before and 1 after. */
export const part = (time: number, from: number, to: number) => Math.min(1, Math.max(0, (time - from) / (to - from)));

/** Hydrogen (two white balls), oxygen (two red balls) or water (one red, two white). */
export function molecule(view: View3d, kind: 'hydrogen' | 'oxygen' | 'water', [x, y, z]: Vec3, bias: number, opacity = 1): void {
  if (kind === 'water') {
    view.ball([x, y, z], 5.5, COLORS.oxygen, { bias, opacity });
    view.ball([x - 5, y - 4, z], 3.4, COLORS.hydrogen, { bias: bias + 1, opacity });
    view.ball([x + 5, y - 4, z], 3.4, COLORS.hydrogen, { bias: bias + 1, opacity });
    return;
  }
  const r = kind === 'oxygen' ? 5.5 : 3.6;
  view.ball([x, y - r * 0.8, z], r, COLORS[kind], { bias, opacity });
  view.ball([x, y + r * 0.8, z], r, COLORS[kind], { bias: bias + 1, opacity });
}
