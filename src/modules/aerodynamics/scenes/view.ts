// Shared drawing helpers for the aerodynamics scenes (SVG, viewBox 0 0 400 300): text with a halo, a 3D space, simple graph axes
// with "nice" tick steps, and number formatting (three significant digits, Indonesian decimals, real minus sign, kN from 1000 N).
// Everything is positioned from plain numbers so no element can leave the stage.
import { formatFixed } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import { shade, type Camera, type PaintOptions, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  lift: '#34d399',
  weight: '#f87171',
  drag: '#fb923c',
  thrust: '#38bdf8',
  wind: '#94a3b8',
  body: '#cbd5e1',
  curve: '#facc15',
  parasite: '#38bdf8',
  induced: '#f472b6',
  warn: '#f59e0b',
};

const STYLE = `
.ae-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ae-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.ae-col { fill: var(--c-stage-text); font: 10.5px var(--font-body); }
.ae-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.ae-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.ae-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ae-axis { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.ae-grid { stroke: var(--c-stage-muted); stroke-width: 0.5; opacity: 0.35; }
.ae-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.ae-line { fill: none; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
`;

/** Wing area of the illustrative small aircraft, m² (fixed, Dasar and Lanjut). */
export const WING_AREA = 16;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

/** Text with a halo so it stays readable over lines. */
export function addText(
  layer: SVGElement,
  cls: string,
  x: number,
  y: number,
  content: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
  fill?: string,
): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} ae-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs, content);
  layer.append(text);
  return text;
}

/**
 * A 3D space that keeps stage positions (viewBox px) for everything in the plane z = 0 in the first view, so flat texts and
 * graphs still line up with it. (x0, y0) is the point about which the picture turns.
 */
export function stageSpace(x0: number, y0: number, yaw: number, pitch: number) {
  const camera: Camera = { cx: x0, cy: y0, scale: 1 / Math.cos(pitch), yaw, pitch };
  return { camera, at: (x: number, y: number, z = 0): Vec3 => [x - x0, y0 - y, z] };
}

/**
 * Solid (or, with an opacity, see-through) body of revolution about an axis through `center`. The profile lists the place along
 * the axis and the radius there, px. Long strips keep the number of shapes small.
 */
export function revolve(view: View3d, center: Vec3, axis: 'x' | 'y', profile: [along: number, radius: number][], color: string, options: PaintOptions = {}): void {
  const strips = 16;
  const point = ([along, radius]: [number, number], angle: number): Vec3 => {
    const [c, s] = [radius * Math.cos(angle), radius * Math.sin(angle)];
    return axis === 'y' ? [center[0] + c, center[1] + along, center[2] + s] : [center[0] + along, center[1] + s, center[2] + c];
  };
  for (let i = 0; i < strips; i += 1) {
    const [a0, a1] = [(2 * Math.PI * i) / strips, (2 * Math.PI * (i + 1)) / strips];
    // light from above and the left
    const light = axis === 'y' ? 0.8 - 0.3 * Math.cos((a0 + a1) / 2) : 0.8 + 0.35 * Math.sin((a0 + a1) / 2);
    view.face([...profile.map((p) => point(p, a0)), ...profile.map((p) => point(p, a1)).reverse()], shade(color, light), options);
  }
}

/** Below this magnitude a computed value is shown as 0. */
const ZERO = 1e-9;

const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function superscript(n: number): string {
  return String(n).split('').map((c) => (c === '-' ? '⁻' : SUPERSCRIPT_DIGITS[Number(c)])).join('');
}

/**
 * Three significant digits with Indonesian decimals and a real minus sign; scientific notation from 100 000.
 * E.g. 0.4386 -> "0,439", 42.72 -> "42,7", 1531.3 -> "1.531", 138800 -> "1,39 × 10⁵", 0 -> "0".
 */
export function sig3(value: number): string {
  if (!Number.isFinite(value)) return '–';
  const magnitude = Math.abs(value);
  if (magnitude < ZERO) return '0';
  const sign = value < 0 ? '−' : '';
  if (magnitude >= 1e5) {
    const [mantissa, exponent] = magnitude.toExponential(2).split('e');
    return `${sign}${formatFixed(Number(mantissa), 2)} × 10${superscript(Number(exponent))}`;
  }
  let digits = Math.max(0, 2 - Math.floor(Math.log10(magnitude) + 1e-9));
  // 9.996 rounds to 10.00: keep three significant digits after rounding
  const rounded = Number(magnitude.toFixed(digits));
  digits = Math.max(0, 2 - Math.floor(Math.log10(rounded) + 1e-9));
  return `${sign}${formatFixed(magnitude, digits)}`;
}

/** Scientific notation with three significant digits for large dimensionless numbers, e.g. 87999 -> "8,80 × 10⁴". */
export function sci3(value: number): string {
  if (!Number.isFinite(value)) return '–';
  if (Math.abs(value) < ZERO) return '0';
  const [mantissa, exponent] = value.toExponential(2).split('e');
  return `${formatFixed(Number(mantissa), 2).replace('-', '−')} × 10${superscript(Number(exponent))}`;
}

/** A force with its unit: three significant digits, in kN from 1000 N. E.g. 10747 -> "10,7 kN", 429.9 -> "430 N". */
export function forceText(newtons: number): string {
  return Math.abs(newtons) >= 1000 ? `${sig3(newtons / 1000)} kN` : `${sig3(newtons)} N`;
}

/** Force value and unit separately (for readout items). */
export function forceItem(newtons: number): { value: string; unit: string } {
  return Math.abs(newtons) >= 1000 ? { value: sig3(newtons / 1000), unit: 'kN' } : { value: sig3(newtons), unit: 'N' };
}

/** A "nice" tick step (1, 2 or 5 times a power of ten) giving about `ticks` intervals over `span`. */
export function niceStep(span: number, ticks = 4): number {
  const raw = span / ticks;
  const power = 10 ** Math.floor(Math.log10(raw));
  const f = raw / power;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * power;
}

/** Tick label for a graph axis: integers as is, otherwise up to two decimals with an Indonesian comma. */
export function tickText(value: number): string {
  if (Math.abs(value) < ZERO) return '0';
  if (Math.abs(value) >= 1000) return formatFixed(value, 0);
  return Number.isInteger(Math.round(value * 1e6) / 1e6) ? formatFixed(value, 0) : String(Number(value.toFixed(2))).replace('.', ',');
}

export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/**
 * Draws axes, grid lines and tick labels for a graph in `box` with x from 0..xMax (or xMin..xMax) and y from 0..yMax, using
 * the given tick steps. Returns mapping functions from data to SVG coordinates.
 */
export function drawAxes(
  layer: SVGElement,
  box: Box,
  x: { min: number; max: number; step: number; label: string },
  y: { max: number; step: number; label: string },
): { sx: (v: number) => number; sy: (v: number) => number } {
  const sx = (v: number): number => box.x0 + ((v - x.min) / (x.max - x.min)) * (box.x1 - box.x0);
  const sy = (v: number): number => box.y1 - (v / y.max) * (box.y1 - box.y0);
  const xStart = Math.ceil(x.min / x.step - 1e-9) * x.step;
  for (let v = xStart; v <= x.max + 1e-9; v += x.step) {
    const xx = sx(v);
    layer.append(svgEl('line', { class: 'ae-grid', x1: px(xx), x2: px(xx), y1: box.y0, y2: box.y1 }));
    addText(layer, 'ae-small', xx, box.y1 + 10, tickText(v), 'middle');
  }
  for (let v = 0; v <= y.max + 1e-9; v += y.step) {
    const yy = sy(v);
    layer.append(svgEl('line', { class: 'ae-grid', x1: box.x0, x2: box.x1, y1: px(yy), y2: px(yy) }));
    addText(layer, 'ae-small', box.x0 - 3, yy + 3, tickText(v), 'end');
  }
  layer.append(
    svgEl('line', { class: 'ae-axis', x1: box.x0, x2: box.x0, y1: box.y0 - 4, y2: box.y1 }),
    svgEl('line', { class: 'ae-axis', x1: box.x0, x2: box.x1 + 4, y1: box.y1, y2: box.y1 }),
  );
  addText(layer, 'ae-small', box.x1, box.y1 + 21, x.label, 'end');
  addText(layer, 'ae-small', box.x0 - 3, box.y0 - 7, y.label, 'start');
  return { sx, sy };
}
