// Shared pieces: colours, curved blocks around a ring, and energy texts.
import { formatNumber, formatSci } from '../../../core/format';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
export const COLORS = { one: '#38bdf8', two: '#fb923c', magnet: '#3b82f6', cavity: '#facc15', detector: '#94a3b8', field: '#a78bfa', light: '#fde047', good: '#4ade80', warn: '#fb923c', grey: '#64748b', pole: '#dc2626' };

/** Point of a level ring; the angle runs from +x toward the viewer. */
export const onRing = (radius: number, angle: number, y = 0): Vec3 => [radius * Math.cos(angle), y, radius * Math.sin(angle)];
export const arc = (radius: number, from: number, to: number, y = 0, parts = 40): Vec3[] => Array.from({ length: parts + 1 }, (_, i) => onRing(radius, from + ((to - from) * i) / parts, y));

const tone = (color: string, factor: number) => `#${[1, 3, 5].map((k) => Math.min(255, Math.round(Number.parseInt(color.slice(k, k + 2), 16) * factor)).toString(16).padStart(2, '0')).join('')}`;

/** Curved block between two radii and two angles, from height y0 to y1. Only sides facing the viewer are drawn. */
export function curvedBlock(view: View3d, [r0, r1]: [number, number], [a0, a1]: [number, number], [y0, y1]: [number, number], color: string, { opacity = 1, bias = 0, centre = [0, 0, 0] as Vec3, parts = 4 } = {}): void {
  const put = ([x, y, z]: Vec3): Vec3 => [x + centre[0], y + centre[1], z + centre[2]];
  const toward = (n: Vec3) => view.at(n).depth > view.at([0, 0, 0]).depth;
  for (let i = 0; i < parts; i += 1) {
    const [a, b] = [a0 + ((a1 - a0) * i) / parts, a0 + ((a1 - a0) * (i + 1)) / parts];
    const mid = (a + b) / 2;
    const wall = (r: number, factor: number) => view.face([onRing(r, a, y0), onRing(r, b, y0), onRing(r, b, y1), onRing(r, a, y1)].map(put), tone(color, factor), { opacity, bias });
    if (toward(onRing(1, mid))) wall(r1, 0.65);
    else wall(r0, 0.5);
    view.face([onRing(r0, a, y1), onRing(r0, b, y1), onRing(r1, b, y1), onRing(r1, a, y1)].map(put), color, { opacity, bias: bias + 1 });
  }
  for (const [angle, side] of [[a0, -1], [a1, 1]]) {
    if (toward([-Math.sin(angle) * side, 0, Math.cos(angle) * side])) view.face([onRing(r0, angle, y0), onRing(r1, angle, y0), onRing(r1, angle, y1), onRing(r0, angle, y1)].map(put), tone(color, 0.8), { opacity, bias });
  }
}

const digits = (x: number) => (x < 10 ? 2 : x < 100 ? 1 : 0);
/** Energy with a fitting multiple of eV. */
export function energyText(gev: number): string {
  if (gev >= 1e6) return `${formatNumber(gev / 1e6, digits(gev / 1e6))} PeV`;
  if (gev >= 1000) return `${formatNumber(gev / 1000, digits(gev / 1000))} TeV`;
  if (gev >= 1) return `${formatNumber(gev, digits(gev))} GeV`;
  if (gev >= 1e-3) return `${formatNumber(gev * 1e3, digits(gev * 1e3))} MeV`;
  if (gev >= 1e-6) return `${formatNumber(gev * 1e6, digits(gev * 1e6))} keV`;
  if (gev >= 1e-9) return `${formatNumber(gev * 1e9, digits(gev * 1e9))} eV`;
  return `${formatSci(gev * 1e9, 1)} eV`;
}
