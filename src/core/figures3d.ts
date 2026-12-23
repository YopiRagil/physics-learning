// Simple figures for the 3D stage that more than one module uses: a standing person and a bicycle with a rider.
import type { Vec3, View3d } from './view3d';

/** A person `height` px tall who looks along the x axis (`facing` 1 or -1). */
export function person(view: View3d, foot: Vec3, height: number, color: string, facing: 1 | -1 = 1, opacity = 1, bias = 0): void {
  const [x, y, z] = foot;
  const h = (part: number) => y + part * height;
  const look = { opacity, bias };
  for (const side of [-1, 1]) view.line([[x, h(0.02), z + side * 0.06 * height], [x, h(0.48), z + side * 0.04 * height]], '#64748b', 0.09 * height, look);
  view.box([x, h(0.65), z], [0.15 * height, 0.36 * height, 0.26 * height], color, look);
  view.ball([x, h(0.92), z], 0.085 * height, '#d6a77a', { opacity, bias: bias + 6 });
  view.ball([x + facing * 0.07 * height, h(0.925), z + 0.02 * height], 0.02 * height + 0.6, '#0f172a', { opacity, bias: bias + 12 });
}

/** Bicycle that rides toward +x: `at` is the road point between the wheels, `size` the radius of a wheel in px, `tilt` the slope. */
export function bike(view: View3d, at: Vec3, size: number, turn: number, pedal: number, tilt = 0, bias = 0): void {
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const p = (x: number, y: number, z = 0): Vec3 => [at[0] + size * (x * cos - y * sin), at[1] + size * (x * sin + y * cos), at[2] + size * z];
  const thin = Math.max(1.2, size * 0.09);
  for (const x of [-1.5, 1.5]) {
    view.line(Array.from({ length: 25 }, (_, i) => p(x + Math.cos((i * Math.PI) / 12), 1 + Math.sin((i * Math.PI) / 12))), '#cbd5e1', thin * 1.4, { bias });
    for (let i = 0; i < 3; i += 1) {
      const a = -turn + (i * Math.PI) / 3;
      view.line([p(x + 0.95 * Math.cos(a), 1 + 0.95 * Math.sin(a)), p(x - 0.95 * Math.cos(a), 1 - 0.95 * Math.sin(a))], '#64748b', thin * 0.5, { bias });
    }
  }
  const [crank, seat, bar] = [p(-0.25, 0.9), p(-0.65, 2.4), p(1.05, 2.5)];
  view.line([p(-1.5, 1), crank, p(1, 2.2), p(-0.6, 2.1), p(-1.5, 1)], '#f97316', thin, { bias: bias + 2 });
  view.line([crank, seat], '#f97316', thin, { bias: bias + 2 });
  view.line([p(1.5, 1), bar], '#f97316', thin, { bias: bias + 2 });
  const hip = p(-0.6, 2.65);
  for (const side of [-1, 1]) {
    const a = -pedal + (side > 0 ? 0 : Math.PI);
    const foot = p(-0.25 + 0.5 * Math.cos(a), 0.9 + 0.5 * Math.sin(a), side * 0.18);
    const knee = p(0.25 + 0.22 * Math.cos(a), 2 + 0.3 * Math.sin(a), side * 0.18);
    view.line([crank, foot], '#e2e8f0', thin, { bias: bias + 3 + side });
    view.line([hip, knee, foot], side > 0 ? '#3b82f6' : '#1e40af', thin * 2.4, { bias: bias + 4 + 3 * side });
  }
  view.line([hip, p(0.2, 4.1)], '#22c55e', thin * 4, { bias: bias + 5 });
  view.line([p(0.15, 3.9), bar], '#d6a77a', thin * 1.6, { bias: bias + 6 });
  view.ball(p(0.45, 4.65), size * 0.42, '#d6a77a', { bias: bias + 7 });
}
