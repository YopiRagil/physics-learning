// Shared drawing helpers for the op-amp scenes (SVG, viewBox 0 0 400 300): engineering-unit formatting, text with
// subscripts and a halo, plot frames with ticks, and circuit symbols (op-amp triangle with supply rails, resistors, DC
// source, ground, terminals). Everything is positioned from plain numbers and clamped to its box, so nothing can leave
// the stage.
// Colors: input blue, output orange, current yellow, gain curve green, warnings red, "ideal / unlimited" gray.
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export type Pt = [number, number];

export const COLORS = { input: '#38bdf8', output: '#fb923c', current: '#facc15', gain: '#4ade80', point: '#facc15', warn: '#f87171', ghost: '#94a3b8', ground: '#a78bfa' };

const STYLE = `
.oa-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.oa-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.oa-small { fill: var(--c-stage-muted); font: 9.5px var(--font-body); }
.oa-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.oa-warn { fill: #f87171; font: 700 10.5px var(--font-body); }
.oa-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.oa-frame { fill: none; stroke: var(--c-border); stroke-opacity: 0.6; }
.oa-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.3; }
.oa-zero { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.85; }
.oa-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.oa-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.oa-dash { fill: none; stroke-width: 1.6; stroke-dasharray: 5 3; }
.oa-dot { stroke: #0f172a; stroke-width: 1.5; }
.oa-wire { fill: none; stroke: #94a3b8; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.oa-part { fill: none; stroke: #e2e8f0; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.oa-body { fill: rgba(148, 163, 184, 0.12); stroke: #e2e8f0; stroke-width: 2; stroke-linejoin: round; }
.oa-resistor { fill: none; stroke: #fb923c; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.oa-sign { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

const PREFIX: Record<number, string> = { [-9]: 'n', [-6]: 'μ', [-3]: 'm', 0: '', 3: 'k', 6: 'M' };

function digitsFor(scaled: number): number {
  return scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
}

/** Decimals for three significant digits, judged on the rounded value (so 9.9999 shows as "10,0", not "10,00"). */
function digitsAfterRounding(scaled: number): number {
  const d = digitsFor(scaled);
  const rounded = Math.round(scaled * 10 ** d) / 10 ** d;
  return digitsFor(rounded);
}

/** A value with an automatic SI prefix (n to M) and three significant digits (trailing zeros kept), split for a readout item. */
export function eng(value: number, unit: string): { value: string; unit: string } {
  if (!Number.isFinite(value)) return { value: '–', unit };
  const magnitude = Math.abs(value);
  if (magnitude === 0) return { value: '0', unit };
  let exp = Math.min(6, Math.max(-9, Math.floor(Math.log10(magnitude) / 3 + 1e-9) * 3));
  let scaled = magnitude / 10 ** exp;
  if (Math.round(scaled) >= 1000 && exp < 6) {
    exp += 3;
    scaled = magnitude / 10 ** exp;
  }
  return { value: `${value < 0 ? '−' : ''}${formatFixed(scaled, digitsAfterRounding(scaled))}`, unit: `${PREFIX[exp]}${unit}` };
}

/** Same as eng() but as one string, e.g. "100 μA". */
export function engText(value: number, unit: string): string {
  const e = eng(value, unit);
  return `${e.value} ${e.unit}`;
}

/**
 * Three significant digits with a real minus sign and no unit, e.g. -33.33 -> "−33,3", 0.8944 -> "0,894". Values below 1
 * get three decimals (so 0.05 shows as "0,050").
 */
export function sig3(value: number): string {
  const magnitude = Math.abs(value);
  const digits = Math.round(magnitude * 100) / 100 < 1 ? 3 : digitsAfterRounding(magnitude);
  return `${value < 0 ? '−' : ''}${formatFixed(magnitude, digits)}`;
}

/** Fixed decimals with a real minus sign (and no "−0,00"). */
export function fixed(value: number, digits: number): string {
  const text = formatFixed(value, digits);
  return /^-0(,0*)?$/.test(text) ? text.slice(1) : text.replace('-', '−');
}

/** A voltage with two decimals and an explicit sign for positive values, e.g. "+3,00 V", "−2,00 V", "0,00 V". */
export function signedVolts(value: number): string {
  const text = fixed(value, 2);
  return `${value > 0 && text !== '0,00' ? '+' : ''}${text} V`;
}

/**
 * Text with subscripts written as "_{...}", e.g. "R_{f} = 20 kΩ". Drawn with a halo so it stays readable over lines.
 */
export function rich(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start', fill?: string): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} oa-halo`, x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor };
  // inline style, because the class fill would win over a fill attribute
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs);
  let lowered = false;
  content.split(/_\{([^}]*)\}/).forEach((part, i) => {
    if (i % 2 === 1) {
      text.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
      lowered = true;
    } else if (part) {
      // the piece after a subscript goes back up to the baseline
      if (lowered) text.append(svgEl('tspan', { dy: -3 }, part));
      else text.append(part);
      lowered = false;
    }
  });
  layer.append(text);
  return text;
}

export function pointsAttr(points: Pt[]): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Linear map from a data range to a pixel range. */
export function linear(d0: number, d1: number, p0: number, p1: number): (v: number) => number {
  return (v) => p0 + ((v - d0) / (d1 - d0)) * (p1 - p0);
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function drawFrame(layer: SVGElement, box: Box): void {
  layer.append(svgEl('rect', { class: 'oa-frame', x: box.x, y: box.y, width: box.width, height: box.height }));
}

/** Horizontal tick lines with labels on the left of the box (`zero` marks the line drawn stronger). */
export function yTicks(layer: SVGElement, box: Box, ticks: { y: number; label: string; zero?: boolean; fill?: string }[]): void {
  for (const t of ticks) {
    layer.append(svgEl('line', { class: t.zero ? 'oa-zero' : 'oa-tick', x1: box.x, x2: box.x + box.width, y1: t.y.toFixed(1), y2: t.y.toFixed(1) }));
    rich(layer, 'oa-muted', box.x - 4, t.y + 3.5, t.label, 'end', t.fill);
  }
}

/** Vertical tick lines with labels under the box. */
export function xTicks(layer: SVGElement, box: Box, ticks: { x: number; label: string; zero?: boolean }[]): void {
  for (const t of ticks) {
    layer.append(svgEl('line', { class: t.zero ? 'oa-zero' : 'oa-tick', x1: t.x.toFixed(1), x2: t.x.toFixed(1), y1: box.y, y2: box.y + box.height }));
    rich(layer, 'oa-muted', t.x, box.y + box.height + 12, t.label, 'middle');
  }
}

export function drawWire(layer: SVGElement, points: Pt[]): void {
  layer.append(svgEl('polyline', { class: 'oa-wire', points: pointsAttr(points) }));
}

/** Horizontal resistor zigzag from x0 to x1 at height y. */
export function drawResistor(layer: SVGElement, x0: number, x1: number, y: number, teeth = 4, amplitude = 5): void {
  const lead = 5;
  const span = x1 - x0 - 2 * lead;
  const points: Pt[] = [[x0, y], [x0 + lead, y]];
  for (let i = 0; i < teeth; i += 1) {
    points.push([x0 + lead + (span * (i + 0.25)) / teeth, y + amplitude], [x0 + lead + (span * (i + 0.75)) / teeth, y - amplitude]);
  }
  points.push([x1 - lead, y], [x1, y]);
  layer.append(svgEl('polyline', { class: 'oa-resistor', points: pointsAttr(points) }));
}

/** Vertical resistor zigzag from y0 (top) to y1 (bottom) at x. */
export function drawResistorV(layer: SVGElement, x: number, y0: number, y1: number, teeth = 4, amplitude = 5): void {
  const lead = 4;
  const span = y1 - y0 - 2 * lead;
  const points: Pt[] = [[x, y0], [x, y0 + lead]];
  for (let i = 0; i < teeth; i += 1) {
    points.push([x + amplitude, y0 + lead + (span * (i + 0.25)) / teeth], [x - amplitude, y0 + lead + (span * (i + 0.75)) / teeth]);
  }
  points.push([x, y1 - lead], [x, y1]);
  layer.append(svgEl('polyline', { class: 'oa-resistor', points: pointsAttr(points) }));
}

/** Ground symbol hanging below (x, y). */
export function drawGround(layer: SVGElement, x: number, y: number): void {
  layer.append(
    svgEl('line', { class: 'oa-part', x1: x - 9, x2: x + 9, y1: y, y2: y }),
    svgEl('line', { class: 'oa-part', x1: x - 6, x2: x + 6, y1: y + 4, y2: y + 4 }),
    svgEl('line', { class: 'oa-part', x1: x - 3, x2: x + 3, y1: y + 8, y2: y + 8 }),
  );
}

/** DC voltage source: a circle with + (top) and − (bottom) marks, radius r, centered at (x, y). */
export function drawDcSource(layer: SVGElement, x: number, y: number, r = 11): void {
  layer.append(
    svgEl('circle', { class: 'oa-part', cx: x, cy: y, r, 'stroke-width': 2 }),
    svgEl('line', { class: 'oa-part', 'stroke-width': 1.6, x1: x - 3.5, x2: x + 3.5, y1: y - 4.5, y2: y - 4.5 }),
    svgEl('line', { class: 'oa-part', 'stroke-width': 1.6, x1: x, x2: x, y1: y - 8, y2: y - 1 }),
    svgEl('line', { class: 'oa-part', 'stroke-width': 1.6, x1: x - 3.5, x2: x + 3.5, y1: y + 5, y2: y + 5 }),
  );
}

/** Small open circle marking a terminal. */
export function drawTerminal(layer: SVGElement, x: number, y: number): void {
  layer.append(svgEl('circle', { cx: x, cy: y, r: 3, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.8 }));
}

/** Filled junction dot on a wire. */
export function drawJunction(layer: SVGElement, x: number, y: number, color = '#94a3b8'): void {
  layer.append(svgEl('circle', { cx: x, cy: y, r: 3.2, fill: color }));
}

interface OpAmpPins {
  top: Pt;
  bottom: Pt;
  out: Pt;
}

/**
 * Op-amp triangle with its left side at x from yTop to yBottom and the tip at tipX. The input pins sit a quarter of the
 * height from the top and from the bottom; `topSign` is the sign written at the top input ('−' for the inverting input).
 * Short supply-rail leads with "+12 V" (top) and "−12 V" (bottom) labels leave the slanted sides at railX.
 */
export function drawOpAmp(layer: SVGElement, x: number, yTop: number, yBottom: number, tipX: number, topSign: '−' | '+', rail: number, railX: number): OpAmpPins {
  const yMid = (yTop + yBottom) / 2;
  const h = yBottom - yTop;
  const top: Pt = [x, yTop + h / 4];
  const bottom: Pt = [x, yBottom - h / 4];
  // where the slanted sides cross railX
  const edgeTop = yTop + ((railX - x) / (tipX - x)) * (yMid - yTop);
  const edgeBottom = yBottom - ((railX - x) / (tipX - x)) * (yBottom - yMid);
  layer.append(
    svgEl('line', { class: 'oa-part', 'stroke-width': 1.6, x1: railX, x2: railX, y1: edgeTop, y2: edgeTop - 12 }),
    svgEl('line', { class: 'oa-part', 'stroke-width': 1.6, x1: railX, x2: railX, y1: edgeBottom, y2: edgeBottom + 12 }),
    svgEl('polygon', { class: 'oa-body', points: pointsAttr([[x, yTop], [tipX, yMid], [x, yBottom]]) }),
  );
  const bottomSign = topSign === '−' ? '+' : '−';
  layer.append(
    svgEl('text', { class: 'oa-sign', x: x + 5, y: top[1] + 5 }, topSign),
    svgEl('text', { class: 'oa-sign', x: x + 5, y: bottom[1] + 5 }, bottomSign),
  );
  rich(layer, 'oa-small', railX + 4, edgeTop - 4, `+${rail} V`);
  rich(layer, 'oa-small', railX + 4, edgeBottom + 12, `−${rail} V`);
  return { top, bottom, out: [tipX, yMid] };
}

/** Small current or flow arrow (filled) from (x0, y0) to (x1, y1). */
export function drawArrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 2): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { fill: color, points }));
}

export function dot(layer: SVGElement, x: number, y: number, color: string, r = 4.5): void {
  layer.append(svgEl('circle', { class: 'oa-dot', cx: x.toFixed(1), cy: y.toFixed(1), r, fill: color }));
}

/** Hollow marker (for "what the ideal equation asks for"). */
export function ring(layer: SVGElement, x: number, y: number, color: string, r = 4.5): void {
  layer.append(svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r, fill: 'none', stroke: color, 'stroke-width': 1.8 }));
}
