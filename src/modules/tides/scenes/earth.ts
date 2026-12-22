// Shared drawing of the Earth with its (strongly exaggerated) water envelope seen from above the north pole.
import { MOON, SUN, tideHeight } from '../../../core/physics/tides';
import type { createKit } from '../../../core/scene-kit';

/** Height of the water, m, in direction `angle` (rad) for the Moon at angle 0 and the Sun at `sun` (null: Moon only). */
export const waterHeight = (angle: number, sun: number | null, moon = MOON): number =>
  tideHeight(moon, angle) + (sun === null ? 0 : tideHeight(SUN, angle - sun));

/** Draws water and Earth centred at (cx, cy); `observer` is the angle of the coastal point. */
export function drawEarth(kit: ReturnType<typeof createKit>, cx: number, cy: number, sun: number | null, observer: number): void {
  const point = (angle: number, r: number) => [cx + r * Math.cos(angle), cy - r * Math.sin(angle)];
  let d = '';
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * 2 * Math.PI;
    const [x, y] = point(a, 62 + waterHeight(a, sun) * 40);
    d += `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  kit.path(`${d}Z`, '#7dd3fc', 1.5, 'rgba(56,189,248,0.55)');
  kit.circle(cx, cy, 44, '#3f6212', '#a3e635');
  const [ox, oy] = point(observer, 44);
  kit.line(cx, cy, ox, oy, '#f8fafc', 1, '3 3');
  kit.circle(ox, oy, 6, '#facc15', '#0f172a');
}
