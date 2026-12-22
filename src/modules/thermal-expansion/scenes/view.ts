// Shared drawing helpers for the thermal expansion scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, and number
// formatting (Indonesian decimals, real minus sign, explicit plus sign for changes, a chosen number of significant digits).
import { formatFixed } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  before: '#94a3b8',
  hot: '#fb923c',
  cold: '#38bdf8',
  same: '#4ade80',
  curve: '#facc15',
  point: '#f472b6',
  glass: '#cbd5e1',
  container: '#4ade80',
};

const STYLE = `
.te-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.te-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.te-strong { fill: var(--c-stage-text); font: 700 11px var(--font-body); }
.te-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.te-axis { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.8; fill: none; }
.te-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.25; }
.te-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.te-curve { fill: none; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with two decimals. */
export const px = (value: number): string => value.toFixed(2);

/** Colour of the "after" state: warm when heated, cool when cooled, green when nothing changes. */
export function changeColor(deltaT: number): string {
  return deltaT > 0 ? COLORS.hot : deltaT < 0 ? COLORS.cold : COLORS.same;
}

/** Text with subscripts written as "_{...}", drawn with a halo so it stays readable over lines. */
export function rich(
  layer: SVGElement,
  cls: string,
  x: number,
  y: number,
  content: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
  fill?: string,
): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} te-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs);
  let lowered = false;
  content.split(/_\{([^}]*)\}/).forEach((part, i) => {
    if (i % 2 === 1) {
      text.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
      lowered = true;
    } else if (part) {
      // a leading space after a subscript would be collapsed by some renderers: keep it as a no-break space
      if (lowered) text.append(svgEl('tspan', { dy: -3 }, part.replace(/^ /, '\u00a0')));
      else text.append(part);
      lowered = false;
    }
  });
  layer.append(text);
  return text;
}

/** SVG path data through the points. */
export function pathOf(points: [number, number][]): string {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${px(x)} ${px(y)}`).join(' ');
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** A change with an explicit sign, e.g. "+0,480" or "−0,920"; exactly "0" when nothing changes. */
export function signed(value: number, digits: number): string {
  if (value === 0) return '0';
  return value > 0 ? `+${fixed(value, digits)}` : fixed(value, digits);
}

/** A number for use as a factor in a formula: negative values get parentheses, with the unit inside. */
export function factor(text: string, unit: string): string {
  return text.startsWith('−') ? `(${text} ${unit})` : `${text} ${unit}`;
}

/** Decimals that give `n` significant digits for a positive value (judged again after rounding, so 9.9996 -> "10,00"). */
function sigDigits(value: number, n: number): number {
  const digitsFor = (v: number) => Math.max(0, n - 1 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return digitsFor(Math.round(value * 10 ** d) / 10 ** d);
}

/** `n` significant digits (default 4) with a real minus sign. */
export function sig(value: number, n = 4): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  return fixed(value, sigDigits(Math.abs(value), n));
}

/** Expansion coefficient of a solid as shown, e.g. 12e-6 -> "12 × 10⁻⁶". */
export function alphaText(alpha: number): string {
  return `${fixed(alpha * 1e6, 0)} × 10⁻⁶`;
}
