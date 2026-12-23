// Shared colours and drawings for the balloon scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { lift: '#4ade80', load: '#f87171', hot: '#fb923c', air: '#38bdf8', basket: '#b45309', ground: '#1f3a2b' };
const GORES = ['#ef4444', '#facc15', '#38bdf8'];

/** Balloon skin as a body of revolution around the vertical through `center`; `neck` > 0 pulls the lower half down to a mouth. */
export function skin(view: View3d, center: Vec3, radius: number, neck: number, colors: string[] = GORES, opacity?: number): void {
  const rows = 8;
  const gores = 12;
  const point = (row: number, gore: number): Vec3 => {
    const a = (Math.PI * row) / rows; // 0 at the top
    const low = Math.max(0, -Math.cos(a));
    const r = radius * Math.max(Math.sin(a), neck * 0.28 * low);
    const turn = (2 * Math.PI * gore) / gores;
    return [center[0] + r * Math.cos(turn), center[1] + radius * Math.cos(a) * (1 + neck * 0.3 * low), center[2] + r * Math.sin(turn)];
  };
  for (let row = 0; row < rows; row += 1) {
    for (let gore = 0; gore < gores; gore += 1) view.face([point(row, gore), point(row + 1, gore), point(row + 1, gore + 1), point(row, gore + 1)], colors[gore % colors.length], { opacity, bias: 5 });
  }
}

/** Hot-air balloon whose basket stands at `foot`. */
export function hotAirBalloon(view: View3d, foot: Vec3, radius: number, burning: boolean): void {
  const [x, y, z] = foot;
  const mouth = y + 20;
  skin(view, [x, mouth + radius * 1.3, z], radius, 1);
  for (const [dx, dz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) view.line([[x + dx, y + 8, z + dz], [x + dx * 1.6, mouth + 2, z + dz * 1.6]], '#cbd5e1', 0.8, { bias: 2 });
  view.box([x, y + 4, z], [10, 8, 10], COLORS.basket, { bias: 4 });
  if (burning) view.ball([x, y + 15, z], 3.4, COLORS.hot, { bias: 12 });
}

/** Height scale: a post with marks from 0 to `max`. */
export function ruler(view: View3d, x: number, height: number, max: number, unit: string, show: (value: number) => string): void {
  view.line([[x, 0, 0], [x, height, 0]], '#94a3b8', 1.5, { bias: -80 });
  for (const part of [0, 0.5, 1]) {
    view.line([[x - 4, height * part, 0], [x + 4, height * part, 0]], '#94a3b8', 1.5, { bias: -80 });
    view.label([x, height * part, 0], 'k-muted', `${show(max * part)} ${unit}`, { dx: -8, dy: 3, anchor: 'end' });
  }
}
