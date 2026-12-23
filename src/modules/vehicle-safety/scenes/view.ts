// Shared colours and the crash car for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { car: '#0ea5e9', frame: '#cbd5e1', wall: '#64748b', dark: '#334155', body: '#f97316', skin: '#d6a77a', belt: '#facc15', pad: '#f1f5f9', force: '#f472b6', good: '#4ade80', warn: '#fb923c', bad: '#ef4444', muted: '#64748b' };
export const WALL = 90;
export const METRE = 34; // px

/** Car that hits the wall on the right: `front` is where its undamaged nose would be. Returns the seat place. */
export function crashCar(view: View3d, front: number): number {
  const nose = Math.min(WALL, front);
  const cabin = front - 40; // where the hood meets the cabin
  view.box([WALL + 5, 36, 0], [10, 78, 84], COLORS.wall, { bias: -60 });
  view.box([(cabin + nose) / 2, 20, 0], [Math.max(2, nose - cabin), 20, 44], front > WALL + 1 ? COLORS.warn : COLORS.car, { bias: 0 });
  view.box([cabin - 32, 13, 0], [64, 8, 44], COLORS.car, { bias: -20 });
  view.box([cabin - 71, 22, 0], [14, 24, 44], COLORS.car, { bias: -10 });
  for (const z of [-22, 22]) {
    view.line([[cabin - 64, 32, z], [cabin - 54, 68, z], [cabin - 18, 68, z], [cabin, 30, z]], COLORS.frame, 2.4, { bias: z > 0 ? 40 : -40 });
    for (const x of [cabin - 60, cabin + 12]) {
      const tyre = Array.from({ length: 21 }, (_, i): Vec3 => [x + 10 * Math.cos((i * Math.PI) / 10), 10 + 10 * Math.sin((i * Math.PI) / 10), z]);
      view.face(tyre, '#0f172a', { bias: z > 0 ? 50 : -50 });
      view.line(tyre, COLORS.frame, 1.4, { bias: z > 0 ? 52 : -48 });
    }
  }
  view.box([cabin - 8, 32, 0], [7, 14, 40], COLORS.dark, { bias: 0 }); // dashboard
  view.box([cabin - 52, 20, 0], [14, 7, 20], COLORS.dark, { bias: 0 });
  view.box([cabin - 58, 36, 0], [5, 28, 20], COLORS.dark, { bias: -5 });
  return cabin - 48;
}
/** Seated passenger at `x`. */
export function passenger(view: View3d, x: number, belted: boolean): void {
  view.line([[x, 25, 0], [x + 16, 26, 0], [x + 21, 16, 0]], '#475569', 6, { bias: 10 });
  view.line([[x, 25, 0], [x + 2, 44, 0]], COLORS.body, 11, { bias: 14 });
  view.line([[x + 2, 41, 6], [x + 14, 36, 6]], COLORS.body, 4, { bias: 20 });
  view.ball([x + 4, 55, 0], 6.5, COLORS.skin, { bias: 20 });
  view.ball([x + 9, 56, 3], 1.2, '#0f172a', { bias: 30 });
  if (belted) view.line([[x - 4, 48, 6], [x + 7, 28, 7]], COLORS.belt, 2.6, { bias: 34 });
}
