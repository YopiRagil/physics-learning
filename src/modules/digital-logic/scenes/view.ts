// Shared drawing helpers for the digital-logic scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, wires colored
// by logic level, bit boxes, small number formatting (Indonesian decimals, real minus sign, three significant digits) and the
// Indonesian names of the transistor regions. Everything is positioned from plain numbers so no element can leave the stage.
import { formatFixed } from '../../../core/format';
import type { Bit, MosRegion } from '../../../core/physics/digital-logic';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export type Pt = [number, number];

export const COLORS = {
  /** Logic level 1 (high). */
  high: '#4ade80',
  /** Logic level 0 (low). */
  low: '#64748b',
  curve: '#facc15',
  point: '#f472b6',
  identity: '#94a3b8',
  margin: '#38bdf8',
  warn: '#f87171',
};

const STYLE = `
.dl-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.dl-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.dl-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.dl-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.dl-big { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
.dl-bit { font: 700 11px var(--font-body); }
.dl-warn { fill: #f87171; font: 700 10.5px var(--font-body); }
.dl-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.dl-frame { fill: none; stroke: var(--c-border); stroke-opacity: 0.6; }
.dl-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.3; }
.dl-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.dl-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.dl-wire { fill: none; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.dl-gate { fill: rgba(148, 163, 184, 0.14); stroke: #e2e8f0; stroke-width: 2.2; stroke-linejoin: round; }
.dl-part { fill: none; stroke: #e2e8f0; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
.dl-box { fill: rgba(148, 163, 184, 0.12); stroke: #e2e8f0; stroke-width: 1.6; }
.dl-dot { stroke: #0f172a; stroke-width: 1.5; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

export function levelColor(bit: Bit): string {
  return bit === 1 ? COLORS.high : COLORS.low;
}

/** Text color for a bit value: the wire color for 1, a lighter grey for 0 so it stays readable on the dark stage. */
export function levelTextColor(bit: Bit): string {
  return bit === 1 ? COLORS.high : '#cbd5e1';
}

/**
 * Text with subscripts written as "_{...}", e.g. "C_{in} = 0". Drawn with a halo so it stays readable over lines.
 */
export function rich(
  layer: SVGElement,
  cls: string,
  x: number,
  y: number,
  content: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
  fill?: string,
): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} dl-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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
  return points.map(([x, y]) => `${px(x)},${px(y)}`).join(' ');
}

/** Wire colored by its logic level. */
export function drawWire(layer: SVGElement, points: Pt[], bit: Bit): void {
  layer.append(svgEl('polyline', { class: 'dl-wire', stroke: levelColor(bit), points: pointsAttr(points) }));
}

/** Small square showing one bit (filled with the level color), centered at (x, y). */
export function drawBit(layer: SVGElement, x: number, y: number, bit: Bit, size = 16): void {
  layer.append(
    svgEl('rect', {
      x: px(x - size / 2),
      y: px(y - size / 2),
      width: size,
      height: size,
      rx: 3,
      fill: levelColor(bit),
      'fill-opacity': bit === 1 ? 0.9 : 0.35,
      stroke: levelColor(bit),
      'stroke-width': 1.2,
    }),
    svgEl('text', { class: 'dl-bit', x: px(x), y: px(y + 4), 'text-anchor': 'middle', fill: bit === 1 ? '#0f172a' : '#e2e8f0' }, String(bit)),
  );
}

export function dot(layer: SVGElement, x: number, y: number, color: string, r = 4.5): void {
  layer.append(svgEl('circle', { class: 'dl-dot', cx: px(x), cy: px(y), r, fill: color }));
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Three significant digits for a positive value from 0.1 to 999, e.g. 3.24 -> "3,24", 0.1 -> "0,100", 250 -> "250". */
export function sig3(value: number): string {
  const digits = (v: number) => (v >= 100 ? 0 : v >= 10 ? 1 : v >= 1 ? 2 : 3);
  const d = digits(value);
  // judge the decimals again on the rounded value, so 9.9999 shows as "10,0"
  return formatFixed(value, digits(Math.round(value * 10 ** d) / 10 ** d));
}

/** Bits (least significant first) as a string with the most significant bit on the left, e.g. [1, 0, 0, 0] -> "0001". */
export function bitString(bits: readonly Bit[]): string {
  return [...bits].reverse().join('');
}

export const REGION_NAME: Record<MosRegion, string> = { cutoff: 'putus', linear: 'linear', saturation: 'jenuh' };
export const REGION_COLOR: Record<MosRegion, string> = { cutoff: '#94a3b8', linear: '#4ade80', saturation: '#fb923c' };
