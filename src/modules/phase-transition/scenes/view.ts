// Shared picture of the Ising scenes: a tilted board whose "up" cells are raised, drawn as a few large paths so that even a
// 64 by 64 lattice costs only a handful of SVG elements per frame.
import { formatNumber } from '../../../core/format';
import type { createKit } from '../../../core/scene-kit';
import { svgEl } from '../../../core/svg';
import { project, shade, type Camera, type Vec3 } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { up: '#fb923c', down: '#1d4ed8', biggest: '#fde047', wall: '#facc15', exact: '#4ade80', mean: '#c084fc', now: '#ffffff', good: '#4ade80', warn: '#fb923c', slab: '#334155' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
export const BOARD = 172;
const LIFT = 7;

/** Number with a real minus sign. */
export const signed = (value: number, digits = 2): string => formatNumber(value, digits).replace('-', '−');

export interface BoardLook {
  /** Marks the borders between unlike neighbours. */
  walls?: boolean;
  /** Cells painted yellow, for the largest cluster. */
  marked?: (i: number) => boolean;
}

/** Draws the n by n board: base plate, side walls, then the raised tops (all at one height, so they never hide each other). */
export function drawBoard(kit: ReturnType<typeof createKit>, camera: Camera, spins: Int8Array, n: number, look: BoardLook = {}): void {
  const cell = BOARD / n;
  const at = (col: number, row: number, y: number): string => {
    const p = project(camera, [col * cell - BOARD / 2, y, row * cell - BOARD / 2] as Vec3);
    return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  };
  const patch = (a: string, b: string, c: string, d: string) => `M${a}L${b}L${c}L${d}Z`;
  const add = (d: string, fill: string) => {
    if (d) kit.layer.append(svgEl('path', { d, fill, stroke: fill, 'stroke-width': 0.6 }));
  };
  const side = camera.yaw >= 0 ? 0 : n; // column edge of the visible left or right side
  add(patch(at(0, n, -6), at(n, n, -6), at(n, n, 0), at(0, n, 0)), shade(COLORS.down, 0.6));
  add(patch(at(side, 0, -6), at(side, n, -6), at(side, n, 0), at(side, 0, 0)), shade(COLORS.down, 0.45));
  add(patch(at(0, 0, 0), at(n, 0, 0), at(n, n, 0), at(0, n, 0)), COLORS.down);

  const kind = (row: number, col: number) => (spins[row * n + col] > 0 ? 1 : 0) + (look.marked?.(row * n + col) ? 2 : 0);
  const paths = ['', '', '', '']; // down, up, down marked, up marked
  let [inner, edge] = ['', ''];
  for (let row = 0; row < n; row += 1) {
    let from = 0;
    for (let col = 1; col <= n; col += 1) {
      if (col < n && kind(row, col) === kind(row, from)) continue;
      const k = kind(row, from);
      const y = k % 2 === 1 ? LIFT : 0;
      if (k > 0) paths[k] += patch(at(from, row, y), at(col, row, y), at(col, row + 1, y), at(from, row + 1, y));
      from = col;
    }
  }
  const up = (row: number, col: number) => row >= 0 && row < n && col >= 0 && col < n && spins[row * n + col] > 0;
  const beside = camera.yaw >= 0 ? -1 : 1;
  for (let row = 0; row < n; row += 1) {
    for (let col = 0; col < n; col += 1) {
      if (!up(row, col)) continue;
      if (!up(row + 1, col)) {
        const wall = patch(at(col, row + 1, 0), at(col + 1, row + 1, 0), at(col + 1, row + 1, LIFT), at(col, row + 1, LIFT));
        if (row + 1 < n) inner += wall;
        else edge += wall;
      }
      if (!up(row, col + beside)) {
        const x = beside < 0 ? col : col + 1;
        const wall = patch(at(x, row, 0), at(x, row + 1, 0), at(x, row + 1, LIFT), at(x, row, LIFT));
        if (col + beside >= 0 && col + beside < n) inner += wall;
        else edge += wall;
      }
    }
  }
  add(paths[2], shade(COLORS.biggest, 0.88));
  add(edge, shade(COLORS.up, 0.55));
  add(inner, look.walls ? COLORS.wall : shade(COLORS.up, 0.55));
  add(paths[1], COLORS.up);
  add(paths[3], COLORS.biggest);
  if (!look.walls) return;
  // the borders on the far sides are hidden behind the raised cells, so every border also gets a line on top
  let lines = '';
  for (let row = 0; row < n; row += 1) {
    for (let col = 0; col < n; col += 1) {
      const u = up(row, col);
      if (col + 1 < n && u !== up(row, col + 1)) lines += `M${at(col + 1, row, LIFT)}L${at(col + 1, row + 1, LIFT)}`;
      if (row + 1 < n && u !== up(row + 1, col)) lines += `M${at(col, row + 1, LIFT)}L${at(col + 1, row + 1, LIFT)}`;
    }
  }
  if (lines) kit.path(lines, COLORS.wall, n > 40 ? 0.8 : 1.3);
}

/** Polyline through the points for kit.path. */
export const curve = (points: [number, number][]): string => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;
