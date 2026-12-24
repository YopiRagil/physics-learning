// Shared colours and helpers for these scenes.
import { stage } from '../../../core/stage3d';
import { shade, type Vec3 } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { red: '#ef4444', green: '#22c55e', blue: '#3b82f6', yellow: '#facc15', table: '#1e293b', metal: '#94a3b8', mirror: '#e2e8f0', glass: '#7dd3fc', one: '#f8fafc', two: '#fbbf24', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type View = ReturnType<typeof stage>['view'];
export const HALF = { x: 62, z: 56, screen: 60 }; // px from the splitter to the mirrors and the screen

/** Ring pattern on a screen that faces the viewer; `count` wavelengths at the centre. */
export function rings(view: View, [x, y, z]: Vec3, radius: number, count: number, clearness: number, color: string): void {
  const steps = 22;
  for (let i = steps; i >= 1; i -= 1) {
    const r = (radius * i) / steps;
    const light = (1 + clearness * Math.cos(2 * Math.PI * (count - 2.6 * ((i - 0.5) / steps) ** 2))) / 2;
    view.face(Array.from({ length: 26 }, (_, k): Vec3 => [x + r * Math.cos((k * Math.PI) / 13), y + r * Math.sin((k * Math.PI) / 13), z]), shade(color, 0.08 + 0.95 * light), { bias: 200 + (steps - i) * 0.5 });
  }
}

/** Table with lamp, beam splitter, two mirrors and screen; light runs along both arms. */
export function bench(view: View, time: number, color: string, count: number, clearness: number, moved: number): void {
  view.box([-4, -26, 0], [190, 6, 140], COLORS.table, { bias: -900 });
  const far = HALF.x + moved;
  view.box([-80, -10, 0], [28, 18, 18], COLORS.metal, { bias: -20 });
  view.box([-80, -21, 0], [18, 5, 14], '#475569', { bias: -30 });
  view.box([far + 3, -6, 0], [5, 30, 30], COLORS.mirror, { bias: 0 });
  view.box([far + 9, -20, 0], [16, 6, 20], '#475569', { bias: -10 });
  view.box([0, -6, -HALF.z - 3], [30, 30, 5], COLORS.mirror, { bias: -100 });
  view.face([[-11, -19, 11], [11, -19, -11], [11, 9, -11], [-11, 9, 11]], COLORS.glass, { opacity: 0.55, bias: 10 });
  const beam = (a: Vec3, b: Vec3) => view.line([a, b], color, 2.2, { opacity: 0.55, bias: -5 });
  beam([-66, -6, 0], [far, -6, 0]);
  beam([0, -6, 0], [0, -6, -HALF.z]);
  const routes: [Vec3[], string][] = [
    [[[-66, -6, 0], [0, -6, 0], [far, -6, 0], [0, -6, 0]], COLORS.one],
    [[[-66, -6, 0], [0, -6, 0], [0, -6, -HALF.z], [0, -6, 0]], COLORS.two],
  ];
  for (const [route, tint] of routes) {
    for (let k = 0; k < 7; k += 1) {
      let left = ((time * 0.35 + k / 7) % 1) * 200;
      for (let i = 0; i < 3; i += 1) {
        const [a, b] = [route[i], route[i + 1]];
        const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
        if (left <= long) { const p = left / long; view.ball([a[0] + (b[0] - a[0]) * p, -6, a[2] + (b[2] - a[2]) * p], 2.6, tint, { bias: 30 }); break; }
        left -= long;
      }
    }
  }
  // both waves on their way to the screen
  const wave = (phase: number, tint: string, bias: number) =>
    view.line(Array.from({ length: 41 }, (_, i): Vec3 => [0, -6 + 7 * Math.sin((i / 40) * 5 * Math.PI - time * 7 + phase), (i / 40) * HALF.screen]), tint, 1.8, { bias });
  wave(0, COLORS.two, 60);
  wave(2 * Math.PI * count, COLORS.one, 61);
  view.box([0, -6, HALF.screen + 2], [46, 46, 3], '#0f172a', { bias: 150 });
  rings(view, [0, -6, HALF.screen + 4], 21, count, clearness, color);
}
