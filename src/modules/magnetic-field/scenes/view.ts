// Shared drawing helpers for the magnetic-field scenes (SVG, viewBox 0 0 400 300): number formatting with SI prefixes or
// three significant digits, text with a halo, arrows, and the symbols for a current out of (dot) or into (cross) the page.
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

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
.mf-wire { fill: none; stroke: #cbd5e1; stroke-width: 4; stroke-linecap: round; }
.mf-edge { fill: none; stroke: ${COLORS.current}; stroke-width: 3; stroke-linecap: round; }
.mf-fieldline { fill: none; stroke: ${COLORS.field}; stroke-width: 1.2; }
.mf-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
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

/** A filled arrow from (x0, y0) to the tip (x1, y1); nothing is drawn for a zero-length arrow. */
export function addArrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 4): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

/** A small open chevron pointing along (dx, dy) at (x, y), used on field lines. */
export function addChevron(layer: SVGElement, x: number, y: number, dx: number, dy: number, color: string, size = 5, opacity = 1): void {
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const bx = x - ux * size;
  const by = y - uy * size;
  const d = `M${(bx - uy * size).toFixed(1)} ${(by + ux * size).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}L${(bx + uy * size).toFixed(1)} ${(by - ux * size).toFixed(1)}`;
  layer.append(svgEl('path', { d, fill: 'none', stroke: color, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity }));
}

/** A conductor seen end-on: a circle with a dot (current out of the page) or a cross (current into the page). */
export function addConductor(layer: SVGElement, x: number, y: number, r: number, out: boolean): void {
  layer.append(svgEl('circle', { cx: x, cy: y, r, fill: '#1e293b', stroke: COLORS.current, 'stroke-width': 2 }));
  if (out) {
    layer.append(svgEl('circle', { cx: x, cy: y, r: Math.max(1.6, r * 0.28), fill: COLORS.current }));
  } else {
    const s = r * 0.55;
    layer.append(svgEl('path', { d: `M${x - s} ${y - s}L${x + s} ${y + s}M${x - s} ${y + s}L${x + s} ${y - s}`, stroke: COLORS.current, 'stroke-width': 2, 'stroke-linecap': 'round' }));
  }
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
