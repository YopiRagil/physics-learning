// Shared drawing helpers for the inductor scenes (SVG, viewBox 0 0 400 300): engineering-unit formatting, text and a small
// static graph. The solid parts of the pictures are in solids.ts.
import { formatFixed, formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = { current: '#fbbf24', voltage: '#38bdf8', emf: '#f472b6', coil: '#f59e0b', plus: '#f87171', minus: '#60a5fa' };

const STYLE = `
.in-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.in-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.in-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.in-big { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
.in-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.in-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.in-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.in-now { stroke: var(--c-stage-text); stroke-width: 1.2; fill: none; }
.in-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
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
