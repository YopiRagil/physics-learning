// Cloud and a steady lightning bolt (no rapid flashing).
import type { createKit } from '../../../core/scene-kit';

export function drawCloud(kit: ReturnType<typeof createKit>, x: number, y: number): void {
  for (const [dx, dy, r] of [[-45, 8, 26], [-12, -8, 36], [28, -2, 32], [52, 14, 22], [5, 16, 30]]) kit.circle(x + dx, y + dy, r, '#475569');
}

export function drawBolt(kit: ReturnType<typeof createKit>, x: number, top: number, bottom: number, share = 1): void {
  const offsets = [0, -14, 6, -10, 12, -4, 0];
  const count = Math.max(1, Math.round(share * 6));
  const d = offsets
    .slice(0, count + 1)
    .map((dx, i) => `${i ? 'L' : 'M'} ${x + dx} ${top + ((bottom - top) * i) / 6}`)
    .join(' ');
  kit.path(d, '#fde047', 3);
}
