// Solid parts of a petrol engine for the four-stroke scenes: a cut-away cylinder with piston, connecting rod, crank, valves and
// spark. `angle` is the crank angle over one cycle, 0..4π; 0 is the highest piston position.
import { BEHIND, arc } from '../../../core/picture3d';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export const STROKES = ['Isap', 'Kompresi', 'Usaha', 'Buang'];
export const strokeOf = (angle: number): number => Math.floor((angle % (4 * Math.PI)) / Math.PI);

const METAL = '#94a3b8';

/** Height of the piston pin above the crank axis for a crank of radius `crank` and a connecting rod of length `rod`. */
export const pistonHeight = (angle: number, crank: number, rod: number): number =>
  crank * Math.cos(angle) + Math.sqrt(rod ** 2 - (crank * Math.sin(angle)) ** 2);

/** Upright cylinder with few facets, for pictures with many of them; the near half of the wall and the top are drawn. */
export function drum(view: View3d, [x, y, z]: Vec3, radius: number, height: number, color: string, { bias = 0, opacity = 1, facets = 8 } = {}): void {
  const middle = view.at([0, 0, 0]);
  const rim = (angle: number, level: number): Vec3 => [x + radius * Math.cos(angle), y + level, z + radius * Math.sin(angle)];
  const parts = facets * 2;
  for (let i = 0; i < parts; i += 1) {
    const [a0, a1] = [(2 * Math.PI * i) / parts, (2 * Math.PI * (i + 1)) / parts];
    const outward = view.at([Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)]);
    if (outward.depth <= middle.depth) continue;
    view.face([rim(a0, 0), rim(a1, 0), rim(a1, height), rim(a0, height)], shade(color, 0.85 - 0.25 * (outward.x - middle.x)), { bias, opacity });
  }
  view.face(Array.from({ length: parts }, (_, i) => rim((2 * Math.PI * i) / parts, height)), shade(color, 1.15), { bias: bias + radius, opacity });
}

/** Straight square bar between two points that do not lie along x. */
export function bar(view: View3d, from: Vec3, to: Vec3, thickness: number, color: string, bias = 0): void {
  const [dy, dz] = [to[1] - from[1], to[2] - from[2]];
  const [dx, half] = [to[0] - from[0], thickness / 2];
  const length = Math.hypot(dx, dy, dz) || 1;
  // two directions across the bar: one in the plane of z and the bar, one at right angles to both
  const across: Vec3 = Math.abs(dx) > Math.abs(dz) ? [dy / length, -dx / length, 0] : [1, 0, 0];
  const other: Vec3 = Math.abs(dx) > Math.abs(dz) ? [0, 0, 1] : [0, dz / length, -dy / length];
  const corner = (end: Vec3, a: number, b: number): Vec3 => [0, 1, 2].map((k) => end[k] + half * (a * across[k] + b * other[k])) as unknown as Vec3;
  const middle = view.at([0, 0, 0]).depth;
  const sides: [Vec3, [number, number], [number, number], number][] = [
    [across, [1, -1], [1, 1], 0.7],
    [across.map((v) => -v) as unknown as Vec3, [-1, -1], [-1, 1], 0.7],
    [other, [-1, 1], [1, 1], 0.95],
    [other.map((v) => -v) as unknown as Vec3, [-1, -1], [1, -1], 0.95],
  ];
  for (const [normal, a, b, light] of sides) {
    if (view.at(normal).depth <= middle) continue;
    view.face([corner(from, ...a), corner(to, ...a), corner(to, ...b), corner(from, ...b)], shade(color, light), { bias, stroke: shade(color, light * 0.7) });
  }
}

/** Far half of an upright cylinder wall and the outline of its near half: the cylinder is cut open toward the viewer. */
export function openWall(view: View3d, base: Vec3, radius: number, height: number, bias = 0): void {
  const facets = 9;
  const middle = view.at([0, 0, 0]);
  const point = (angle: number, level: number): Vec3 => [base[0] + radius * Math.cos(angle), base[1] + level, base[2] + radius * Math.sin(angle)];
  const parts = facets * 2;
  for (let i = 0; i < parts; i += 1) {
    const [a0, a1] = [(2 * Math.PI * i) / parts, (2 * Math.PI * (i + 1)) / parts];
    const outward = view.at([Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)]);
    if (outward.depth > middle.depth) continue;
    view.face([point(a0, 0), point(a1, 0), point(a1, height), point(a0, height)], shade('#64748b', 0.6 - 0.25 * (outward.x - middle.x)), { bias: BEHIND / 2 + bias });
  }
  view.line(arc(base, radius, 0, 2 * Math.PI, 'level'), '#cbd5e1', 1.6, { bias: 200 + bias });
}

const CRANK = 28;
const ROD = 76;
const RADIUS = 34;
const HEAD = CRANK + ROD + 21; // height of the inside of the cylinder head
const GAS = ['#38bdf8', '#a78bfa', '#fb923c', '#94a3b8'];

/** One complete cylinder; the crank axis goes through the origin along z. */
export function drawCylinder(view: View3d, angle: number): void {
  const stroke = strokeOf(angle);
  const pin: Vec3 = [CRANK * Math.sin(angle), CRANK * Math.cos(angle), 0];
  const wrist = pistonHeight(angle, CRANK, ROD);
  const top = wrist + 12;

  openWall(view, [0, 38, 0], RADIUS + 2, HEAD - 38);
  view.cylinder([0, wrist - 12, 0], RADIUS, 24, METAL, { bias: 0 });
  view.cylinder([0, top, 0], RADIUS, HEAD - top, GAS[stroke], { bias: 40, opacity: stroke === 2 ? 0.6 : 0.4 });

  // crank: shaft, two webs and the connecting rod between them
  view.wheel([0, 0, -20], 8, 14, '#64748b', { turn: -angle, bias: -200 });
  for (const z of [-9, 9]) view.box([pin[0] / 2, pin[1] / 2, z], [14, CRANK + 16, 7], '#64748b', { turn: -angle, bias: z * 12 });
  bar(view, [0, wrist, 0], pin, 9, '#e2e8f0', -20);
  view.wheel([0, 0, 20], 8, 14, '#64748b', { turn: -angle, bias: 200 });

  // head with valves that open downward, and the spark
  view.cylinder([0, HEAD, 0], RADIUS + 5, 11, '#64748b', { bias: 260 });
  const lift = 9 * Math.sin(angle % Math.PI);
  for (const [x, open, color, name, anchor] of [[-15, stroke === 0, '#38bdf8', 'katup isap', 'end'], [15, stroke === 3, '#f87171', 'katup buang', 'start']] as const) {
    const down = open ? lift : 0;
    view.cylinder([x, HEAD - 5 - down, 0], 11, 4, color, { bias: 240 });
    view.cylinder([x, HEAD + 11, 0], 2.5, 20 - down, color, { bias: 280 });
    view.label([x, HEAD + 31, 0], 'k-muted', name, { dx: anchor === 'end' ? -4 : 4, dy: -2, anchor });
  }
  view.cylinder([0, HEAD + 11, 0], 3.5, 10, '#f8fafc', { bias: 270 });
  const phase = angle % (4 * Math.PI);
  if (phase > 1.9 * Math.PI && phase < 2.25 * Math.PI) view.line([[0, HEAD, 0], [-5, HEAD - 5, 0], [4, HEAD - 7, 0], [-1, HEAD - 13, 0]], '#fde047', 3, { bias: 400 });
}
