// The land of all tsunami scenes: a sandy beach with palms, a road, and a small town behind it. An example, not a real place.
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS } from './shared';

/** Length of the land in px, from the shoreline inland. */
export const LAND = 78;

/** Ground height in px at distance d from the shoreline: beach, a low bank, then the almost flat town. */
const PROFILE: [number, number][] = [[0, 0], [24, 4], [30, 7], [LAND, 8]];

function ground(d: number): number {
  for (let i = 1; i < PROFILE.length; i += 1) {
    const [[a, ya], [b, yb]] = [PROFILE[i - 1], PROFILE[i]];
    if (d <= b) return ya + ((yb - ya) * (d - a)) / (b - a);
  }
  return PROFILE[PROFILE.length - 1][1];
}

/** Where water with a level surface at `level` px ends. */
function reach(level: number): number {
  let d = 0;
  while (d < LAND && ground(d) < level) d += 0.5;
  return Math.min(d, LAND);
}

const WALLS = ['#e2e8f0', '#fcd34d', '#93c5fd', '#fca5a5', '#cbd5e1', '#a7f3d0'];
/** Distance inland and height of each row of buildings, px. */
const ROWS = [
  { d: 46, heights: [9, 13, 8, 11] },
  { d: 58, heights: [17, 11, 21, 14] },
  { d: 70, heights: [24, 30, 18, 26] },
];

export interface CoastOptions {
  /** x of the shoreline, px. */
  x: number;
  /** Half width along the coast, px. */
  half: number;
  /** Lower edge of the ground in front, px. */
  floor: number;
  /** Water level at the shoreline, px; the land below it is drawn under water. */
  flood?: number;
  /** Added to the painting order: negative lets a high wave in front of the beach cover it. */
  order?: number;
}

export function drawCoast(view: View3d, { x, half, floor, flood = 0, order = 0 }: CoastOptions): void {
  const P = (d: number, y: number, z: number): Vec3 => [x + d, y, z];
  const strip = (a: number, b: number, color: string, bias: number, lift = 0) =>
    view.face([P(a, ground(a) + lift, -half), P(b, ground(b) + lift, -half), P(b, ground(b) + lift, half), P(a, ground(a) + lift, half)], color, { bias: order + bias });
  strip(0, 24, '#e3c98f', 42);
  strip(24, 30, '#8a9a4a', 42);
  strip(30, LAND, COLORS.land, 42);
  strip(33, 39, '#475569', 43, 0.2);
  view.line([P(36, ground(36) + 0.4, -half), P(36, ground(36) + 0.4, half)], '#fde68a', 0.8, { dash: '4 4', bias: order + 44 });
  view.face([...PROFILE.map(([d, y]) => P(d, y, half)), P(LAND, floor, half), P(0, floor, half)], COLORS.bed, { bias: order + 45 });

  const wet = flood > 0.3 ? reach(flood) : 0;
  if (wet > 0) view.face([P(-1, flood, -half), P(wet, flood, -half), P(wet, flood, half), P(-1, flood, half)], '#7dd3fc', { bias: order + 55, opacity: 0.85 });

  // palms on the beach
  const spacing = Math.max(1, Math.round(half / 14));
  for (let i = -spacing; i <= spacing; i += 1) {
    const [d, z] = [i % 2 ? 21 : 26, (i / (spacing + 0.4)) * half];
    const top = P(d - 2, ground(d) + 11, z);
    view.line([P(d, ground(d), z), P(d - 0.4, ground(d) + 6, z), top], '#92602f', 1.6, { bias: order + 70 });
    for (const [dx, dy, dz] of [[-6, -2, 0], [6, -2, 0], [-3, 1.5, 4], [3, 1.5, -4], [0, -1, 6], [0, -1, -6]]) {
      view.line([top, [top[0] + dx * 0.6, top[1] + dy * 0.3 + 1.6, top[2] + dz * 0.6], [top[0] + dx, top[1] + dy, top[2] + dz]], '#22c55e', 1.5, { bias: order + 71 });
    }
  }

  // town
  const columns = Math.max(3, Math.round(half / 11));
  ROWS.forEach((row, r) => {
    for (let c = 0; c < columns; c += 1) {
      const z = ((c + 0.5) / columns - 0.5) * 2 * (half - 2);
      const height = row.heights[(c + r) % row.heights.length];
      const base = ground(row.d);
      const size = Math.min(9, (1.4 * half) / columns);
      view.box(P(row.d, base + height / 2, z), [8, height, size], WALLS[(c * 2 + r) % WALLS.length], { bias: order + 70 });
      // window rows on the side facing the reader
      for (let y = 4; y < height - 1.5; y += 4) {
        view.line([P(row.d - 2.6, base + y, z + size / 2 + 0.1), P(row.d + 2.6, base + y, z + size / 2 + 0.1)], '#1e3a5f', 1.2, { dash: '1.4 1', bias: order + 76 });
      }
    }
  });

  // water in front of what stands in it
  if (wet > 0) {
    const under = PROFILE.filter(([d]) => d < wet).map(([d, y]) => P(d, y, half));
    view.face([...under, P(wet, Math.min(flood, ground(wet)), half), P(wet, flood, half), P(0, flood, half)], COLORS.surface, { bias: order + 140, opacity: 0.6 });
  }
}
