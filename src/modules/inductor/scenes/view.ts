// Shared drawing helpers for the inductor scenes (SVG, viewBox 0 0 400 300): engineering-unit formatting, text, wires, a
// battery, a resistor zigzag, a coil symbol and a small static graph. Everything is positioned from plain numbers so no
// element can leave the stage.
import { formatFixed, formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export type Pt = [number, number];

export const COLORS = { current: '#fbbf24', voltage: '#38bdf8', emf: '#f472b6', plus: '#f87171', minus: '#60a5fa' };

const STYLE = `
.in-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.in-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.in-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.in-big { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
.in-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.in-wire { fill: none; stroke: #94a3b8; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.in-resistor { fill: none; stroke: #fb923c; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.in-coil { fill: none; stroke: #f59e0b; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.in-switch { fill: none; stroke: #e2e8f0; stroke-width: 3; stroke-linecap: round; }
.in-pivot { fill: #94a3b8; }
.in-batt { stroke: #e2e8f0; stroke-linecap: round; }
.in-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.in-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.in-now { stroke: var(--c-stage-text); stroke-width: 1.2; fill: none; }
.in-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.in-loop-front { fill: none; stroke: #f59e0b; stroke-width: 1.4; }
.in-loop-back { fill: none; stroke: #b45309; stroke-width: 1; opacity: 0.6; }
.in-dim { stroke: var(--c-stage-muted); stroke-width: 1; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

const MIN_EXP = -12;
const MAX_EXP = 6;
const PREFIX: Record<number, string> = { [-12]: 'p', [-9]: 'n', [-6]: 'μ', [-3]: 'm', 0: '', 3: 'k', 6: 'M' };

/** Power-of-1000 prefix for a magnitude (pico to mega): the exponent, the divisor and the prefix letter. */
export function engScale(magnitude: number): { exp: number; factor: number; prefix: string } {
  let exp = MIN_EXP;
  if (magnitude > 0) exp = Math.min(MAX_EXP, Math.max(MIN_EXP, Math.floor(Math.log10(magnitude) / 3 + 1e-9) * 3));
  return { exp, factor: 10 ** exp, prefix: PREFIX[exp] };
}

/** Digits after the decimal comma that keep three significant digits for a scaled value. */
function digitsFor(scaled: number): number {
  return scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
}

/** Digits for a scaled magnitude, judged after rounding so 9.996 gives "10,0" and 99.96 gives "100", not "10,00" or "100,0". */
function roundedDigits(scaled: number): number {
  const digits = digitsFor(scaled);
  return digitsFor(Number(scaled.toFixed(digits)));
}

/** A value with an automatic SI prefix (p, n, μ, m, k, M) and three significant digits, split for a readout item. */
export function eng(value: number, unit: string): { value: string; unit: string } {
  if (!Number.isFinite(value)) return { value: '–', unit };
  const magnitude = Math.abs(value);
  if (magnitude < 1e-15) return { value: '0', unit };
  let { exp, factor, prefix } = engScale(magnitude);
  // 999.6 rounds to "1000": move to the next prefix ("1,00 k")
  if (Number((magnitude / factor).toFixed(roundedDigits(magnitude / factor))) >= 1000 && exp < MAX_EXP) {
    exp += 3;
    factor = 10 ** exp;
    prefix = PREFIX[exp];
  }
  const scaled = magnitude / factor;
  // fixed decimals keep three significant digits, e.g. "10,0 ms" and "1,20 A"
  return { value: `${value < 0 ? '−' : ''}${formatFixed(scaled, roundedDigits(scaled))}`, unit: `${prefix}${unit}` };
}

/** Same as eng() but as one string, e.g. "987 μH". */
export function engText(value: number, unit: string): string {
  const e = eng(value, unit);
  return `${e.value} ${e.unit}`;
}

export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start'): SVGTextElement {
  const text = svgEl('text', { class: `${cls} in-halo`, x, y, 'text-anchor': anchor }, content);
  layer.append(text);
  return text;
}

function pointsAttr(points: Pt[]): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** A wire (grey polyline) through the given points. */
export function drawWire(layer: SVGElement, points: Pt[]): SVGPolylineElement {
  const line = svgEl('polyline', { class: 'in-wire', points: pointsAttr(points) });
  layer.append(line);
  return line;
}

/** Resistor symbol from a to b (horizontal): straight leads and a zigzag in between. */
export function drawResistor(layer: SVGElement, a: Pt, b: Pt, amplitude = 7, teeth = 5, lead = 9): void {
  const span = b[0] - a[0] - 2 * lead;
  const points: Pt[] = [a, [a[0] + lead, a[1]]];
  for (let i = 0; i < teeth; i += 1) {
    for (const k of [0.25, 0.75]) points.push([a[0] + lead + (span * (i + k)) / teeth, a[1] + (k < 0.5 ? amplitude : -amplitude)]);
  }
  points.push([b[0] - lead, b[1]], b);
  layer.append(svgEl('polyline', { class: 'in-resistor', points: pointsAttr(points) }));
}

/** Coil symbol (half-circle bumps) on a vertical wire from (x, y0) down to (x, y1), bumps to the right. */
export function drawCoilVertical(layer: SVGElement, x: number, y0: number, y1: number, bumps = 4): void {
  const r = (y1 - y0) / (2 * bumps);
  let d = `M ${x} ${y0}`;
  for (let i = 0; i < bumps; i += 1) d += ` a ${r} ${r} 0 0 1 0 ${2 * r}`;
  layer.append(svgEl('path', { class: 'in-coil', d }));
}

/** Coil symbol (half-circle bumps) on a horizontal wire from (x0, y) to (x1, y), bumps upward. */
export function drawCoilHorizontal(layer: SVGElement, x0: number, x1: number, y: number, bumps = 4): void {
  const r = (x1 - x0) / (2 * bumps);
  let d = `M ${x0} ${y}`;
  for (let i = 0; i < bumps; i += 1) d += ` a ${r} ${r} 0 0 1 ${2 * r} 0`;
  layer.append(svgEl('path', { class: 'in-coil', d }));
}

/** Half the distance between a battery's two plates: the wire is open between y - BAT and y + BAT. */
export const BAT = 8;

/** A battery symbol on a vertical wire centered at (x, y), + plate (long) on top, with the + and − signs on the right. */
export function drawBattery(layer: SVGElement, x: number, y: number): void {
  layer.append(
    svgEl('line', { class: 'in-batt', x1: x - 15, x2: x + 15, y1: y - BAT, y2: y - BAT, 'stroke-width': 2.5 }),
    svgEl('line', { class: 'in-batt', x1: x - 8, x2: x + 8, y1: y + BAT, y2: y + BAT, 'stroke-width': 4.5 }),
    svgEl('text', { class: 'in-strong', x: x + 20, y: y - BAT + 4.5, 'text-anchor': 'middle', style: `fill:${COLORS.plus}` }, '+'),
    svgEl('text', { class: 'in-strong', x: x + 20, y: y + BAT + 4, 'text-anchor': 'middle', style: `fill:${COLORS.minus}` }, '−'),
  );
}

export interface GraphSpec {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Graph {
  /** Pixel x of a fraction u (0..1) of the time axis. */
  px(u: number): number;
  /** Pixel y of a value on the vertical axis. */
  py(value: number): number;
  /** Sets the top of the vertical axis (the axis runs from 0) and the labels of its three ticks (0, middle, top). */
  setScale(max: number, labels: [string, string, string]): void;
  /** The curve, as (u, value) points. */
  setCurve(points: [number, number][]): void;
  /** Dot at the chosen moment; hidden when u is null. */
  setDot(u: number | null, value: number): void;
}

/** A box with three horizontal ticks, one curve and one dot. Time is a fraction u of the axis. */
export function createGraph(svg: SVGElement, spec: GraphSpec, color: string, title: SVGElement): Graph {
  let max = 1;
  const px = (u: number): number => spec.x + u * spec.width;
  const py = (value: number): number => spec.y + spec.height - (value / max) * spec.height;
  const ticks = svgEl('g');
  const curve = svgEl('polyline', { class: 'in-curve', stroke: color });
  const dot = svgEl('circle', { r: 4.5, fill: color, stroke: '#0f172a', 'stroke-width': 1.5 });
  svg.append(
    svgEl('rect', { x: spec.x, y: spec.y, width: spec.width, height: spec.height, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }),
    ticks,
    curve,
    dot,
    title,
  );
  return {
    px,
    py,
    setScale(newMax, labels) {
      max = newMax;
      ticks.replaceChildren();
      [0, 0.5, 1].forEach((f, i) => {
        const y = py(f * max);
        ticks.append(
          svgEl('line', { class: 'in-tick', x1: spec.x, y1: y, x2: spec.x + spec.width, y2: y, 'stroke-opacity': f === 0 ? 0.9 : 0.3 }),
          svgEl('text', { class: 'in-muted', x: spec.x - 4, y: y + 3.5, 'text-anchor': 'end' }, labels[i]),
        );
      });
    },
    setCurve(points) {
      curve.setAttribute('points', points.map(([u, v]) => `${px(u).toFixed(1)},${py(v).toFixed(1)}`).join(' '));
    },
    setDot(u, value) {
      dot.setAttribute('visibility', u === null ? 'hidden' : 'visible');
      if (u === null) return;
      dot.setAttribute('cx', px(u).toFixed(1));
      dot.setAttribute('cy', py(value).toFixed(1));
    },
  };
}

/** Evenly spaced samples of f over u in [0, 1] (inclusive). */
export function sample(f: (u: number) => number, count = 120): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= count; i += 1) points.push([i / count, f(i / count)]);
  return points;
}

/** Number with about three significant digits and no trailing zeros, for axis labels. */
export function axisNum(value: number): string {
  const a = Math.abs(value);
  if (a < 1e-12) return '0';
  return formatNumber(value, roundedDigits(a));
}
