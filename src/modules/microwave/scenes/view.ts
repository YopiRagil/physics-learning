// Shared colours for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { wave: '#facc15', cold: '#38bdf8', hot: '#ef4444', metal: '#94a3b8', glass: '#bae6fd', good: '#4ade80', warn: '#fb923c' };

/** Blue for little heat, through yellow, to red for much heat; share from 0 to 1. */
export function heatColor(share: number): string {
  const s = Math.min(1, Math.max(0, share));
  const stops = [[30, 64, 175], [56, 189, 248], [250, 204, 21], [239, 68, 68]];
  const i = Math.min(2, Math.floor(s * 3));
  return `#${[0, 1, 2].map((c) => Math.round(stops[i][c] + (stops[i + 1][c] - stops[i][c]) * (s * 3 - i)).toString(16).padStart(2, '0')).join('')}`;
}

/** Oven without its front and top walls. */
export function oven(view: View3d, half: Vec3): void {
  const [x, y, z] = half;
  view.face([[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]], '#334155', { bias: -300 });
  view.face([[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z]], '#1e293b', { bias: -290, stroke: '#64748b' });
  view.face([[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]], '#273449', { bias: -280, stroke: '#64748b' });
  view.line([[-x, y, z], [x, y, z], [x, -y, z], [-x, -y, z], [-x, y, z]], '#64748b', 1.2, { bias: 200, opacity: 0.7 });
  view.line([[x, y, -z], [x, y, z]], '#64748b', 1.2, { bias: 190, opacity: 0.7 });
}
