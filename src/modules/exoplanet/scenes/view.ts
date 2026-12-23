// Shared colours and the star for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { planet: '#38bdf8', light: '#facc15', red: '#ef4444', blue: '#3b82f6', good: '#4ade80', warn: '#fb923c' };

/** A star with a soft glow. */
export function star(view: View3d, at: Vec3, radius: number, color: string, bias = 0): void {
  view.ball(at, radius * 1.25, color, { opacity: 0.12, bias: bias - 40 });
  view.ball(at, radius * 1.1, color, { opacity: 0.2, bias: bias - 30 });
  view.ball(at, radius, color, { bias });
}

/** Closed circle in the plane of the orbit, tilted by `lean` around the x axis. */
export const ring = (radius: number, lean = 0): Vec3[] => Array.from({ length: 61 }, (_, i): Vec3 => {
  const a = (Math.PI * i) / 30;
  return [radius * Math.cos(a), radius * Math.sin(a) * Math.sin(lean), radius * Math.sin(a) * Math.cos(lean)];
});
