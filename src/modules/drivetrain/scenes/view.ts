// Shared colours and solids for the drivetrain scenes: toothed gears and discs with an axis in any direction.
import type { Vec3, View3d } from '../../../core/view3d';
import { shade } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { drive: '#fb923c', wheel: '#38bdf8', third: '#c084fc', good: '#4ade80', warn: '#f87171', mark: '#fde047', steel: '#94a3b8', dark: '#475569', tyre: '#334155' };

export const TURN = 2 * Math.PI;
export const pathOf = (points: [number, number][]) => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;

/** Centre and two directions of a wheel: angle 0 points along `u`, a quarter turn along `w`; it is `thick` deep along `n`. */
export interface Frame { at: Vec3; u: Vec3; w: Vec3; n: Vec3 }
const add = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const onFrame = (f: Frame, radius: number, angle: number, deep = 0): Vec3 => add(add(add(f.at, f.u, radius * Math.cos(angle)), f.w, radius * Math.sin(angle)), f.n, deep);

export const pitchRadius = (teeth: number, module: number): number => (teeth * module) / 2;

/** Corners of a gear, one tooth centred on `turn`; teeth and gaps are about equally wide on the pitch circle, so two gears mesh. */
function outline(teeth: number, module: number, turn: number): [number, number][] {
  const pitch = TURN / teeth;
  const [root, tip] = [pitchRadius(teeth, module) - 1.1 * module, pitchRadius(teeth, module) + 0.95 * module];
  return Array.from({ length: teeth }, (_, i) => ([[root, -0.32], [tip, -0.14], [tip, 0.14], [root, 0.32]] as const).map(([r, a]): [number, number] => [r, turn + (i + a) * pitch])).flat();
}

interface Look { bias?: number; opacity?: number }

/** Stack of equal (or, with `taper`, shrinking) outlines along the axis: a light solid with few shapes. */
function stack(view: View3d, f: Frame, corners: [number, number][], thick: number, color: string, taper: number, { bias = 0, opacity }: Look): void {
  const a = view.at(f.at);
  const b = view.at(onFrame(f, 0, 0, thick));
  const steps = Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 1.8));
  for (let i = 0; i <= steps; i += 1) {
    const deep = (thick * i) / steps;
    const near = b.depth > a.depth ? i === steps : i === 0;
    view.face(corners.map(([r, angle]) => onFrame(f, r * (1 - taper * deep), angle, deep)), shade(color, near ? 0.95 : 0.5), { bias, opacity, stroke: shade(color, near ? 0.6 : 0.45) });
  }
}

/** Gear with a yellow mark on one tooth and a hub; `taper` is the relative loss of radius per px along the axis (bevel gears). */
export function gear(view: View3d, f: Frame, teeth: number, module: number, thick: number, color: string, turn: number, { taper = 0, mark = true, ...look }: Look & { taper?: number; mark?: boolean } = {}): void {
  stack(view, f, outline(teeth, module, turn), thick, color, taper, look);
  const r = pitchRadius(teeth, module) - 1.6 * module;
  const nearEnd = view.at(onFrame(f, 0, 0, thick)).depth > view.at(f.at).depth ? thick : 0;
  const k = 1 - taper * nearEnd;
  const bias = (look.bias ?? 0) + 1;
  if (mark) view.line([onFrame(f, r * 0.45 * k, turn, nearEnd), onFrame(f, (r + 2.2 * module) * k, turn, nearEnd)], COLORS.mark, 2.4, { bias });
}

/** Round disc with spokes that show the turning. */
export function disc(view: View3d, f: Frame, radius: number, thick: number, color: string, turn: number, { spokes = 3, spoke = '#0f172a', ...look }: Look & { spokes?: number; spoke?: string } = {}): void {
  stack(view, f, Array.from({ length: 36 }, (_, i): [number, number] => [radius, (i * TURN) / 36]), thick, color, 0, look);
  const nearEnd = view.at(onFrame(f, 0, 0, thick)).depth > view.at(f.at).depth ? thick : 0;
  for (let i = 0; i < spokes; i += 1) {
    const angle = turn + (i * TURN) / spokes;
    view.line([onFrame(f, radius * 0.3, angle, nearEnd), onFrame(f, radius * 0.85, angle, nearEnd)], i === 0 ? COLORS.mark : spoke, 2.4, { bias: (look.bias ?? 0) + 1 });
  }
}
