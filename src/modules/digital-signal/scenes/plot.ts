// Shared axes for one second of a signal in the range -1..1.
import type { createKit } from '../../../core/scene-kit';

export const X = (t: number): number => 20 + t * 360;
export const Y = (v: number): number => 135 - v * 95;

export function curve(f: (t: number) => number): string {
  let d = '';
  for (let i = 0; i <= 240; i++) d += `${i ? 'L' : 'M'} ${X(i / 240).toFixed(1)} ${Y(f(i / 240)).toFixed(1)} `;
  return d;
}

export function axis(kit: ReturnType<typeof createKit>): void {
  kit.line(20, Y(0), 380, Y(0), 'var(--c-stage-muted)', 0.6);
}
