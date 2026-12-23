// Shared colours and shapes for the gravitational wave scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { first: '#f97316', second: '#38bdf8', sheet: '#1d4ed8', ripple: '#93c5fd', ring: '#facc15', good: '#4ade80', warn: '#fb923c', laser: '#ef4444' };

/** Round sheet of space with the two-armed spiral wave; `lambda` in px, `phase` is the orbit angle. */
export function spiralSheet(view: View3d, radius: number, inner: number, lambda: number, phase: number, height: number, drop: number): void {
  const [rows, parts] = [15, 40];
  const point = (row: number, part: number): Vec3 => {
    const r = inner + ((radius - inner) * row) / rows;
    const a = (2 * Math.PI * part) / parts;
    // the wave runs outward, turns with the orbit and gets lower with distance
    const h = height * Math.sqrt(inner / r) * Math.cos(2 * (a + phase) - (2 * Math.PI * (r - inner)) / lambda);
    return [r * Math.cos(a), h - drop, r * Math.sin(a)];
  };
  view.face(Array.from({ length: parts }, (_, part) => point(0, part)), '#14306f', { bias: -60 });
  for (let row = 0; row < rows; row += 1) {
    for (let part = 0; part < parts; part += 1) {
      const corners = [point(row, part), point(row + 1, part), point(row + 1, part + 1), point(row, part + 1)];
      const level = (corners[0][1] + corners[2][1]) / 2 + drop;
      const light = Math.max(0, Math.min(1, 0.5 + level / (2 * Math.max(height, 0.1))));
      const mix = (from: number, to: number) => Math.round(from + (to - from) * light).toString(16).padStart(2, '0');
      view.face(corners, `#${mix(15, 147)}${mix(35, 197)}${mix(95, 253)}`, { opacity: 0.8, bias: -40 });
    }
  }
}

/** Places of the two bodies around their common centre; `gap` is their distance in px. */
export function pair(m1: number, m2: number, gap: number, phase: number, y: number): [Vec3, Vec3] {
  const [r1, r2] = [(gap * m2) / (m1 + m2), (gap * m1) / (m1 + m2)];
  // turning direction as in the sheet: the wave pattern is cos(2 (a + phase))
  return [[r1 * Math.cos(-phase), y, r1 * Math.sin(-phase)], [-r2 * Math.cos(-phase), y, -r2 * Math.sin(-phase)]];
}
export const bodySize = (mass: number) => 3 + 1.5 * mass ** (1 / 3);
