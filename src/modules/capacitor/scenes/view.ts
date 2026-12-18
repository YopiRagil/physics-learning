// Shared drawing helpers for the capacitor scenes (SVG, viewBox 0 0 400 300): engineering-unit formatting, charge marks,
// a battery symbol, wires, a resistor zigzag, dots that travel along a wire path and a small graph. Everything is
// positioned from plain numbers so no element can leave the stage.
import { formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export type Pt = [number, number];

export const COLORS = { plus: '#f87171', minus: '#60a5fa', voltage: '#38bdf8', current: '#fbbf24', field: '#facc15' };

const STYLE = `
.cp-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.cp-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.cp-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.cp-big { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
.cp-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.cp-wire { fill: none; stroke: #94a3b8; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.cp-resistor { fill: none; stroke: #fb923c; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.cp-switch { fill: none; stroke: #e2e8f0; stroke-width: 3; stroke-linecap: round; }
.cp-pivot { fill: #94a3b8; }
.cp-dot { fill: #fbbf24; stroke: #1e293b; stroke-width: 0.8; }
.cp-batt { stroke: #e2e8f0; stroke-linecap: round; }
.cp-plate { fill: #e2e8f0; stroke: #94a3b8; stroke-width: 1; }
.cp-cap { stroke: #e2e8f0; stroke-width: 4; stroke-linecap: round; }
.cp-slab { stroke: #e2e8f0; stroke-width: 1.2; }
.cp-field { stroke: #facc15; stroke-width: 1.4; fill: none; }
.cp-field-head { fill: #facc15; }
.cp-sign { stroke: #0b1220; stroke-width: 1.4; stroke-linecap: round; }
.cp-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.cp-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.cp-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.cp-ghost { fill: none; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.55; }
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

/** Digits after the decimal comma that keep about three significant digits for a scaled value. */
function digitsFor(scaled: number): number {
  return scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
}

/** A value with an automatic SI prefix (p, n, μ, m, k, M) and about three significant digits, split for a readout item. */
export function eng(value: number, unit: string): { value: string; unit: string } {
  if (!Number.isFinite(value)) return { value: '–', unit };
  const magnitude = Math.abs(value);
  if (magnitude === 0) return { value: '0', unit };
  let { exp, factor, prefix } = engScale(magnitude);
  if (Math.round((magnitude / factor) * 10 ** digitsFor(magnitude / factor)) / 10 ** digitsFor(magnitude / factor) >= 1000 && exp < MAX_EXP) {
    exp += 3;
    factor = 10 ** exp;
    prefix = PREFIX[exp];
  }
  const scaled = magnitude / factor;
  const text = formatNumber(scaled, digitsFor(scaled));
  return { value: `${value < 0 ? '−' : ''}${text}`, unit: `${prefix}${unit}` };
}

/** Same as eng() but as one string, e.g. "88,5 pF". */
export function engText(value: number, unit: string): string {
  const e = eng(value, unit);
  return `${e.value} ${e.unit}`;
}

/** Number with about three significant digits and no trailing zeros; real minus sign. */
export function num(value: number): string {
  const a = Math.abs(value);
  if (!Number.isFinite(value)) return '–';
  if (a < 1e-9) return '0';
  return formatNumber(value, digitsFor(a)).replace('-', '−');
}

export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start'): SVGTextElement {
  const text = svgEl('text', { class: `${cls} cp-halo`, x, y, 'text-anchor': anchor }, content);
  layer.append(text);
  return text;
}

function pointsAttr(points: Pt[]): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** A wire (grey polyline) through the given points. */
export function drawWire(layer: SVGElement, points: Pt[]): SVGPolylineElement {
  const line = svgEl('polyline', { class: 'cp-wire', points: pointsAttr(points) });
  layer.append(line);
  return line;
}

/** Resistor symbol from a to b (horizontal): straight leads and a zigzag in between. Includes both end points. */
export function zigzag(a: Pt, b: Pt, amplitude = 7, teeth = 5, lead = 9): Pt[] {
  const length = b[0] - a[0];
  const span = length - 2 * lead;
  const points: Pt[] = [a, [a[0] + lead, a[1]]];
  for (let i = 0; i < teeth; i += 1) {
    for (const k of [0.25, 0.75]) {
      points.push([a[0] + lead + (span * (i + k)) / teeth, a[1] + (k < 0.5 ? amplitude : -amplitude)]);
    }
  }
  points.push([b[0] - lead, b[1]], b);
  return points;
}

export function drawResistor(layer: SVGElement, points: Pt[]): SVGPolylineElement {
  const line = svgEl('polyline', { class: 'cp-resistor', points: pointsAttr(points) });
  layer.append(line);
  return line;
}

/** Joins point lists into one path, dropping consecutive duplicates. */
export function chain(...parts: Pt[][]): Pt[] {
  const out: Pt[] = [];
  for (const part of parts) {
    for (const pt of part) {
      const last = out[out.length - 1];
      if (!last || Math.hypot(pt[0] - last[0], pt[1] - last[1]) > 0.01) out.push(pt);
    }
  }
  return out;
}

/** Half the distance between a battery's two plates: the wire is open between y - BAT and y + BAT. */
export const BAT = 8;

/** A battery symbol on a vertical wire centered at (x, y), + plate (long) on top, with the + and − signs on the right. */
export function drawBattery(layer: SVGElement, x: number, y: number): SVGGElement {
  const group = svgEl('g');
  group.append(
    svgEl('line', { class: 'cp-batt', x1: x - 15, x2: x + 15, y1: y - BAT, y2: y - BAT, 'stroke-width': 2.5 }),
    svgEl('line', { class: 'cp-batt', x1: x - 8, x2: x + 8, y1: y + BAT, y2: y + BAT, 'stroke-width': 4.5 }),
    svgEl('text', { class: 'cp-strong', x: x + 20, y: y - BAT + 4.5, 'text-anchor': 'middle', style: `fill:${COLORS.plus}` }, '+'),
    svgEl('text', { class: 'cp-strong', x: x + 20, y: y + BAT + 4, 'text-anchor': 'middle', style: `fill:${COLORS.minus}` }, '−'),
  );
  layer.append(group);
  return group;
}

const MARK_RADIUS = 4.2;

/** A charge mark: a filled circle with a + or − drawn inside, centered at (cx, cy). */
export function drawChargeMark(layer: SVGElement, cx: number, cy: number, positive: boolean): SVGGElement {
  const group = svgEl('g');
  const r = MARK_RADIUS - 1.6;
  let d = `M ${cx - r} ${cy} L ${cx + r} ${cy}`;
  if (positive) d += ` M ${cx} ${cy - r} L ${cx} ${cy + r}`;
  group.append(
    svgEl('circle', { cx, cy, r: MARK_RADIUS, fill: positive ? COLORS.plus : COLORS.minus }),
    svgEl('path', { class: 'cp-sign', d }),
  );
  layer.append(group);
  return group;
}

/** Number of charge marks (1 to `limit`) for a charge in coulombs, on a logarithmic scale from `low` (about 1 mark) to `high` (`limit` marks). */
export function markCount(charge: number, low: number, high: number, limit: number): number {
  const fraction = (Math.log10(charge) - Math.log10(low)) / (Math.log10(high) - Math.log10(low));
  return Math.min(limit, Math.max(1, Math.round(1 + fraction * (limit - 1))));
}

/** Distance between neighbouring dots along a wire, px. */
const DOT_SPACING = 26;

export interface Flow {
  /** Sets the route of the dots (an open path). Keeps the phase. */
  setPath(points: Pt[]): void;
  /** Signed speed along the path direction, px/s. Zero hides the dots. */
  setSpeed(speed: number): void;
  /** Moves the dots by dt seconds at the current speed. */
  advance(dt: number): void;
  /** Puts the dots back at their start positions. */
  reset(): void;
}

/** Evenly spaced dots that move along a polyline and wrap around at its end. */
export function createFlow(parent: SVGElement): Flow {
  const group = svgEl('g');
  parent.append(group);
  const dots: SVGCircleElement[] = [];
  let points: Pt[] = [];
  let cumulative: number[] = [0];
  let length = 0;
  let count = 0;
  let phase = 0; // 0..1 of the path length
  let speed = 0;

  function pointAt(distance: number): Pt {
    let i = 1;
    while (i < cumulative.length - 1 && cumulative[i] < distance) i += 1;
    const span = cumulative[i] - cumulative[i - 1] || 1;
    const f = (distance - cumulative[i - 1]) / span;
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * f, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * f];
  }

  function place(): void {
    for (let i = 0; i < count; i += 1) {
      const [x, y] = pointAt(((phase + i / count) % 1) * length);
      dots[i].setAttribute('cx', x.toFixed(1));
      dots[i].setAttribute('cy', y.toFixed(1));
    }
  }

  return {
    setPath(next) {
      points = next;
      cumulative = [0];
      for (let i = 1; i < points.length; i += 1) {
        cumulative.push(cumulative[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
      }
      length = cumulative[cumulative.length - 1];
      count = length < 2 ? 0 : Math.max(1, Math.round(length / DOT_SPACING));
      while (dots.length < count) {
        const dot = svgEl('circle', { class: 'cp-dot', r: 3.2 });
        group.append(dot);
        dots.push(dot);
      }
      while (dots.length > count) dots.pop()?.remove();
      place();
    },
    setSpeed(next) {
      speed = next;
      group.setAttribute('visibility', speed === 0 ? 'hidden' : 'visible');
    },
    advance(dt) {
      if (speed === 0 || count === 0) return;
      phase = (((phase + (speed * dt) / length) % 1) + 1) % 1;
      place();
    },
    reset() {
      phase = 0;
      place();
    },
  };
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
  /** Sets the top of the vertical axis (the axis runs from 0) and the labels of its three ticks (0, middle, top). */
  setScale(max: number, labels: [string, string, string]): void;
  /** Dashed full curve (the prediction), as (u, value) points. */
  setGhost(points: [number, number][]): void;
  /** Solid curve (what has happened so far). */
  setSolid(points: [number, number][]): void;
  /** Dot at the present moment. */
  setDot(u: number, value: number): void;
}

/** A box with three horizontal ticks and one curve (dashed full curve, solid curve so far, dot now). Time is a fraction u of the run. */
export function createGraph(svg: SVGSVGElement, spec: GraphSpec, color: string, title: SVGElement): Graph {
  let max = 1;
  const px = (u: number): number => spec.x + u * spec.width;
  const py = (value: number): number => spec.y + spec.height - (value / max) * spec.height;
  const ticks = svgEl('g');
  const ghost = svgEl('polyline', { class: 'cp-ghost', stroke: color });
  const solid = svgEl('polyline', { class: 'cp-curve', stroke: color });
  const dot = svgEl('circle', { r: 4.5, fill: color, stroke: '#0f172a', 'stroke-width': 1.5 });
  svg.append(
    svgEl('rect', { x: spec.x, y: spec.y, width: spec.width, height: spec.height, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }),
    ticks,
    ghost,
    solid,
    dot,
    title,
  );
  const attr = (points: [number, number][]): string => points.map(([u, v]) => `${px(u).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
  return {
    px,
    setScale(newMax, labels) {
      max = newMax;
      ticks.replaceChildren();
      [0, 0.5, 1].forEach((f, i) => {
        const y = py(f * max);
        ticks.append(
          svgEl('line', { class: 'cp-tick', x1: spec.x, y1: y, x2: spec.x + spec.width, y2: y, 'stroke-opacity': f === 0 ? 0.9 : 0.3 }),
          svgEl('text', { class: 'cp-muted', x: spec.x - 4, y: y + 3.5, 'text-anchor': 'end' }, labels[i]),
        );
      });
    },
    setGhost: (points) => ghost.setAttribute('points', attr(points)),
    setSolid: (points) => solid.setAttribute('points', attr(points)),
    setDot(u, value) {
      dot.setAttribute('cx', px(u).toFixed(1));
      dot.setAttribute('cy', py(value).toFixed(1));
    },
  };
}

/** Evenly spaced samples of f over u in [0, uMax] (inclusive), including exactly uMax. */
export function sample(f: (u: number) => number, uMax: number, count = 100): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= count; i += 1) {
    const u = (uMax * i) / count;
    points.push([u, f(u)]);
  }
  return points;
}

/** Real seconds a full run takes; the simulated time is stretched or squeezed to fit, and the screen says so. */
export const REAL_SECONDS = 12;

/** One sentence telling the learner how the simulated time relates to real time (empty when they are about equal). */
export function rateNote(rate: number): string {
  if (Math.abs(rate - 1) < 0.05) return '';
  const factor = rate < 1 ? 1 / rate : rate;
  const digits = factor >= 10 ? 0 : 1;
  return `Waktu pada layar berjalan ${formatNumber(factor, digits)} kali lebih ${rate < 1 ? 'lambat' : 'cepat'} dari waktu sebenarnya supaya gerakannya mudah diikuti.`;
}
