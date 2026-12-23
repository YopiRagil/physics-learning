// Shared colours and a block of semiconductor legs for these scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { hot: '#ef4444', cold: '#38bdf8', electron: '#facc15', hole: '#f472b6', good: '#4ade80', warn: '#fb923c', bad: '#f87171', n: '#3b82f6', p: '#ec4899' };

/** Colour between blue (0) and red (1). */
export function heatColor(share: number): string {
  const s = Math.min(1, Math.max(0, share));
  const hex = (a: number, b: number) => Math.round(a + (b - a) * s).toString(16).padStart(2, '0');
  return `#${hex(56, 239)}${hex(150, 68)}${hex(230, 60)}`;
}

/** Module: plate below and above, eight legs between them; carriers move by `shift` leg heights toward the lower plate. */
export function moduleBlock(view: View3d, top: string, bottom: string, shift: number): void {
  view.box([0, -34, 0], [124, 10, 66], bottom, { bias: -120 });
  for (let i = 0; i < 4; i += 1) {
    for (let k = 0; k < 2; k += 1) {
      const x = -45 + i * 30;
      const z = k === 0 ? -16 : 16;
      const isN = (i + k) % 2 === 0;
      view.box([x, 0, z], [17, 50, 17], isN ? COLORS.n : COLORS.p, { opacity: 0.55, bias: z });
      for (let q = 0; q < 3; q += 1) {
        const f = (((shift + q / 3 + i * 0.13) % 1) + 1) % 1;
        view.ball([x, 24 - 48 * f, z], 3.2, isN ? COLORS.electron : '#ffffff', { bias: z + 20 });
      }
    }
  }
  const link = (x: number, y: number): Vec3 => [x, y, 0];
  for (const x of [-30, 30]) view.box(link(x, 27), [48, 4, 52], '#d97706', { bias: 40, opacity: 0.9 });
  view.box([0, 34, 0], [124, 10, 66], top, { bias: 120, opacity: 0.85 });
}
