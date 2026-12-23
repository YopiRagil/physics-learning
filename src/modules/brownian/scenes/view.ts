// Shared drawing helpers for the Brownian motion scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, path data,
// scale bars, axis ticks, and number formatting (Indonesian decimals, significant digits, length and time with a suitable unit).
import { FLUIDS, type Fluid } from '../../../core/physics/brownian';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND, arc } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { View3d } from '../../../core/view3d';

/** Fixed seed of every random example, so the pictures are the same each time. */
export const SEED = 20261223;

export const COLORS = {
  particle: '#facc15',
  tracked: '#f472b6',
  theory: '#38bdf8',
  average: '#4ade80',
  start: '#4ade80',
  end: '#f87171',
  profile: '#38bdf8',
  earlier: '#94a3b8',
  distance: '#fb923c',
};

const STYLE = `
.bw-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.bw-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.bw-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.bw-strong { fill: var(--c-stage-text); font: 700 11px var(--font-body); }
.bw-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.bw-axis { stroke: var(--c-stage-muted); stroke-width: 1; }
.bw-grid { stroke: var(--c-stage-muted); stroke-width: 0.6; stroke-opacity: 0.3; }
.bw-curve { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.bw-dash { fill: none; stroke-width: 1.6; stroke-dasharray: 5 4; }
.bw-bar { stroke: var(--c-stage-text); stroke-width: 2; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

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
  const attrs: Record<string, string | number> = { class: `${cls} bw-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs);
  let lowered = false;
  content.split(/_\{([^}]*)\}/).forEach((part, i) => {
    if (i % 2 === 1) {
      text.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
      lowered = true;
    } else if (part) {
      if (lowered) text.append(svgEl('tspan', { dy: -3 }, part.replace(/^ /, '\u00a0')));
      else text.append(part);
      lowered = false;
    }
  });
  layer.append(text);
  return text;
}

export function line(layer: SVGElement, cls: string, x1: number, y1: number, x2: number, y2: number, stroke?: string): void {
  const attrs: Record<string, string | number> = { class: cls, x1: px(x1), y1: px(y1), x2: px(x2), y2: px(y2) };
  if (stroke) attrs.stroke = stroke;
  layer.append(svgEl('line', attrs));
}

/** Path data through screen points. */
export function pathData(points: { x: number; y: number }[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(p.x)} ${px(p.y)}`).join(' ');
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Up to `digits` decimals (trailing zeros dropped) with a real minus sign. */
export function num(value: number, digits: number): string {
  return formatNumber(value, digits).replace('-', '−');
}

/** Decimals that give `n` significant digits for a positive value (judged again after rounding, so 9.9996 -> "10,00"). */
function sigDigits(value: number, n: number): number {
  const digitsFor = (v: number) => Math.max(0, n - 1 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return digitsFor(Math.round(value * 10 ** d) / 10 ** d);
}

/** `n` significant digits (default 4); large values keep all integer digits. */
export function sig(value: number, n = 4): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  return fixed(value, sigDigits(Math.abs(value), n));
}

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Scientific notation with `n` significant digits, e.g. 4.294e-11 -> "4,294 × 10⁻¹¹". */
export function sci(value: number, n = 4): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  const [mantissa, exponent] = value.toExponential(n - 1).split('e');
  const sup = String(Number(exponent)).split('').map((c) => SUPERSCRIPT[c] ?? c).join('');
  return `${fixed(Number(mantissa), n - 1)} × 10${sup}`;
}

/** Metres to micrometres and square metres to square micrometres. */
export const toUm = (metres: number): number => metres * 1e6;
export const toUm2 = (squareMetres: number): number => squareMetres * 1e12;

export interface Quantity {
  value: string;
  unit: string;
}

export const join = (q: Quantity): string => `${q.value} ${q.unit}`;

export interface LengthUnit {
  unit: string;
  /** Metres per unit. */
  size: number;
}

/** Length unit suited to a length in metres: nm below 0.1 um, um below 1 mm, mm below 1 cm, then cm. */
export function lengthUnit(metres: number): LengthUnit {
  const v = Math.abs(metres) * (1 + 1e-9);
  if (v < 1e-7) return { unit: 'nm', size: 1e-9 };
  if (v < 1e-3) return { unit: 'µm', size: 1e-6 };
  if (v < 1e-2) return { unit: 'mm', size: 1e-3 };
  return { unit: 'cm', size: 1e-2 };
}

/** A length with four significant digits in a suitable unit. */
export function lengthText(metres: number): Quantity {
  const u = lengthUnit(metres);
  return { value: sig(metres / u.size), unit: u.unit };
}

const MINUTE = 60;
const HOUR = 3600;
const DAY = 86400;
const YEAR = 365.25 * DAY;

/** A duration with four significant digits in seconds, minutes, hours, days or years (each up to about two of the next unit). */
export function timeText(seconds: number): Quantity {
  if (seconds < 2 * MINUTE) return { value: sig(seconds), unit: 'detik' };
  if (seconds < 2 * HOUR) return { value: sig(seconds / MINUTE), unit: 'menit' };
  if (seconds < 2 * DAY) return { value: sig(seconds / HOUR), unit: 'jam' };
  if (seconds < 2 * YEAR) return { value: sig(seconds / DAY), unit: 'hari' };
  return { value: sig(seconds / YEAR), unit: 'tahun' };
}

/** Largest 1, 2 or 5 times a power of ten that is not above `max`. */
export function niceBelow(max: number): number {
  const power = 10 ** Math.floor(Math.log10(max) + 1e-9);
  const m = max / power;
  return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * power;
}

/** Decimals needed to write multiples of a nice step. */
export const stepDigits = (step: number): number => Math.max(0, -Math.floor(Math.log10(step) + 1e-9));

/** A labelled scale bar at most maxPx wide; `scale` is px per metre. */
export function scaleBar(layer: SVGElement, x: number, y: number, scale: number, maxPx: number): void {
  const length = niceBelow(maxPx / scale);
  const width = length * scale;
  line(layer, 'bw-bar', x, y, x + width, y);
  line(layer, 'bw-bar', x, y - 3, x, y + 3);
  line(layer, 'bw-bar', x + width, y - 3, x + width, y + 3);
  const u = lengthUnit(length);
  rich(layer, 'bw-text', x + width + 6, y + 4, `${num(length / u.size, 3)} ${u.unit}`);
}

export function fluidById(id: string): Fluid {
  return FLUIDS.find((f) => f.id === id) ?? FLUIDS[0];
}

/** Stokes-Einstein formula line with the numbers of a sphere of radius r (um) in a fluid. */
export function diffusionFormula(radiusUm: number, fluid: Fluid, diffusion: number): string {
  return (
    'D = k<sub>B</sub> T / (6π η r)<br>' +
    `= 1,3806 × 10⁻²³ × 293,15 / (6π × ${num(fluid.viscosity, 3)} × ${fixed(radiusUm, 1)} × 10⁻⁶) = <b>${sig(toUm2(diffusion))} µm²/s</b>`
  );
}

/** Round flat dish of liquid seen obliquely from above; its surface is the level plane y = 0, where the particles move. */
export function dish(view: View3d, radius: number): void {
  view.cylinder([0, -13, 0], radius + 4, 9, '#64748b', { bias: BEHIND });
  view.cylinder([0, -4, 0], radius, 4, '#1e4a72', { bias: BEHIND / 2, top: '#12304d' });
  view.line(arc([0, 0, 0], radius + 4, 0, 2 * Math.PI, 'level'), '#cbd5e1', 1.4, { bias: BEHIND / 2 + 1, opacity: 0.7 });
}
