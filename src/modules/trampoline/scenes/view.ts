// Shared colours and helpers for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { skin: '#fdba74', shirt: '#38bdf8', trousers: '#6366f1', helper: '#f472b6', frame: '#64748b', mat: '#334155', spring: '#fb923c', rope: '#cbd5e1', plank: '#b45309', height: '#38bdf8', motion: '#4ade80', stretch: '#fb923c', lost: '#f87171', good: '#4ade80', warn: '#fb923c', mark: '#fde047', muted: '#64748b' };

export const GROUND = -62;
/** Height of the bar of the swings; the drawing is scaled so that every swing fits below it. */
export const TOP = 76;
/** Pixels per metre when the rider's centre of mass hangs `length` metres below the bar. */
export const swingScale = (length: number) => (TOP - GROUND) / (length + 0.85);

/** Point in the plane of the swing: `r` metres from the bar along the rope, `s` metres forward, `z` pixels sideways. */
export const onSwing = (length: number, angle: number) => (r: number, s: number, z = 0): Vec3 => [
  (r * Math.sin(angle) + s * Math.cos(angle)) * swingScale(length),
  TOP - (r * Math.cos(angle) - s * Math.sin(angle)) * swingScale(length),
  z,
];

/** Ground, two A-shaped stands and the bar. */
export function swingFrame(view: View3d): void {
  view.face([[-98, GROUND, -50], [98, GROUND, -50], [98, GROUND, 50], [-98, GROUND, 50]], '#1e3a2f', { bias: -900 });
  for (const z of [-40, 40]) {
    for (const x of [-66, 66]) view.line([[x, GROUND, z], [0, TOP, z]], COLORS.frame, 5, { bias: z > 0 ? 60 : -400 });
  }
  view.line([[0, TOP, -44], [0, TOP, 44]], '#94a3b8', 6, { bias: 20 });
}
