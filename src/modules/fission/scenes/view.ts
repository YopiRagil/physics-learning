// Shared colours for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { fuel: '#4ade80', neutron: '#facc15', rod: '#64748b', water: '#0ea5e9', good: '#4ade80', warn: '#fb923c', bad: '#f87171', glow: '#38bdf8' };

/** Reactor core: fuel rods in water with control rods that reach `depth` (0 to 1) into it. */
export function core(view: View3d, depth: number, glow: number): void {
  view.cylinder([0, -52, 0], 74, 96, '#0c4a6e', { bias: -400, top: '#0b3a57' });
  const spots: [number, number][] = [];
  for (let i = -2; i <= 2; i += 1) for (let k = -2; k <= 2; k += 1) if (i * i + k * k <= 5) spots.push([i * 24, k * 24]);
  spots.forEach(([x, z], n) => {
    const control = n % 4 === 2;
    if (!control) {
      view.ball([x, -4, z], 10 + 5 * glow, COLORS.glow, { opacity: 0.06 + 0.22 * glow, bias: z - 10 });
      view.cylinder([x, -44, z], 4.5, 80, COLORS.fuel, { bias: z });
    } else {
      const foot = 36 - 80 * depth;
      view.cylinder([x, foot, z], 5, 62, COLORS.rod, { bias: z + 4, top: '#cbd5e1' });
    }
  });
}
