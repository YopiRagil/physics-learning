// Shared drawing helpers for the capacitor scenes (SVG, viewBox 0 0 400 300): engineering-unit formatting, charge marks,
// dots that travel along a wire path in space and a small graph. The solid parts are in solids.ts.
import { formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';

export const COLORS = { plus: '#f87171', minus: '#60a5fa', voltage: '#38bdf8', current: '#fbbf24' };

const STYLE = `
.cp-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.cp-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.cp-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.cp-big { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
.cp-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.cp-sign { fill: #0b1220; font: 700 9px var(--font-body); }
.cp-sign.cp-halo { stroke: none; }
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

/** Number of charge marks (1 to `limit`) for a charge in coulombs, on a logarithmic scale from `low` (about 1 mark) to `high` (`limit` marks). */
export function markCount(charge: number, low: number, high: number, limit: number): number {
  const fraction = (Math.log10(charge) - Math.log10(low)) / (Math.log10(high) - Math.log10(low));
  return Math.min(limit, Math.max(1, Math.round(1 + fraction * (limit - 1))));
}

/** Distance between neighbouring dots along a wire, px. */
const DOT_SPACING = 26;

export interface Flow {
  /** Sets the route of the dots (an open path). Keeps the phase. */
  setPath(points: Vec3[]): void;
  /** Signed speed along the path direction, px/s. Zero hides the dots. */
  setSpeed(speed: number): void;
  /** Moves the dots by dt seconds at the current speed. */
  advance(dt: number): void;
  /** Puts the dots back at their start positions. */
  reset(): void;
  draw(view: View3d): void;
}

/** Evenly spaced dots that move along a path in space and wrap around at its end. */
export function createFlow(): Flow {
  let points: Vec3[] = [];
  let cumulative: number[] = [0];
  let phase = 0; // 0..1 of the path length
  let speed = 0;
  const total = () => cumulative[cumulative.length - 1];

  function pointAt(distance: number): Vec3 {
    let i = 1;
    while (i < cumulative.length - 1 && cumulative[i] < distance) i += 1;
    const f = (distance - cumulative[i - 1]) / (cumulative[i] - cumulative[i - 1] || 1);
    const [a, b] = [points[i - 1], points[i]];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }

  return {
    setPath(next) {
      points = next;
      cumulative = [0];
      for (let i = 1; i < points.length; i += 1) {
        const [a, b] = [points[i - 1], points[i]];
        cumulative.push(cumulative[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
      }
    },
    setSpeed(next) {
      speed = next;
    },
    advance(dt) {
      if (speed !== 0) phase = (((phase + (speed * dt) / total()) % 1) + 1) % 1;
    },
    reset() {
      phase = 0;
    },
    draw(view) {
      if (speed === 0) return;
      const count = Math.max(1, Math.round(total() / DOT_SPACING));
      for (let i = 0; i < count; i += 1) view.ball(pointAt(((phase + i / count) % 1) * total()), 3.2, COLORS.current, { bias: 3 });
    },
  };
}

/** Charge marks (balls with their sign) evenly spread along x on the front edge of a plate. */
export function chargeRow(view: View3d, x0: number, length: number, y: number, z: number, count: number, positive: boolean): void {
  for (let i = 0; i < count; i += 1) {
    const at: Vec3 = [x0 + (length * (i + 0.5)) / count, y, z];
    view.ball(at, 4.2, positive ? COLORS.plus : COLORS.minus, { bias: 200 });
    view.label(at, 'cp-sign', positive ? '+' : '−', { dy: 3.2 });
  }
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
