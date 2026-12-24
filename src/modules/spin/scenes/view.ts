// Shared bench: oven, magnets with one pointed and one grooved pole, and the glass plate. The beam runs along x.
import type { Vec3, View3d } from '../../../core/view3d';

export { stage } from '../../../core/stage3d';

export const COLORS = { up: '#38bdf8', down: '#fb923c', atom: '#e2e8f0', north: '#b91c1c', south: '#1d4ed8', oven: '#b45309', plate: '#94a3b8', stop: '#64748b', good: '#4ade80', warn: '#fb923c', muted: '#64748b', theory: '#fde047' };
export const tint = (value: number): string => (value > 0 ? COLORS.up : COLORS.down);

type Cross = [y: number, z: number][];

/** Point at height y and side z of a cross-section that is turned by `turn` rad about the beam. */
export const turned = (x: number, y: number, z: number, turn: number): Vec3 => [x, y * Math.cos(turn) - z * Math.sin(turn), y * Math.sin(turn) + z * Math.cos(turn)];

/** A convex bar along x with this cross-section; only sides that face the viewer are drawn. */
function bar(view: View3d, cross: Cross, from: number, to: number, turn: number, color: string, opacity: number): void {
  const zero = view.at([0, 0, 0]).depth;
  const toward = (n: Vec3) => view.at(n).depth > zero;
  const mid = cross.reduce(([a, b], [y, z]) => [a + y / cross.length, b + z / cross.length], [0, 0]);
  const dark = (factor: number) => `#${[1, 3, 5].map((k) => Math.round(Number.parseInt(color.slice(k, k + 2), 16) * factor).toString(16).padStart(2, '0')).join('')}`;
  cross.forEach(([y0, z0], k) => {
    const [y1, z1] = cross[(k + 1) % cross.length];
    let [ny, nz] = [z1 - z0, y0 - y1];
    if (ny * (y0 - mid[0]) + nz * (z0 - mid[1]) < 0) [ny, nz] = [-ny, -nz];
    if (!toward(turned(0, ny, nz, turn))) return;
    view.face([turned(from, y0, z0, turn), turned(to, y0, z0, turn), turned(to, y1, z1, turn), turned(from, y1, z1, turn)], dark(0.6 + 0.3 * Math.max(0, ny / Math.hypot(ny, nz))), { opacity });
  });
  const end = toward([1, 0, 0]) ? to : from;
  view.face(cross.map(([y, z]) => turned(end, y, z, turn)), dark(0.8), { opacity });
}

/** Magnet between x = from and x = to. `size` scales the cross-section; an even magnet has two flat poles. */
export function magnet(view: View3d, from: number, to: number, { turn = 0, size = 1, even = false, opacity = 0.85 } = {}): void {
  const cross = (points: Cross): Cross => points.map(([y, z]) => [y * size, z * size]);
  if (even) {
    bar(view, cross([[40, -20], [40, 20], [20, 20], [20, -20]]), from, to, turn, COLORS.north, opacity);
    bar(view, cross([[-40, -20], [-40, 20], [-20, 20], [-20, -20]]), from, to, turn, COLORS.south, opacity);
    return;
  }
  bar(view, cross([[42, -18], [42, 18], [32, 18], [17, 0], [32, -18]]), from, to, turn, COLORS.north, opacity);
  bar(view, cross([[-40, -20], [-40, 20], [-26, 20], [-26, -20]]), from, to, turn, COLORS.south, opacity);
  for (const side of [-1, 1]) bar(view, cross([[-26, side * 20], [-16, side * 20], [-16, side * 14], [-26, side * 8]]), from, to, turn, COLORS.south, opacity);
}

export function oven(view: View3d, x: number, y = 0): void {
  view.box([x, y, 0], [24, 26, 26], COLORS.oven, { bias: 5 });
  view.label([x, y + 13, 0], 'k-text', 'tungku', { dy: -10 });
}

/** Glass plate facing the beam. */
export function plate(view: View3d, x: number, half: number, wide: number, turn = 0): void {
  view.face([turned(x, half, wide, turn), turned(x, half, -wide, turn), turned(x, -half, -wide, turn), turned(x, -half, wide, turn)], COLORS.plate, { opacity: 0.35, stroke: '#cbd5e1', bias: -10 });
}

/** Atoms leave one after another; the j-th drawn atom stands for one of `total` counted atoms. */
export function timeline(total: number, drawn: number, length: number, flight: number) {
  const gap = length / drawn;
  return {
    end: length + flight + 0.4,
    indexOf: (j: number) => Math.min(total - 1, Math.floor((j * total) / drawn)),
    counted: (time: number) => Math.max(0, Math.min(total, Math.round(((time - flight) / (length - gap)) * total))),
    flying: (time: number): [number, number][] => Array.from({ length: drawn }, (_, j) => [j, (time - j * gap) / flight] as [number, number]).filter(([, part]) => part > 0 && part < 1),
  };
}
