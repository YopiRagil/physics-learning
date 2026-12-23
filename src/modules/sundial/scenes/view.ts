// Shared colours and helpers for these scenes. World axes: x east, y up, z south, so the first view looks north.
import type { SunVector } from '../../../core/physics/sundial';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { sun: '#facc15', shadow: '#0b1220', ground: '#9a8f6a', stick: '#fb923c', dial: '#cbd5e1', line: '#38bdf8', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

export const toWorld = (sun: SunVector, radius: number): Vec3 => [sun.east * radius, sun.up * radius, -sun.north * radius];

/** 13.5 -> "13.30" */
export function clockText(hours: number): string {
  const minutes = Math.round(hours * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}.${String(minutes % 60).padStart(2, '0')}`;
}

/** Round ground with the four directions. */
export function ground(view: View3d, radius: number): void {
  view.face(Array.from({ length: 48 }, (_, i): Vec3 => [radius * Math.cos((i * Math.PI) / 24), 0, radius * Math.sin((i * Math.PI) / 24)]), COLORS.ground, { bias: -300, stroke: '#57534e' });
  for (const [name, x, z] of [['U', 0, -1], ['S', 0, 1], ['T', 1, 0], ['B', -1, 0]] as const) view.label([x * radius * 1.1, 0, z * radius * 1.1], 'k-muted', name, { dy: 4 });
}
