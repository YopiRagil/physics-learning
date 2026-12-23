// Shared colours and the rotor for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { wind: '#7dd3fc', slow: '#6366f1', blade: '#e2e8f0', power: '#facc15', good: '#4ade80', warn: '#fb923c', bad: '#f87171' };

/** Three blades around `hub`, turning in the plane across the z axis. */
export function rotor(view: View3d, hub: Vec3, length: number, turn: number, bias = 0): void {
  for (let i = 0; i < 3; i += 1) {
    const a = turn + (i * 2 * Math.PI) / 3;
    const [ux, uy] = [Math.sin(a), Math.cos(a)];
    const p = (along: number, across: number): Vec3 => [hub[0] + ux * along + uy * across, hub[1] + uy * along - ux * across, hub[2]];
    const w = 1.5 + length * 0.05;
    view.face([p(2, -w * 0.5), p(length * 0.22, -w * 0.6), p(length, -0.6), p(length, 0.6), p(length * 0.22, w), p(2, w * 0.5)], COLORS.blade, { stroke: '#94a3b8', bias: bias + 4 });
  }
  view.ball(hub, 3 + length * 0.04, '#cbd5e1', { bias: bias + 8 });
}
