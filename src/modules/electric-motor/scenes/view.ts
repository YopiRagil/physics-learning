// Shared colours and helpers for the electric motor scenes, and the drawing of a small DC motor.
import type { Vec3, View3d } from '../../../core/view3d';

export { stage } from '../../../core/stage3d';

export const COLORS = { electric: '#facc15', heat: '#f87171', motion: '#4ade80', current: '#facc15', emf: '#38bdf8', body: '#64748b', drum: '#c2773a', rope: '#e2e8f0', load: '#7c3aed' };

/** Motor lying along z with its shaft toward the viewer; the shaft ends at z = 34. */
export function motorBody(view: View3d, [x, y, z]: Vec3, turn: number): void {
  view.box([x, y - 30, z - 10], [52, 8, 44], '#475569', { bias: -30 });
  view.wheel([x, y, z - 10], 27, 46, COLORS.body, { bias: -10 });
  view.wheel([x, y, z + 20], 4, 16, '#e2e8f0', { turn, bias: 5 });
}
