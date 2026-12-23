// Shared colours and charge signs for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { plus: '#f87171', minus: '#38bdf8', metal: '#cbd5e1', gold: '#facc15', rod: '#a78bfa', glass: '#7dd3fc', cloth: '#b45309', table: '#57534e', force: '#f472b6', weight: '#4ade80', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** A plus or minus sign at a point. */
export function sign(view: View3d, p: Vec3, value: number, bias = 90): void {
  view.ball(p, 4.6, value > 0 ? COLORS.plus : COLORS.minus, { bias });
  view.label(p, 'k-strong', value > 0 ? '+' : '−', { dy: 4 });
}

/** Signed text for nC, with a real minus sign. */
export const signed = (value: number) => `${value > 0.004 ? '+' : value < -0.004 ? '−' : ''}${Math.abs(value).toFixed(2).replace('.', ',')}`;
