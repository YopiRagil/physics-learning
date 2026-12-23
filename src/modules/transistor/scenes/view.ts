// Shared drawing helpers for the transistor scenes (SVG, viewBox 0 0 400 300): engineering-unit formatting, text with
// subscripts and a halo, plot frames with ticks and the load-line plot (Ic against Vce) with the three regions and the operating
// point. The solid circuit parts are in board.ts. Everything is positioned from plain numbers
// and clamped to its box, so nothing can leave the stage.
// Colors: load line green, collector current orange, base current blue, operating point yellow, warnings red.
import { formatFixed, formatNumber } from '../../../core/format';
import { SATURATION_VOLTAGE, type Operation, type Region } from '../../../core/physics/transistor';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export type Pt = [number, number];

export const COLORS = { load: '#4ade80', collector: '#fb923c', base: '#60a5fa', point: '#facc15', input: '#38bdf8', output: '#fb923c', warn: '#f87171', ghost: '#94a3b8' };

const STYLE = `
.tr-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.tr-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.tr-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.tr-big { fill: var(--c-stage-text); font: 700 13px var(--font-body); }
.tr-warn { fill: #f87171; font: 700 10.5px var(--font-body); }
.tr-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.tr-frame { fill: none; stroke: var(--c-border); stroke-opacity: 0.6; }
.tr-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.3; }
.tr-zero { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.85; }
.tr-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.tr-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.tr-dash { fill: none; stroke-width: 1.6; stroke-dasharray: 5 3; }
.tr-dot { stroke: #0f172a; stroke-width: 1.5; }
.tr-region { opacity: 0.16; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

const PREFIX: Record<number, string> = { [-9]: 'n', [-6]: 'μ', [-3]: 'm', 0: '', 3: 'k' };

function digitsFor(scaled: number): number {
  return scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
}

/** Decimals for three significant digits, judged on the rounded value (so 9.9999 shows as "10,0", not "10,00"). */
function digitsAfterRounding(scaled: number): number {
  const d = digitsFor(scaled);
  const rounded = Math.round(scaled * 10 ** d) / 10 ** d;
  return digitsFor(rounded);
}

/** A value with an automatic SI prefix (n to k) and three significant digits (trailing zeros kept), split for a readout item. */
export function eng(value: number, unit: string): { value: string; unit: string } {
  if (!Number.isFinite(value)) return { value: '–', unit };
  const magnitude = Math.abs(value);
  if (magnitude === 0) return { value: '0', unit };
  let exp = Math.min(3, Math.max(-9, Math.floor(Math.log10(magnitude) / 3 + 1e-9) * 3));
  let scaled = magnitude / 10 ** exp;
  if (Math.round(scaled) >= 1000 && exp < 3) {
    exp += 3;
    scaled = magnitude / 10 ** exp;
  }
  return { value: `${value < 0 ? '−' : ''}${formatFixed(scaled, digitsAfterRounding(scaled))}`, unit: `${PREFIX[exp]}${unit}` };
}

/** Same as eng() but as one string, e.g. "2,00 mA". */
export function engText(value: number, unit: string): string {
  const e = eng(value, unit);
  return `${e.value} ${e.unit}`;
}

/** Three significant digits with a real minus sign and no unit, e.g. -77.37 -> "−77,4". */
export function sig3(value: number): string {
  const magnitude = Math.abs(value);
  return `${value < 0 ? '−' : ''}${formatFixed(magnitude, digitsAfterRounding(magnitude))}`;
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

export const REGION_NAME: Record<Region, string> = { cutoff: 'mati', active: 'aktif', saturation: 'jenuh' };
export const REGION_COLOR: Record<Region, string> = { cutoff: '#94a3b8', active: '#4ade80', saturation: '#f472b6' };

/**
 * Text with subscripts written as "_{...}", e.g. "V_{ce} = 8,00 V". Drawn with a halo so it stays readable over lines.
 */
export function rich(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start', fill?: string): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} tr-halo`, x, y, 'text-anchor': anchor };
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

export function drawFrame(layer: SVGElement, box: Box): void {
  layer.append(svgEl('rect', { class: 'tr-frame', x: box.x, y: box.y, width: box.width, height: box.height }));
}

/** Horizontal tick lines with labels on the left of the box (`zero` marks the line drawn stronger). */
export function yTicks(layer: SVGElement, box: Box, ticks: { y: number; label: string; zero?: boolean }[]): void {
  for (const t of ticks) {
    layer.append(svgEl('line', { class: t.zero ? 'tr-zero' : 'tr-tick', x1: box.x, x2: box.x + box.width, y1: t.y, y2: t.y }));
    rich(layer, 'tr-muted', box.x - 4, t.y + 3.5, t.label, 'end');
  }
}

/** Vertical tick lines with labels under the box (`dy` moves one label further down). */
export function xTicks(layer: SVGElement, box: Box, ticks: { x: number; label: string; zero?: boolean; dy?: number }[]): void {
  for (const t of ticks) {
    layer.append(svgEl('line', { class: t.zero ? 'tr-zero' : 'tr-tick', x1: t.x, x2: t.x, y1: box.y, y2: box.y + box.height }));
    rich(layer, 'tr-muted', t.x, box.y + box.height + 12 + (t.dy ?? 0), t.label, 'middle');
  }
}

/** Small current or flow arrow (filled) from (x0, y0) to (x1, y1). */
export function drawArrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string): void {
  const points = arrowPoints(x0, y0, x1, y1, 2);
  if (points) layer.append(svgEl('polygon', { fill: color, points }));
}

export function dot(layer: SVGElement, x: number, y: number, color: string, r = 4.5): void {
  layer.append(svgEl('circle', { class: 'tr-dot', cx: x.toFixed(1), cy: y.toFixed(1), r, fill: color }));
}

/** Rounds up to a "nice" axis maximum: 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8 or 10 times a power of ten. */
export function niceCeil(value: number): number {
  const p = 10 ** Math.floor(Math.log10(value));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= value * 0.999999) return m * p;
  return 10 * p;
}

export interface LoadLineOptions {
  supply: number; // V
  collectorResistor: number; // ohm
  /** Only the region and the operating point are used. */
  op: Pick<Operation, 'region' | 'collectorCurrent' | 'collectorVoltage' | 'saturationCurrent'>;
  /** beta * Ib, A: drawn as the horizontal "active" characteristic when given and positive. */
  wanted?: number;
  /** Collector-current swing (amplitude, A) drawn as a segment along the load line around the operating point. */
  swing?: number;
  /** Smaller layout: fewer labels. */
  compact?: boolean;
}

/**
 * Load-line plot Ic against Vce: the saturation strip (Vce below Vce(sat)), the cutoff band along Ic = 0, the active area,
 * the load line from (0, Vcc/Rc) to (Vcc, 0), the operating point with guides, and the region name of each area (the
 * current region highlighted).
 */
export function drawLoadLine(layer: SVGElement, box: Box, o: LoadLineOptions): void {
  const { supply, collectorResistor, op } = o;
  const iShort = supply / collectorResistor;
  const iMax = niceCeil(iShort * 1.08);
  const px = linear(0, supply, box.x, box.x + box.width);
  const py = linear(0, iMax, box.y + box.height, box.y);
  const bottom = box.y + box.height;
  // regions: saturation strip on the left (0 to Vce(sat)), cutoff band along the bottom
  const satX = px(SATURATION_VOLTAGE);
  layer.append(
    svgEl('rect', { class: 'tr-region', x: box.x, y: box.y, width: (satX - box.x).toFixed(1), height: box.height, fill: REGION_COLOR.saturation }),
    svgEl('rect', { class: 'tr-region', x: box.x, y: bottom - 5, width: box.width, height: 5, fill: REGION_COLOR.cutoff }),
  );
  drawFrame(layer, box);
  yTicks(layer, box, [
    { y: py(0), label: '0', zero: true },
    { y: py(iMax / 2), label: engText(iMax / 2, 'A') },
    { y: py(iMax), label: engText(iMax, 'A') },
  ]);
  xTicks(layer, box, [
    { x: px(0), label: '0', zero: true },
    { x: px(supply / 2), label: formatNumber(supply / 2, 1) },
    // nudged down when the operating point sits at Vce = Vcc, so the dot does not cover the label
    { x: px(supply), label: `${formatNumber(supply, 0)} V`, dy: op.collectorVoltage > 0.95 * supply ? 4 : 0 },
  ]);
  // load line
  layer.append(svgEl('line', { class: 'tr-curve', stroke: COLORS.load, x1: px(0), y1: py(iShort), x2: px(supply), y2: py(0) }));
  // beta Ib characteristic (horizontal, active region only)
  if (o.wanted !== undefined && o.wanted > 0) {
    if (o.wanted <= iMax) {
      layer.append(svgEl('line', { class: 'tr-dash', stroke: COLORS.base, x1: satX, x2: box.x + box.width, y1: py(o.wanted), y2: py(o.wanted) }));
      // label on the side away from where this line meets the load line: on the left (below the load line) when they meet
      // in the right half, otherwise on the right (where the load line is lower than this line)
      const meetsRight = supply - o.wanted * collectorResistor > supply / 2;
      const text = `β I_{b} = ${engText(o.wanted, 'A')}`;
      if (meetsRight) rich(layer, 'tr-muted', satX + 8, py(o.wanted) - 4, text, 'start', COLORS.base);
      else rich(layer, 'tr-muted', box.x + box.width - 4, py(o.wanted) - 4 < box.y + 10 ? py(o.wanted) + 12 : py(o.wanted) - 4, text, 'end', COLORS.base);
    } else {
      drawArrow(layer, box.x + box.width - 12, box.y + 14, box.x + box.width - 12, box.y + 2, COLORS.base);
      rich(layer, 'tr-muted', box.x + box.width - 22, box.y + 12, `β I_{b} = ${engText(o.wanted, 'A')} (di atas grafik)`, 'end', COLORS.base);
    }
  }
  // swing along the load line
  if (o.swing !== undefined && o.swing > 0) {
    const iHigh = Math.min(op.collectorCurrent + o.swing, op.saturationCurrent);
    const iLow = Math.max(op.collectorCurrent - o.swing, 0);
    const vAt = (i: number) => supply - i * collectorResistor;
    layer.append(svgEl('line', { stroke: COLORS.output, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.75, x1: px(vAt(iHigh)), y1: py(iHigh), x2: px(vAt(iLow)), y2: py(iLow) }));
  }
  // operating point
  const x = px(op.collectorVoltage);
  const y = py(op.collectorCurrent);
  layer.append(
    svgEl('line', { class: 'tr-guide', x1: x, x2: x, y1: y, y2: bottom }),
    svgEl('line', { class: 'tr-guide', x1: box.x, x2: x, y1: y, y2: y }),
  );
  dot(layer, x, y, COLORS.point, o.compact ? 4.5 : 5.5);
  // region names, the active one bold and colored
  const label = (region: Region, lx: number, ly: number, anchor: 'start' | 'middle' | 'end') => {
    const on = op.region === region;
    rich(layer, on ? 'tr-strong' : 'tr-muted', lx, ly, REGION_NAME[region], anchor, on ? REGION_COLOR[region] : undefined);
  };
  if (!o.compact) {
    label('saturation', satX + 4, box.y + 12, 'start');
    label('active', box.x + box.width * 0.62, box.y + box.height * 0.42, 'middle');
    label('cutoff', box.x + box.width * 0.27, bottom + 12, 'middle'); // under the axis, beside the band it names
  }
}
