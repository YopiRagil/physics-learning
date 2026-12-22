// A simple rocket with an animated exhaust flame.
import type { createKit } from '../../../core/scene-kit';

export function drawRocket(kit: ReturnType<typeof createKit>, x: number, y: number, flame: number, time: number): void {
  if (flame > 0) {
    const length = flame * (1 + 0.15 * Math.sin(time * 25));
    kit.path(`M ${x - 9} ${y + 30} L ${x} ${y + 30 + length} L ${x + 9} ${y + 30} Z`, '#fb923c', 1, '#facc15');
  }
  kit.path(`M ${x} ${y - 40} Q ${x + 16} ${y - 18} ${x + 13} ${y + 28} L ${x - 13} ${y + 28} Q ${x - 16} ${y - 18} ${x} ${y - 40} Z`, '#e2e8f0', 1.5, '#cbd5e1');
  kit.path(`M ${x - 12} ${y + 8} L ${x - 24} ${y + 32} L ${x - 12} ${y + 28} Z M ${x + 12} ${y + 8} L ${x + 24} ${y + 32} L ${x + 12} ${y + 28} Z`, '#f87171', 1, '#f87171');
  kit.circle(x, y - 8, 6, '#38bdf8', '#0f172a');
}
