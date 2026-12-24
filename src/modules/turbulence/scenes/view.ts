// Shared helpers: colours, a pipe lying along x and the fixed, repeatable wobble that stands for eddies (an illustration, not a
// fluid simulation).
import type { Regime } from '../../../core/physics/turbulence';
import type { View3d, Vec3, Camera } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { dye: '#f472b6', water: '#38bdf8', glass: '#94a3b8', smooth: '#4ade80', between: '#fde047', churning: '#fb923c', smoke: '#cbd5e1', metal: '#94a3b8', slow: '#f472b6', wind: '#7dd3fc' };
export const REGIME: Record<Regime, { word: string; color: string }> = {
  smooth: { word: 'tenang', color: COLORS.smooth },
  between: { word: 'peralihan', color: COLORS.between },
  churning: { word: 'bergolak', color: COLORS.churning },
};

const part = (x: number) => x - Math.floor(x);
export const wrap = part;
/** k-th number of a fixed random-looking sequence, 0..1. */
export const hash = (k: number) => part(Math.sin(k * 12.9898 + 4.1) * 43758.5453);
/** Irregular wobble between about -1 and 1 that drifts along s with the flow. */
export const wobble = (s: number, t: number, seed: number) =>
  0.45 * Math.sin(s * 0.11 + seed * 1.7 + t * 1.1) + 0.33 * Math.sin(s * 0.23 + seed * 2.9 - t * 1.7) + 0.22 * Math.sin(s * 0.47 + seed * 4.3 + t * 2.9);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));

export function pipe(view: View3d, camera: Camera, from: number, to: number, radius: number): void {
  const ring = (x: number, a: number): Vec3 => [x, radius * Math.cos(a), radius * Math.sin(a)];
  // the two lines where the wall turns away from the viewer
  const a = Math.atan2(-Math.sin(camera.pitch), Math.cos(camera.yaw) * Math.cos(camera.pitch));
  view.face([ring(from, a), ring(to, a), ring(to, a + Math.PI), ring(from, a + Math.PI)], '#1e3a5f', { opacity: 0.45, bias: -300, stroke: COLORS.glass });
  for (const x of [from, to]) view.line(Array.from({ length: 33 }, (_, i) => ring(x, (i * Math.PI) / 16)), COLORS.glass, 1.2, { opacity: 0.9, bias: x === from ? -200 : 200 });
}
