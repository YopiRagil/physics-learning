// Shared colours and helpers for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { shell: '#0ea5e9', frame: '#bae6fd', battery: '#16a34a', motor: '#f97316', inverter: '#a78bfa', drive: '#fde047', back: '#4ade80', heat: '#f87171', road: '#334155', tyre: '#1e293b', air: '#38bdf8', tyres: '#fbbf24', hill: '#f472b6', cabin: '#a78bfa', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Road with dashes, posts and trees that slide past; `run` is the travelled way in px. Returns the point on the road at (x, height). */
export function road(view: View3d, ground: number, run: number, tilt = 0) {
  const place = (x: number, y: number): [number, number] => [x * Math.cos(tilt) - y * Math.sin(tilt), ground + x * Math.sin(tilt) + y * Math.cos(tilt)];
  const slide = (x: number, period: number) => ((((x - run) % period) + period) % period) - period / 2;
  view.prism([place(-98, 0), place(98, 0), place(98, -9), place(-98, -9)], 0, 96, COLORS.road, { bias: -600 });
  for (let i = 0; i < 5; i += 1) {
    const x = slide(i * 39, 195);
    if (Math.abs(x) < 89) view.line([[...place(x - 8, 0.3), 42], [...place(x + 8, 0.3), 42]], '#e2e8f0', 2, { bias: -400 });
  }
  for (let i = 0; i < 4; i += 1) {
    const x = slide(20 + i * 49, 196);
    const opacity = Math.max(0, Math.min(1, (96 - Math.abs(x)) / 14));
    const [px, py] = place(x, 0);
    if (opacity === 0) continue;
    view.line([[px, py, -44], [px, py + 20, -44]], '#92400e', 3, { bias: -500, opacity });
    view.ball([px, py + 28 + (i % 2) * 6, -44], 11 + (i % 2) * 2, '#15803d', { bias: -490, opacity });
  }
  return place;
}

/** See-through example car facing +x: battery in the floor, inverter, and a motor at the rear axle. `turn` is the wheel angle. */
export function car(view: View3d, place: (x: number, y: number) => [number, number], turn: number, tilt = 0): void {
  const at = (x: number, y: number, z: number): Vec3 => [...place(x, y), z];
  view.prism([[-73, 8], [73, 8], [74, 16], [68, 25], [38, 31], [-68, 31], [-75, 20]].map(([x, y]) => place(x, y)), 0, 52, COLORS.shell, { opacity: 0.32, bias: -150 });
  view.prism([[-62, 31], [38, 31], [12, 53], [-38, 53]].map(([x, y]) => place(x, y)), 0, 46, COLORS.frame, { opacity: 0.22, bias: -140 });
  view.box(at(2, 12, 0), [66, 8, 44], COLORS.battery, { turn: tilt, bias: 0 });
  for (let i = 1; i < 6; i += 1) view.line([at(-31 + i * 11, 8.5, 22.4), at(-31 + i * 11, 15.5, 22.4)], '#14532d', 1.2, { bias: 60 });
  view.box(at(-24, 25, 6), [14, 7, 20], COLORS.inverter, { turn: tilt, bias: 20 });
  view.wheel(at(-46, 15, 4), 8.5, 22, COLORS.motor, { turn: turn * 1.5, bias: 30 });
  for (const z of [-26, 26]) {
    for (const x of [-46, 46]) {
      view.wheel(at(x, 12, z), 12, 7, COLORS.tyre, { turn, bias: z > 0 ? 40 : -100 });
      view.line(Array.from({ length: 25 }, (_, i) => at(x + 7 * Math.cos((i * Math.PI) / 12), 12 + 7 * Math.sin((i * Math.PI) / 12), z + 3.6)), '#cbd5e1', 1.8, { bias: z > 0 ? 60 : -90 });
    }
    view.line([at(-75, 20, z), at(-68, 31, z), at(-62, 31, z), at(-38, 53, z), at(12, 53, z), at(38, 31, z), at(68, 25, z), at(74, 16, z)], COLORS.frame, 1.6, { bias: z > 0 ? 80 : -130 });
    view.line([at(-12, 53, z), at(-12, 31, z)], COLORS.frame, 1.2, { bias: z > 0 ? 80 : -130 });
  }
}

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
