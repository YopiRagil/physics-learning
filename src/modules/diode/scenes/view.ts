// Shared drawing helpers for the diode scenes (SVG, viewBox 0 0 400 300): engineering-unit formatting, text with a halo,
// plot frames with ticks, polylines clipped to a plot box, and small circuit symbols (battery, resistor, diode, capacitor,
// AC source). Everything is positioned from plain numbers and clamped to its box, so nothing can leave the stage.
// Colors: forward current orange, reverse current blue, load line green, source voltage blue, output voltage orange.
import { formatFixed, formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export type Pt = [number, number];

export const COLORS = { forward: '#fb923c', reverse: '#60a5fa', load: '#4ade80', source: '#38bdf8', output: '#fb923c', average: '#facc15', ghost: '#94a3b8', warn: '#f87171' };

const STYLE = `
.dd-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.dd-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.dd-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.dd-warn { fill: #f87171; font: 700 10.5px var(--font-body); }
.dd-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.dd-frame { fill: none; stroke: var(--c-border); stroke-opacity: 0.6; }
.dd-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.3; }
.dd-zero { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.85; }
.dd-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.dd-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.dd-dash { fill: none; stroke-width: 1.6; stroke-dasharray: 5 3; }
.dd-ghost { fill: none; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.6; }
.dd-dot { stroke: #0f172a; stroke-width: 1.5; }
.dd-wire { fill: none; stroke: #94a3b8; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.dd-part { fill: none; stroke: #e2e8f0; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.dd-diode { fill: #e2e8f0; stroke: #e2e8f0; stroke-width: 2; stroke-linejoin: round; }
.dd-resistor { fill: none; stroke: #fb923c; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

const MIN_EXP = -18;
const MAX_EXP = 3;
const PREFIX: Record<number, string> = { [-18]: 'a', [-15]: 'f', [-12]: 'p', [-9]: 'n', [-6]: 'μ', [-3]: 'm', 0: '', 3: 'k' };

function digitsFor(scaled: number): number {
  return scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
}

/** A value with an automatic SI prefix (a to k) and three significant digits (trailing zeros kept), split for a readout item. */
export function eng(value: number, unit: string): { value: string; unit: string } {
  if (!Number.isFinite(value)) return { value: '–', unit };
  const magnitude = Math.abs(value);
  if (magnitude === 0) return { value: '0', unit };
  let exp = Math.min(MAX_EXP, Math.max(MIN_EXP, Math.floor(Math.log10(magnitude) / 3 + 1e-9) * 3));
  let scaled = magnitude / 10 ** exp;
  const rounded = Math.round(scaled * 10 ** digitsFor(scaled)) / 10 ** digitsFor(scaled);
  if (rounded >= 1000 && exp < MAX_EXP) {
    exp += 3;
    scaled = magnitude / 10 ** exp;
  }
  return { value: `${value < 0 ? '−' : ''}${formatFixed(scaled, digitsFor(scaled))}`, unit: `${PREFIX[exp]}${unit}` };
}

/** Same as eng() but as one string, e.g. "12,0 mA". */
export function engText(value: number, unit: string): string {
  const e = eng(value, unit);
  return `${e.value} ${e.unit}`;
}

/** Fixed decimals with a real minus sign, e.g. fixed(-0.5, 2) = "−0,5". */
export function fixed(value: number, digits: number): string {
  return formatNumber(value, digits).replace('-', '−');
}

export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start'): SVGTextElement {
  const text = svgEl('text', { class: `${cls} dd-halo`, x, y, 'text-anchor': anchor }, content);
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

/** Frame of a plot box. */
export function drawFrame(layer: SVGElement, box: Box): void {
  layer.append(svgEl('rect', { class: 'dd-frame', x: box.x, y: box.y, width: box.width, height: box.height }));
}

/** Horizontal tick lines with labels on the left of the box (`zero` marks the line drawn stronger). */
export function yTicks(layer: SVGElement, box: Box, ticks: { y: number; label: string; zero?: boolean }[]): void {
  for (const t of ticks) {
    layer.append(svgEl('line', { class: t.zero ? 'dd-zero' : 'dd-tick', x1: box.x, x2: box.x + box.width, y1: t.y, y2: t.y }));
    addText(layer, 'dd-muted', box.x - 4, t.y + 3.5, t.label, 'end');
  }
}

/** Vertical tick lines with labels under the box. */
export function xTicks(layer: SVGElement, box: Box, ticks: { x: number; label: string; zero?: boolean }[]): void {
  for (const t of ticks) {
    layer.append(svgEl('line', { class: t.zero ? 'dd-zero' : 'dd-tick', x1: t.x, x2: t.x, y1: box.y, y2: box.y + box.height }));
    addText(layer, 'dd-muted', t.x, box.y + box.height + 12, t.label, 'middle');
  }
}

/**
 * Splits a polyline into the pieces that lie inside the box. Segments that cross the top or bottom edge are cut at the
 * edge (by linear interpolation), so a steep curve ends exactly at the frame instead of leaving the stage.
 */
function clipToBox(points: Pt[], box: Box): Pt[][] {
  const top = box.y;
  const bottom = box.y + box.height;
  const inside = (p: Pt): boolean => p[1] >= top - 1e-9 && p[1] <= bottom + 1e-9;
  const cut = (a: Pt, b: Pt, edge: number): Pt => {
    const f = (edge - a[1]) / (b[1] - a[1]);
    return [a[0] + (b[0] - a[0]) * f, edge];
  };
  const pieces: Pt[][] = [];
  let current: Pt[] = [];
  for (let i = 0; i < points.length; i += 1) {
    const p = points[i];
    const prev = points[i - 1];
    if (inside(p)) {
      if (prev && !inside(prev)) current.push(cut(prev, p, prev[1] < top ? top : bottom));
      current.push(p);
    } else if (prev && inside(prev)) {
      current.push(cut(prev, p, p[1] < top ? top : bottom));
      pieces.push(current);
      current = [];
    }
  }
  if (current.length > 1) pieces.push(current);
  return pieces.filter((piece) => piece.length > 1);
}

/** Draws a polyline clipped to the box with the given class and stroke color. */
export function drawClipped(layer: SVGElement, points: Pt[], box: Box, cls: string, color: string): void {
  for (const piece of clipToBox(points, box)) layer.append(svgEl('polyline', { class: cls, stroke: color, points: pointsAttr(piece) }));
}

export function drawWire(layer: SVGElement, points: Pt[]): void {
  layer.append(svgEl('polyline', { class: 'dd-wire', points: pointsAttr(points) }));
}

/** Horizontal resistor zigzag from x0 to x1 at height y. */
export function drawResistor(layer: SVGElement, x0: number, x1: number, y: number, teeth = 5, amplitude = 6): void {
  const lead = 6;
  const span = x1 - x0 - 2 * lead;
  const points: Pt[] = [[x0, y], [x0 + lead, y]];
  for (let i = 0; i < teeth; i += 1) {
    points.push([x0 + lead + (span * (i + 0.25)) / teeth, y + amplitude], [x0 + lead + (span * (i + 0.75)) / teeth, y - amplitude]);
  }
  points.push([x1 - lead, y], [x1, y]);
  layer.append(svgEl('polyline', { class: 'dd-resistor', points: pointsAttr(points) }));
}

/** Vertical resistor zigzag from y0 (top) to y1 (bottom) at x. */
export function drawResistorV(layer: SVGElement, x: number, y0: number, y1: number, teeth = 4, amplitude = 6): void {
  const lead = 5;
  const span = y1 - y0 - 2 * lead;
  const points: Pt[] = [[x, y0], [x, y0 + lead]];
  for (let i = 0; i < teeth; i += 1) {
    points.push([x + amplitude, y0 + lead + (span * (i + 0.25)) / teeth], [x - amplitude, y0 + lead + (span * (i + 0.75)) / teeth]);
  }
  points.push([x, y1 - lead], [x, y1]);
  layer.append(svgEl('polyline', { class: 'dd-resistor', points: pointsAttr(points) }));
}

/** Diode symbol pointing right (anode on the left, cathode bar on the right), centered at (cx, cy), with leads to x0 and x1. */
export function drawDiode(layer: SVGElement, x0: number, x1: number, cy: number, cx = (x0 + x1) / 2): void {
  const h = 8;
  drawWire(layer, [[x0, cy], [cx - h, cy]]);
  drawWire(layer, [[cx + h, cy], [x1, cy]]);
  layer.append(
    svgEl('polygon', { class: 'dd-diode', points: `${cx - h},${cy - h} ${cx - h},${cy + h} ${cx + h},${cy}` }),
    svgEl('line', { class: 'dd-part', x1: cx + h, x2: cx + h, y1: cy - h, y2: cy + h }),
  );
}

/** Battery on a vertical wire at x centered at y (+ plate on top); the wire is open between y - 6 and y + 6. */
export function drawBattery(layer: SVGElement, x: number, y: number): void {
  layer.append(
    svgEl('line', { class: 'dd-part', x1: x - 12, x2: x + 12, y1: y - 6, y2: y - 6 }),
    svgEl('line', { class: 'dd-part', x1: x - 6, x2: x + 6, y1: y + 6, y2: y + 6, 'stroke-width': 4 }),
  );
}

/** Capacitor on a vertical wire at x centered at y; the wire is open between y - 4 and y + 4. */
export function drawCapacitorV(layer: SVGElement, x: number, y: number): void {
  layer.append(
    svgEl('line', { class: 'dd-part', x1: x - 11, x2: x + 11, y1: y - 4, y2: y - 4, 'stroke-width': 3 }),
    svgEl('line', { class: 'dd-part', x1: x - 11, x2: x + 11, y1: y + 4, y2: y + 4, 'stroke-width': 3 }),
  );
}

/** AC source: a circle with a sine wave inside, radius r, centered at (x, y). */
export function drawAcSource(layer: SVGElement, x: number, y: number, r = 12): void {
  const w = r * 0.6;
  layer.append(
    svgEl('circle', { class: 'dd-part', cx: x, cy: y, r }),
    svgEl('path', { class: 'dd-part', 'stroke-width': 1.6, d: `M ${x - w} ${y} C ${x - w / 2} ${y - 9}, ${x - w / 4} ${y - 9}, ${x} ${y} S ${x + w / 2} ${y + 9}, ${x + w} ${y}` }),
  );
}

export function dot(layer: SVGElement, x: number, y: number, color: string, r = 4.5): void {
  layer.append(svgEl('circle', { class: 'dd-dot', cx: x.toFixed(1), cy: y.toFixed(1), r, fill: color }));
}
