// Shared colours and helpers for these scenes. The slice lies in the horizontal x-z plane: y of the physics file is z here.
import type { createKit } from '../../../core/scene-kit';
import type { Vec3, View3d } from '../../../core/view3d';

export { stage } from '../../../core/stage3d';

export const COLORS = { beam: '#fde047', source: '#d97706', detector: '#60a5fa', plate: '#334155', solid: '#94a3b8', accent: '#c084fc', good: '#4ade80', warn: '#fb923c' };

const LEVELS = 24;

/** Grey picture of `columns` cells per row, 0 is dark and 1 is bright. */
export function photo(kit: ReturnType<typeof createKit>, box: { x: number; y: number; width: number; height: number }, values: readonly number[], columns: number): void {
  const w = box.width / columns;
  const h = box.height / (values.length / columns);
  const paths = Array.from({ length: LEVELS + 1 }, () => '');
  values.forEach((value, i) => {
    const level = Math.round(Math.min(1, Math.max(0, value)) * LEVELS);
    if (level === 0) return;
    paths[level] += `M${(box.x + (i % columns) * w).toFixed(1)} ${(box.y + Math.floor(i / columns) * h).toFixed(1)}h${(w + 0.2).toFixed(1)}v${(h + 0.2).toFixed(1)}h-${(w + 0.2).toFixed(1)}z`;
  });
  kit.rect(box.x - 2, box.y - 2, box.width + 4, box.height + 4, '#111318', '#64748b');
  paths.forEach((d, level) => {
    if (!d) return;
    const grey = Math.round(18 + (level / LEVELS) * 232);
    kit.path(d, 'none', 0, `rgb(${grey},${grey},${grey})`);
  });
}

/** Point in the slice plane from the distance along the beam and the distance across it. */
export const place = (angle: number, along: number, across: number, up: number): Vec3 => [
  along * Math.cos(angle) - across * Math.sin(angle),
  up,
  along * Math.sin(angle) + across * Math.cos(angle),
];

/** Upright panel across the beam; `shades` gives one colour per strip. */
export function panel(view: View3d, angle: number, along: number, half: number, low: number, high: number, shades: string[], bias = 0, opacity = 1): void {
  const strip = (2 * half) / shades.length;
  shades.forEach((color, i) => {
    const [a, b] = [-half + i * strip, -half + (i + 1) * strip];
    view.face([place(angle, along, a, low), place(angle, along, b, low), place(angle, along, b, high), place(angle, along, a, high)], color, { bias, opacity });
  });
}
