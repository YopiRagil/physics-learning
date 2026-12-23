// Shared drawing helpers for the magnetic-field scenes (SVG, viewBox 0 0 400 300): number formatting with SI prefixes or
// three significant digits, text with a halo, and a round solid bar.
import { formatFixed } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import { shade, type PaintOptions, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  field: '#38bdf8',
  current: '#fbbf24',
  force: '#f472b6',
  normal: '#34d399',
  torque: '#a78bfa',
  north: '#ef4444',
  south: '#3b82f6',
};

const STYLE = `
.mf-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.mf-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.mf-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.mf-big { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
.mf-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.mf-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.mf-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Text with a halo so it stays readable over lines. */
export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start', fill?: string): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} mf-halo`, x, y, 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs, content);
  layer.append(text);
  return text;
}

const add = (p: Vec3, q: Vec3, k = 1): Vec3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];

/** Unit vector from `from` to `to` and two directions across it. */
function frame(from: Vec3, to: Vec3): [Vec3, Vec3, Vec3] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1;
  const a: Vec3 = [(to[0] - from[0]) / length, (to[1] - from[1]) / length, (to[2] - from[2]) / length];
  const flat = Math.hypot(a[0], a[2]);
  const u: Vec3 = flat < 1e-6 ? [1, 0, 0] : [-a[2] / flat, 0, a[0] / flat];
  return [a, u, [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]]];
}

/** Round solid bar between two points; only the sides facing the camera are drawn, all at the depth of its middle. */
export function drum(view: View3d, from: Vec3, to: Vec3, radius: number, color: string, { bias = 0, opacity }: PaintOptions = {}): void {
  const [axis, u, w] = frame(from, to);
  const depth = (p: Vec3) => view.at(p).depth;
  const middle = depth([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]);
  const facing = (d: Vec3) => depth(d) - depth([0, 0, 0]);
  const paint = (corners: Vec3[], light: number, extra: number) => {
    const own = corners.reduce((sum, p) => sum + depth(p), 0) / corners.length;
    view.face(corners, shade(color, light), { bias: middle - own + bias + extra, opacity });
  };
  const parts = 16;
  const out = (i: number): Vec3 => add(add([0, 0, 0], u, Math.cos((2 * Math.PI * i) / parts)), w, Math.sin((2 * Math.PI * i) / parts));
  for (let i = 0; i < parts; i += 1) {
    const normal = out(i + 0.5);
    if (facing(normal) < 0) continue;
    const [p, q] = [out(i), out(i + 1)];
    paint([add(from, p, radius), add(from, q, radius), add(to, q, radius), add(to, p, radius)], 0.55 + 0.25 * facing(normal) + 0.35 * Math.max(0, normal[1]), 0);
  }
  const near = facing(axis) > 0 ? to : from;
  paint(Array.from({ length: parts }, (_, i) => add(near, out(i), radius)), 0.75, 0.01);
}

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Scientific notation with a fixed number of mantissa decimals, e.g. 4e-4 -> "4,00 × 10⁻⁴". */
export function sciFixed(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '–';
  if (value === 0) return '0';
  const [mantissa, exponent] = value.toExponential(digits).split('e');
  const sup = String(Number(exponent)).split('').map((c) => SUPERSCRIPT[c] ?? c).join('');
  return `${formatFixed(Number(mantissa), digits)} × 10${sup}`;
}

/** Below this magnitude a computed force or torque is shown as 0 (sin 180° is not exactly zero in floating point). */
const ZERO = 1e-12;

/** Three significant digits without a prefix (e.g. "0,250", "20,0", "0,0400"); below 0.001 in scientific notation. */
export function sig3(value: number): string {
  if (!Number.isFinite(value)) return '–';
  const magnitude = Math.abs(value);
  if (magnitude < ZERO) return '0';
  if (magnitude < 0.001) return sciFixed(value, 2);
  let digits = Math.max(0, 2 - Math.floor(Math.log10(magnitude) + 1e-9));
  // 0.09996 rounds to 0.1000: keep three significant digits after rounding
  const rounded = Number(magnitude.toFixed(digits));
  digits = Math.max(0, 2 - Math.floor(Math.log10(rounded) + 1e-9));
  return formatFixed(value, digits);
}

/** True when a computed force or torque is zero within floating-point noise. */
export function isZero(value: number): boolean {
  return Math.abs(value) < ZERO;
}

const PREFIX: Record<number, string> = { [-9]: 'n', [-6]: 'μ', [-3]: 'm', 0: '' };

/** A value with an SI prefix (n, μ, m or none) and three significant digits, split for a readout item, e.g. 4e-5 T -> 40,0 μT. */
export function eng(value: number, unit: string): { value: string; unit: string } {
  if (!Number.isFinite(value)) return { value: '–', unit };
  const magnitude = Math.abs(value);
  if (magnitude < ZERO) return { value: '0', unit };
  const pick = (m: number): number => Math.min(0, Math.max(-9, Math.floor(Math.log10(m) / 3 + 1e-9) * 3));
  let exp = pick(magnitude);
  const digitsFor = (s: number): number => (s >= 100 ? 0 : s >= 10 ? 1 : 2);
  let scaled = magnitude / 10 ** exp;
  // 999.6 rounds to "1000": move to the next prefix ("1,00 m")
  if (Number(scaled.toFixed(digitsFor(scaled))) >= 1000 && exp < 0) {
    exp += 3;
    scaled = magnitude / 10 ** exp;
  }
  const digits = digitsFor(Number(scaled.toFixed(digitsFor(scaled))));
  return { value: `${value < 0 ? '−' : ''}${formatFixed(scaled, digits)}`, unit: `${PREFIX[exp]}${unit}` };
}

/** Same as eng() but as one string, e.g. "40,0 μT". */
export function engText(value: number, unit: string): string {
  const e = eng(value, unit);
  return `${e.value} ${e.unit}`;
}
