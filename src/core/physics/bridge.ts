// Bridges: forces in the members of a Warren truss, the main cable of a suspension bridge, and a deck pushed by vortices in the
// wind. SI units. See docs/specs/2026-12-23-bridge-design.md for the sources.
export const GRAVITY = 9.81;
export const PANELS = 6;
export const PANEL = 5; // m, length of one panel

export interface Member {
  from: number;
  to: number;
}
/** Joints 0..PANELS lie on the road, the others on the top chord; positions in m for a truss of this height. */
export const joint = (index: number, height: number): [number, number] => (index <= PANELS ? [index * PANEL, 0] : [(index - PANELS - 0.5) * PANEL, height]);
export const MEMBERS: Member[] = [
  ...Array.from({ length: PANELS }, (_, i) => ({ from: i, to: i + 1 })),
  ...Array.from({ length: PANELS - 1 }, (_, i) => ({ from: PANELS + 1 + i, to: PANELS + 2 + i })),
  ...Array.from({ length: PANELS }, (_, i) => [{ from: i, to: PANELS + 1 + i }, { from: PANELS + 1 + i, to: i + 1 }]).flat(),
];

/** Solves a square set of linear equations with several right-hand sides (Gauss with row exchange). */
function solve(matrix: number[][], sides: number[][]): number[][] {
  const n = matrix.length;
  const rows = matrix.map((row, i) => [...row, ...sides[i]]);
  for (let c = 0; c < n; c += 1) {
    let best = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(rows[r][c]) > Math.abs(rows[best][c])) best = r;
    [rows[c], rows[best]] = [rows[best], rows[c]];
    for (let r = 0; r < n; r += 1) {
      if (r === c) continue;
      const f = rows[r][c] / rows[c][c];
      if (f !== 0) for (let k = c; k < rows[r].length; k += 1) rows[r][k] -= f * rows[c][k];
    }
  }
  return rows.map((row, i) => row.slice(n).map((value) => value / row[i]));
}

/** Member forces (pull positive) for a load of 1 at each road joint; also the two supports. unit[member][joint]. */
export function trussResponse(height: number): number[][] {
  const joints = 2 * PANELS + 1;
  const size = 2 * joints; // members + 3 support forces
  const matrix = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  MEMBERS.forEach(({ from, to }, m) => {
    const [a, b] = [joint(from, height), joint(to, height)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    matrix[2 * from][m] += ux;
    matrix[2 * from + 1][m] += uy;
    matrix[2 * to][m] -= ux;
    matrix[2 * to + 1][m] -= uy;
  });
  matrix[0][size - 3] = 1; // left support, sideways
  matrix[1][size - 2] = 1; // left support, up
  matrix[2 * PANELS + 1][size - 1] = 1; // right support, up
  const sides = Array.from({ length: size }, (_, row) => Array.from({ length: PANELS + 1 }, (_unused, load) => (row === 2 * load + 1 ? 1 : 0)));
  return solve(matrix, sides);
}
/** Share of a load at x (m) carried by each road joint. */
export function shares(x: number): number[] {
  const out = new Array<number>(PANELS + 1).fill(0);
  const s = Math.min(PANELS, Math.max(0, x / PANEL));
  const i = Math.min(PANELS - 1, Math.floor(s));
  out[i] = 1 - (s - i);
  out[i + 1] = s - i;
  return out;
}

/** Main cable that carries an even load per metre: pull at the lowest point, at the towers, and length of the cable. */
export function cable(span: number, sag: number, load: number) {
  const level = (load * span ** 2) / (8 * sag);
  const steepness = (4 * sag) / span; // slope at the tower
  const root = Math.hypot(1, steepness);
  return { level, tower: level * root, angle: Math.atan(steepness), length: (span / 2) * (root + Math.asinh(steepness) / steepness) };
}
export const STEEL_STRESS = 600e6; // Pa, example working stress of cable wire

export const STROUHAL = 0.11; // bluff bridge girder, example
const AIR = 1.225;
const LIFT = 0.2; // share of the wind pressure that swings up and down, example
export const DECK_MASS = 4250; // kg per metre, example
/** How often vortices leave a deck of this depth, Hz. */
export const shedding = (wind: number, depth: number) => (STROUHAL * wind) / depth;
export const lockWind = (own: number, depth: number) => (own * depth) / STROUHAL;
/** Largest vertical swing (m) of a deck with its own frequency (Hz) and damping ratio. */
export function swing(wind: number, depth: number, own: number, damping: number): number {
  const push = 0.5 * AIR * wind ** 2 * depth * LIFT;
  const r = shedding(wind, depth) / own;
  return push / (DECK_MASS * (2 * Math.PI * own) ** 2) / Math.hypot(1 - r * r, 2 * damping * r);
}
