// Shared colours and helpers for these scenes.
import type { createKit } from '../../../core/scene-kit';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { electron: '#60a5fa', light: '#fde047', copper: '#d97706', iron: '#64748b', plate: '#475569', metal: '#94a3b8', second: '#4ade80', good: '#4ade80', warn: '#fb923c', gold: '#eab308', blur: '#f87171' };

/** Repeatable number 0..1 for an index. */
export const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

const LEVELS = 20;

/** Square grey picture of n x n cells; cells for which `shown` is false stay dark blue. */
export function photo(kit: ReturnType<typeof createKit>, box: { x: number; y: number; size: number }, values: number[], n: number, shown: (i: number) => boolean): void {
  const cell = box.size / n;
  const paths = Array.from({ length: LEVELS + 1 }, () => '');
  values.forEach((value, i) => {
    if (!shown(i)) return;
    const level = Math.round(Math.min(1, Math.max(0, value)) * LEVELS);
    paths[level] += `M${(box.x + (i % n) * cell).toFixed(1)} ${(box.y + Math.floor(i / n) * cell).toFixed(1)}h${(cell + 0.3).toFixed(1)}v${(cell + 0.3).toFixed(1)}h-${(cell + 0.3).toFixed(1)}z`;
  });
  kit.rect(box.x - 2, box.y - 2, box.size + 4, box.size + 4, '#0b1a33', '#64748b');
  paths.forEach((d, level) => {
    if (!d) return;
    const grey = Math.round(18 + (level / LEVELS) * 232);
    kit.path(d, 'none', 0, `rgb(${grey},${grey},${grey})`);
  });
}
