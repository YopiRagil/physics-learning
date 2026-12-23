// Shared colours and the cut-open loudspeaker for the loudspeaker scenes. The axis of the cone runs along x.
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export { stage } from '../../../core/stage3d';

export const COLORS = { magnet: '#b91c1c', iron: '#64748b', coil: '#f59e0b', cone: '#cbd5e1', sound: '#7dd3fc', force: '#4ade80', curve: '#38bdf8', warn: '#fb923c' };

const around = (x: number, r: number, a: number): Vec3 => [x, r * Math.sin(a), -r * Math.cos(a)];

/** Far half of a surface of revolution around the x axis, from [x, radius] pairs. The near half is cut away. */
export function halfShell(view: View3d, profile: [number, number][], color: string, bias = 0, parts = 14): void {
  for (let k = 0; k + 1 < profile.length; k += 1) {
    const [[x0, r0], [x1, r1]] = [profile[k], profile[k + 1]];
    for (let i = 0; i < parts; i += 1) {
      const a0 = -Math.PI / 2 + (Math.PI * i) / parts;
      const a1 = -Math.PI / 2 + (Math.PI * (i + 1)) / parts;
      view.face([around(x0, r0, a0), around(x1, r1, a0), around(x1, r1, a1), around(x0, r0, a1)], shade(color, 0.62 + 0.4 * ((i + 0.5) / parts)), { bias });
    }
  }
}

export const circleAt = (x: number, r: number): Vec3[] => Array.from({ length: 41 }, (_, i) => around(x, r, (Math.PI * i) / 20));

/** The driver with its coil and cone moved by `shift` px. */
export function driver(view: View3d, shift: number): void {
  // magnet ring, back plate and iron core
  halfShell(view, [[-62, 6], [-62, 46], [-34, 46], [-34, 21], [-56, 21]], COLORS.magnet, -40);
  halfShell(view, [[-62, 0], [-62, 13], [-34, 13], [-34, 0]], COLORS.iron, -20);
  // basket
  for (let i = 0; i <= 4; i += 1) {
    const a = -Math.PI / 2 + (Math.PI * i) / 4;
    view.line([around(-34, 44, a), around(12, 72, a)], '#475569', 3, { bias: -60 });
  }
  halfShell(view, [[12, 66], [12, 74]], '#475569', -10);
  // coil on its former, then the cone and its soft rim
  halfShell(view, [[-54 + shift, 17], [-22 + shift, 17]], '#e5e7eb', 10);
  for (let i = 0; i < 6; i += 1) {
    const x = -52 + i * 4 + shift;
    view.line(Array.from({ length: 15 }, (_, k) => around(x, 18.5, -Math.PI / 2 + (Math.PI * k) / 14)), COLORS.coil, 2.4, { bias: 20 });
  }
  halfShell(view, [[-22 + shift, 17], [-8 + shift, 40], [8 + shift, 60], [12, 66]], COLORS.cone, 5);
  halfShell(view, [[-22 + shift, 17], [-16 + shift, 10], [-14 + shift, 0]], '#94a3b8', 12);
}

/** Pressure fronts that leave the cone and fade away; `phase` in waves, `lambda` in px. */
export function soundFronts(view: View3d, phase: number, lambda: number, strength: number, reach = 112): void {
  for (let k = 0; ; k += 1) {
    const d = ((phase % 1) + k) * lambda;
    if (d > reach) break;
    view.line(circleAt(20 + d, 52 + d * 0.16), COLORS.sound, 1 + 2 * strength, { opacity: Math.max(0.05, 0.75 * strength * (1 - d / reach)), bias: 30 });
  }
}
