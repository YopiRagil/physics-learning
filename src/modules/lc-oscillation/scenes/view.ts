// Shared colours, number formats and solid parts (plate capacitor, coil, resistor) for the LC scenes.
import { formatNumber } from '../../../core/format';
import type { createKit } from '../../../core/scene-kit';
import type { Box } from '../../../core/stage3d';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { electric: '#fbbf24', magnetic: '#38bdf8', heat: '#f87171', plus: '#ef4444', minus: '#60a5fa', plate: '#94a3b8', copper: '#d97706', wire: '#cbd5e1', good: '#4ade80', warn: '#fb923c', wood: '#a16207', third: '#c084fc' };
export const GRAPH: Box = { x: 276, y: 66, width: 108, height: 130 };

const PREFIX: [number, string][] = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ']];
/** Three significant digits. */
export const sig = (x: number): string => (x === 0 ? '0' : formatNumber(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-9))).replace('-', '−'));
/** Number split into value and unit with a prefix, so that a small value never reads as zero. `scale` is the largest value it can have. */
export function si(x: number, unit: string, scale = 1): { value: string; unit: string } {
  if (Math.abs(x) < 1e-9 * scale) return { value: '0', unit };
  const [factor, prefix] = PREFIX.find(([f]) => Math.abs(x) >= f * 0.9995) ?? PREFIX[PREFIX.length - 1];
  if (Math.abs(x) < 1e-6) return { value: '< 1', unit: `µ${unit}` };
  return { value: sig(x / factor), unit: prefix + unit };
}
export const show = (x: number, unit: string, scale = 1): string => {
  const q = si(x, unit, scale);
  return `${q.value} ${q.unit}`;
};
/** Share as a whole percentage that never rounds something to nothing. */
export const percent = (part: number): string => (part > 1e-9 && part < 0.005 ? '<1%' : part < 1 - 1e-9 && part > 0.995 ? '>99%' : `${formatNumber(100 * part, 0)}%`);

export const mix = (from: string, to: string, part: number): string => {
  const [a, b] = [from, to].map((hex) => Number.parseInt(hex.slice(1), 16));
  const at = (shift: number) => Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * Math.min(1, Math.max(0, part)));
  return `#${[16, 8, 0].map((shift) => at(shift).toString(16).padStart(2, '0')).join('')}`;
};

/** Vertical coil of `loops` turns, drawn from its top end down. A current that enters at the top turns so that the field inside
 *  points down (right-hand rule). Returns nothing; the wire ends are at the front. */
export function coil(view: View3d, [x, top, z]: Vec3, height: number, radius: number, loops: number, color: string): void {
  const steps = loops * 16;
  // axis down: going down while turning from +x to -z is right-handed about -y
  const at = (k: number): Vec3 => {
    const angle = (2 * Math.PI * loops * k) / steps + Math.PI / 2;
    return [x + radius * Math.cos(angle), top - (height * k) / steps, z + radius * Math.sin(angle)];
  };
  const middle = view.at([x, top - height / 2, z]).depth;
  for (let k = 0; k < steps; k += 4) {
    const strand = [0, 1, 2, 3, 4].map((j) => at(k + j));
    const centre = strand[2];
    const near = view.at(centre).depth - view.at([x, centre[1], z]).depth;
    const own = strand.reduce((sum, p) => sum + view.at(p).depth, 0) / strand.length;
    view.line(strand, near > 0 ? color : shade(color, 0.5), 2.6, { bias: middle - own + (near > 0 ? 8 : -8) });
  }
}

/** Two horizontal plates with `charge` (-1..1) on the upper one, and the field between them. */
export function plates(view: View3d, [x, y, z]: Vec3, charge: number, gap = 26): void {
  const half = gap / 2;
  view.box([x, y + half, z], [46, 3, 34], COLORS.plate, { bias: 4 });
  view.box([x, y - half, z], [46, 3, 34], COLORS.plate, { bias: -14 });
  const count = Math.round(8 * Math.abs(charge));
  const color = (up: boolean) => (up === charge > 0 ? COLORS.plus : COLORS.minus);
  for (let k = 0; k < count; k += 1) {
    const dx = -17 + 11.3 * (k % 4);
    const dz = k < 4 ? 11 : -9;
    view.ball([x + dx, y + half + 4, z + dz], 3, color(true), { bias: 40 });
    view.ball([x + dx, y - half + 4, z + dz], 3, color(false), { bias: 20 });
  }
  const length = 17 * Math.abs(charge);
  if (length > 2.5) for (const dx of [-14, 0, 14]) view.arrow([x + dx, y + (Math.sign(charge) * length) / 2, z + 18], [x + dx, y - (Math.sign(charge) * length) / 2, z + 18], COLORS.electric, 2.6, { bias: 60 });
}

/** Field of the coil: a core arrow and two return loops, `strength` -1..1, positive points down inside. */
export function field(view: View3d, [x, y, z]: Vec3, strength: number, reach: number): void {
  const size = Math.abs(strength);
  if (size < 0.04) return;
  const s = Math.sign(strength);
  const length = 8 + 2 * reach * size;
  for (const side of [-1, 1]) {
    const path = Array.from({ length: 17 }, (_, k): Vec3 => {
      const a = (2 * Math.PI * k) / 16;
      return [x + side * (14 - 14 * Math.cos(a)), y + reach * 1.25 * Math.sin(a), z];
    });
    view.line(path, COLORS.magnetic, 1.3, { opacity: Number((0.15 + 0.75 * size).toFixed(2)), bias: -20 });
  }
  view.arrow([x, y + (s * length) / 2, z], [x, y - (s * length) / 2, z], COLORS.magnetic, 5, { bias: 3 });
}

/** Resistor lying along x with coloured rings. */
export function resistor(view: View3d, [x, y, z]: Vec3, length: number, color: string): void {
  view.box([x, y, z], [length, 11, 11], color, { bias: 12 });
  [-0.25, 0, 0.25].forEach((part, k) => view.box([x + part * length, y, z], [2.5, 11.8, 11.8], ['#7c2d12', '#1e293b', '#ca8a04'][k], { bias: 14 }));
}

/** Points on a wire that have moved `shift` along it: they show the way of the current. */
export function flow(view: View3d, path: Vec3[], shift: number, spacing = 17, hide?: [number, number]): void {
  view.line(path, COLORS.wire, 2, { bias: -2 });
  const lengths = path.slice(1).map((p, k) => Math.hypot(p[0] - path[k][0], p[1] - path[k][1], p[2] - path[k][2]));
  const total = lengths.reduce((sum, l) => sum + l, 0);
  for (let s = ((shift % spacing) + spacing) % spacing; s < total; s += spacing) {
    if (hide && s > hide[0] && s < hide[1]) continue;
    let rest = s;
    let k = 0;
    while (k < lengths.length - 1 && rest > lengths[k]) rest -= lengths[k++];
    const u = rest / lengths[k];
    const [a, b] = [path[k], path[k + 1]];
    view.ball([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], 2.6, '#fde047', { bias: 30 });
  }
}

/** Axes for a quantity that swings to both signs: zero in the middle. */
export function swingAxes(kit: ReturnType<typeof createKit>, box: Box, xMax: number, yMax: number, xName: string, yName: string) {
  const X = (value: number) => box.x + (value / xMax) * box.width;
  const Y = (value: number) => box.y + (box.height / 2) * (1 - value / yMax);
  kit.path(`M ${box.x} ${box.y} V ${box.y + box.height} M ${box.x} ${Y(0)} H ${box.x + box.width}`, 'var(--c-stage-muted)', 1);
  kit.text(box.x - 20, box.y - 12, yName, 'k-muted');
  for (const value of [yMax, 0, -yMax]) kit.text(box.x - 5, Y(value) + 3.5, formatNumber(value, 0), 'k-muted', 'end');
  for (const part of [0.5, 1]) kit.text(X(xMax * part), box.y + box.height + 14, formatNumber(xMax * part, 1), 'k-muted', 'middle');
  kit.text(box.x + box.width / 2, box.y + box.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
}

export const trace = (points: [number, number][]): string => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;
