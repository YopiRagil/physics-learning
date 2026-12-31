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

/** Metres of land shown in LAND px. */
export const LAND_METERS = 900;

/** Water on land along one line across the coast: z in px, front in m from the shoreline, depth at the shoreline in px. */
export interface Flow {
  z: number;
  front: number;
  depth: number;
}

/** Depth in px at distance d (px): full at the shoreline, a blunt edge at the front. */
function depthAt(flow: Flow, d: number): number {
  const end = (flow.front / LAND_METERS) * LAND;
  return d >= end ? 0 : flow.depth * Math.sqrt(1 - d / end);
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
  /** Water on the land, at least two lines from -half to half. */
  flood?: Flow[];
  /** Added to the painting order: negative lets a high wave in front of the beach cover it. */
  order?: number;
}

export function drawCoast(view: View3d, { x, half, floor, flood = [], order = 0 }: CoastOptions): void {
  const P = (d: number, y: number, z: number): Vec3 => [x + d, y, z];
  const strip = (a: number, b: number, color: string, bias: number, lift = 0) =>
    view.face([P(a, ground(a) + lift, -half), P(b, ground(b) + lift, -half), P(b, ground(b) + lift, half), P(a, ground(a) + lift, half)], color, { bias: order + bias });
  strip(0, 24, '#e3c98f', 42);
  strip(24, 30, '#8a9a4a', 42);
  strip(30, LAND, COLORS.land, 42);
  strip(33, 39, '#475569', 43, 0.2);
  view.line([P(36, ground(36) + 0.4, -half), P(36, ground(36) + 0.4, half)], '#fde68a', 0.8, { dash: '4 4', bias: order + 44 });
  view.face([...PROFILE.map(([d, y]) => P(d, y, half)), P(LAND, floor, half), P(0, floor, half)], COLORS.bed, { bias: order + 45 });

  const wet = flood.some((f) => f.front > 1 && f.depth > 0.1);
  /** Water depth in px at (d, z), mixed between the two nearest lines. */
  const waterAt = (d: number, z: number): number => {
    if (!wet) return 0;
    const at = Math.min(flood.length - 1.001, Math.max(0, ((z + half) / (2 * half)) * (flood.length - 1)));
    const k = Math.floor(at);
    return depthAt(flood[k], d) * (1 - at + k) + depthAt(flood[k + 1], d) * (at - k);
  };
  if (wet) {
    const PARTS = 14;
    const end = (f: Flow) => Math.min(LAND, (f.front / LAND_METERS) * LAND);
    const top = (f: Flow, part: number): Vec3 => {
      const d = (end(f) * part) / PARTS;
      return P(d, ground(d) + depthAt(f, d), f.z);
    };
    for (let k = 0; k < flood.length - 1; k += 1) {
      const [a, b] = [flood[k], flood[k + 1]];
      if (a.front < 1 && b.front < 1) continue;
      for (let part = 0; part < PARTS; part += 1) {
        view.face([top(a, part), top(a, part + 1), top(b, part + 1), top(b, part)], part === PARTS - 1 ? '#e0f2fe' : part % 2 ? '#38bdf8' : '#4cc4f9', { bias: order + 55, opacity: 0.9 });
      }
    }
    const near = flood[flood.length - 1];
    if (near.front >= 1) {
      const parts = Array.from({ length: PARTS + 1 }, (_, part) => part);
      const low = parts.map((part): Vec3 => P((end(near) * part) / PARTS, ground((end(near) * part) / PARTS), half));
      view.face([...parts.map((part) => top(near, part)), ...low.reverse()], COLORS.water, { bias: order + 56, opacity: 0.85 });
    }
  }

  // palms on the beach
  const spacing = Math.max(1, Math.round(half / 14));
  for (let i = -spacing; i <= spacing; i += 1) {
    const [d, z] = [i % 2 ? 21 : 26, (i / (spacing + 0.4)) * half];
    const water = waterAt(d, z);
    if (water > 11) continue;
    const top = P(d - 2, ground(d) + 11, z);
    view.line([P(d, ground(d) + water, z), P(d - 0.4, ground(d) + Math.max(6, water), z), top], '#92602f', 1.6, { bias: order + 70 });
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
      const water = waterAt(row.d - 4, z); // the part under water is hidden
      if (water >= height) continue;
      const size = Math.min(9, (1.4 * half) / columns);
      view.box(P(row.d, base + (height + water) / 2, z), [8, height - water, size], WALLS[(c * 2 + r) % WALLS.length], { bias: order + 70 });
      // window rows on the side facing the reader
      for (let y = 4; y < height - 1.5; y += 4) {
        if (y < water + 1) continue;
        view.line([P(row.d - 2.6, base + y, z + size / 2 + 0.1), P(row.d + 2.6, base + y, z + size / 2 + 0.1)], '#1e3a5f', 1.2, { dash: '1.4 1', bias: order + 76 });
      }
    }
  });
}
