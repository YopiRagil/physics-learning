// One cylinder with piston, crank, valves and spark. `angle` is the crank angle over one cycle, 0..4π.
import type { createKit } from '../../../core/scene-kit';

export const STROKES = ['Isap', 'Kompresi', 'Usaha', 'Buang'];
export const strokeOf = (angle: number): number => Math.floor((angle % (4 * Math.PI)) / Math.PI);

export function drawCylinder(kit: ReturnType<typeof createKit>, angle: number): void {
  const stroke = strokeOf(angle);
  const top = 90 + 40 * (1 - Math.cos(angle));
  const gas = ['rgba(56,189,248,0.35)', 'rgba(167,139,250,0.5)', 'rgba(251,146,60,0.6)', 'rgba(148,163,184,0.45)'][stroke];
  kit.rect(70, 60, 100, top - 60, gas, 'none', 0);
  kit.path('M 70 200 L 70 60 L 170 60 L 170 200', '#cbd5e1', 3);
  kit.rect(72, top, 96, 26, '#94a3b8', '#e2e8f0');
  const px = 120 + 40 * Math.sin(angle);
  const py = 240 - 30 * Math.cos(angle);
  kit.line(120, top + 13, px, py, '#e2e8f0', 6);
  kit.circle(120, 240, 6, '#e2e8f0');
  kit.line(120, 240, px, py, '#94a3b8', 8);
  kit.rect(78, stroke === 0 ? 62 : 54, 30, 7, '#38bdf8');
  kit.rect(132, stroke === 3 ? 62 : 54, 30, 7, '#f87171');
  kit.text(93, 46, 'katup isap', 'k-muted', 'middle');
  kit.text(148, 34, 'katup buang', 'k-muted', 'middle');
  const spark = angle % (4 * Math.PI) > 1.9 * Math.PI && angle % (4 * Math.PI) < 2.25 * Math.PI;
  if (spark) kit.path('M 120 62 L 112 76 L 122 74 L 116 88', '#fde047', 3);
}
