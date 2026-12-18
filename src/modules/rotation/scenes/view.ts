// Shared drawing helpers for the rotation scenes (SVG, viewBox 0 0 400 300): small graphs against time and a rotating
// body (ring, disc, sphere or rod seen along its axis) whose turn angle comes from the physics, never from the frame rate.
// Everything is positioned from plain numbers so no element can leave the stage.
import { formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Shape } from '../../../core/physics/rotation';

/** left/right: the two sides of the seesaw; the rest: one color per shape (and the frictionless slider). */
export const COLORS = {
  left: '#38bdf8',
  right: '#fb923c',
  omega: '#38bdf8',
  cincin: '#a78bfa',
  silinder: '#fb923c',
  bola: '#38bdf8',
  batang: '#4ade80',
  meluncur: '#94a3b8',
};

const STYLE = `
.ro-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.ro-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.ro-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ro-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ro-ground { stroke: var(--c-ground); stroke-width: 3; }
.ro-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.ro-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.ro-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.ro-ghost { fill: none; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.55; }
.ro-plank { fill: var(--c-ground); stroke: var(--c-stage-muted); stroke-width: 1; }
.ro-outline { stroke: #0f172a; stroke-width: 1.5; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Smallest "nice" step (1, 2 or 5 times a power of ten) that gives at most `maxTicks` ticks over `span`. */
export function niceStep(span: number, maxTicks = 5): number {
  const raw = span / maxTicks;
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const factor of [1, 2, 5, 10]) if (factor * power >= raw) return factor * power;
  return 10 * power;
}

/** Range covering all values, padded and rounded outward to the nice step (never below zero if no value is). */
export function niceRange(values: number[], minSpan: number): { lo: number; hi: number; step: number } {
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  const nonNegative = lo >= 0;
  if (hi - lo < minSpan) {
    const mid = (lo + hi) / 2;
    lo = mid - minSpan / 2;
    hi = mid + minSpan / 2;
  }
  const pad = (hi - lo) * 0.06;
  lo -= pad;
  hi += pad;
  if (nonNegative) lo = Math.max(lo, 0);
  const step = niceStep(hi - lo);
  return { lo: Math.floor(lo / step + 1e-9) * step, hi: Math.ceil(hi / step - 1e-9) * step, step };
}

/** Decimals needed to print multiples of `step` exactly (0 for steps of 1 or more). */
export function decimalsFor(step: number): number {
  return Math.min(4, Math.max(0, -Math.floor(Math.log10(step) + 1e-9)));
}

export interface GraphSpec {
  x: number;
  y: number;
  width: number;
  height: number;
  yLabel: string;
}

export interface Curve {
  /** Dashed full curve (the prediction). */
  setGhost(points: [number, number][]): void;
  /** Solid curve (what has happened so far). */
  setSolid(points: [number, number][]): void;
  /** Dot at the present moment. */
  setDot(t: number, value: number): void;
}

export interface Graph {
  setXMax(max: number): void;
  setYRange(lo: number, hi: number, step: number): void;
  addCurve(color: string): Curve;
}

function pointsAttr(points: [number, number][], px: (t: number) => number, py: (v: number) => number): string {
  return points.map(([t, v]) => `${px(t).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
}

/** Axes with nice y ticks and a time axis; curves are added with addCurve(). The title and time labels sit outside the box. */
export function createGraph(svg: SVGSVGElement, spec: GraphSpec): Graph {
  let lo = 0;
  let hi = 1;
  let xMax = 1;
  const group = svgEl('g');
  const ticks = svgEl('g');
  const curves = svgEl('g');
  const midLabel = svgEl('text', { class: 'ro-muted', x: spec.x + spec.width / 2, y: spec.y + spec.height + 13, 'text-anchor': 'middle' });
  const endLabel = svgEl('text', { class: 'ro-muted', x: spec.x + spec.width, y: spec.y + spec.height + 13, 'text-anchor': 'end' });
  const px = (t: number): number => spec.x + (t / xMax) * spec.width;
  const py = (v: number): number => spec.y + spec.height - ((v - lo) / (hi - lo)) * spec.height;
  group.append(
    svgEl('rect', { x: spec.x, y: spec.y, width: spec.width, height: spec.height, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }),
    ticks,
    curves,
    svgEl('text', { class: 'ro-strong', x: spec.x, y: spec.y - 5 }, spec.yLabel),
    svgEl('text', { class: 'ro-muted', x: spec.x, y: spec.y + spec.height + 13 }, '0'),
    midLabel,
    endLabel,
    svgEl('text', { class: 'ro-muted', x: spec.x + spec.width / 2, y: spec.y + spec.height + 25, 'text-anchor': 'middle' }, 't (s)'),
  );
  svg.append(group);
  return {
    setXMax(max) {
      xMax = max;
      midLabel.textContent = formatNumber(max / 2, 2);
      endLabel.textContent = formatNumber(max, 2);
    },
    setYRange(newLo, newHi, step) {
      lo = newLo;
      hi = newHi;
      ticks.replaceChildren();
      const digits = decimalsFor(step);
      const first = Math.ceil(lo / step - 1e-9);
      const last = Math.floor(hi / step + 1e-9);
      for (let i = first; i <= last; i += 1) {
        const value = i * step;
        const y = py(value);
        ticks.append(
          svgEl('line', { class: 'ro-tick', x1: spec.x, y1: y, x2: spec.x + spec.width, y2: y, 'stroke-opacity': Math.abs(value) < 1e-12 ? 0.9 : 0.3 }),
          svgEl('text', { class: 'ro-muted', x: spec.x - 4, y: y + 3.5, 'text-anchor': 'end' }, formatNumber(value, digits)),
        );
      }
    },
    addCurve(color) {
      const ghost = svgEl('polyline', { class: 'ro-ghost', stroke: color });
      const solid = svgEl('polyline', { class: 'ro-curve', stroke: color });
      const dot = svgEl('circle', { r: 4.5, fill: color, stroke: '#0f172a', 'stroke-width': 1.5 });
      curves.append(ghost, solid, dot);
      return {
        setGhost: (points) => ghost.setAttribute('points', pointsAttr(points, px, py)),
        setSolid: (points) => solid.setAttribute('points', pointsAttr(points, px, py)),
        setDot(t, value) {
          dot.setAttribute('cx', px(t).toFixed(1));
          dot.setAttribute('cy', py(value).toFixed(1));
        },
      };
    },
  };
}

/** Evenly spaced samples of f over [0, tMax] (inclusive), including exactly tMax. */
export function sample(f: (t: number) => number, tMax: number, count = 80): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= count; i += 1) {
    const t = (tMax * i) / count;
    points.push([t, f(t)]);
  }
  return points;
}

/** Longest a run may last in real seconds; longer simulated runs are squeezed to fit, and the screen says so. */
export const MAX_REAL_SECONDS = 12;

/** The simulated time of a run is stretched or squeezed so that it lasts between `minReal` and MAX_REAL_SECONDS real seconds. */
export function playbackRate(simSeconds: number, minReal: number): number {
  const real = Math.min(MAX_REAL_SECONDS, Math.max(minReal, simSeconds));
  return simSeconds / real;
}

/** One sentence telling the learner how the simulated time relates to real time (empty when they are about equal). */
export function rateNote(rate: number): string {
  if (Math.abs(rate - 1) < 0.05) return '';
  const factor = rate < 1 ? 1 / rate : rate;
  const digits = factor >= 10 ? 0 : 1;
  return `Waktu pada layar berjalan ${formatNumber(factor, digits)} kali lebih ${rate < 1 ? 'lambat' : 'cepat'} dari waktu sebenarnya supaya gerakannya mudah diikuti.`;
}

const TWO_PI = 2 * Math.PI;

/** Angle folded into [0, 2π): the picture of a turning body only depends on the angle modulo one turn. */
export function wrapAngle(angle: number): number {
  return ((angle % TWO_PI) + TWO_PI) % TWO_PI;
}

const DEGREES = 180 / Math.PI;

export interface Rotor {
  /** Rebuilds the body: `radius` in px (for the rod: half its length). */
  configure(kind: Shape, radius: number, color: string): void;
  setPosition(cx: number, cy: number): void;
  /** Turns the body to `angle` (rad, any size, wrapped here). `trail` (rad, 0 for none) adds faint copies of the marker
   *  behind it so a fast spin reads as a blur instead of jumping between frames. */
  setAngle(angle: number, trail: number): void;
}

const TRAIL_COPIES = [1 / 3, 2 / 3, 1];
const TRAIL_OPACITY = [0.34, 0.22, 0.12];

/**
 * A ring, solid disc, solid sphere or thin rod seen along its axis, with a marker that shows the turn. `direction` is
 * 1 for clockwise and -1 for counter-clockwise on the screen.
 */
export function createRotor(svg: SVGSVGElement, direction: 1 | -1): Rotor {
  const outer = svgEl('g');
  const turning = svgEl('g');
  const body = svgEl('g');
  const ghosts = svgEl('g');
  const marker = svgEl('g');
  const fixed = svgEl('g'); // things that do not turn with the body: sphere highlight and the axis dot
  turning.append(body, ghosts, marker);
  outer.append(turning, fixed);
  svg.append(outer);
  const ghostCopies: SVGGElement[] = [];

  function buildMarker(kind: Shape, radius: number, color: string): SVGGElement {
    const g = svgEl('g');
    const dotRadius = Math.max(2, radius * 0.1);
    if (kind === 'batang') {
      const height = Math.max(6, radius * 0.2);
      // the bar is drawn from its own corner and moved by a transform, so its centre stays on the axis
      const bar = svgEl('g', { transform: `translate(${(-radius).toFixed(1)} ${(-height / 2).toFixed(1)})` });
      bar.append(svgEl('rect', { class: 'ro-outline', x: 0, y: 0, width: 2 * radius, height, rx: height / 2, fill: color }));
      g.append(bar, svgEl('circle', { cx: radius - height / 2, cy: 0, r: Math.max(1.5, height * 0.22), fill: '#f8fafc' }));
    } else {
      g.append(
        svgEl('line', { x1: 0, y1: 0, x2: radius * 0.86, y2: 0, stroke: '#f8fafc', 'stroke-width': Math.max(1.5, radius * 0.05), 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: radius * 0.86, cy: 0, r: dotRadius, fill: '#f8fafc', stroke: '#0f172a', 'stroke-width': 1 }),
      );
    }
    return g;
  }

  return {
    configure(kind, radius, color) {
      body.replaceChildren();
      ghosts.replaceChildren();
      marker.replaceChildren();
      fixed.replaceChildren();
      ghostCopies.length = 0;
      if (kind === 'cincin') {
        const width = radius * 0.26;
        body.append(svgEl('circle', { cx: 0, cy: 0, r: radius - width / 2, fill: 'none', stroke: color, 'stroke-width': width }));
        body.append(svgEl('circle', { cx: 0, cy: 0, r: radius, fill: 'none', stroke: '#0f172a', 'stroke-width': 1 }));
        body.append(svgEl('circle', { cx: 0, cy: 0, r: radius - width, fill: 'none', stroke: '#0f172a', 'stroke-width': 1 }));
      } else if (kind === 'silinder') {
        body.append(svgEl('circle', { class: 'ro-outline', cx: 0, cy: 0, r: radius, fill: color }));
        body.append(svgEl('circle', { cx: 0, cy: 0, r: radius * 0.18, fill: '#f8fafc', 'fill-opacity': 0.55 }));
      } else if (kind === 'bola') {
        body.append(svgEl('circle', { class: 'ro-outline', cx: 0, cy: 0, r: radius, fill: color }));
        fixed.append(svgEl('circle', { cx: -radius * 0.32, cy: -radius * 0.32, r: radius * 0.3, fill: '#f8fafc', 'fill-opacity': 0.28 }));
      }
      for (let i = 0; i < TRAIL_COPIES.length; i += 1) {
        const copy = buildMarker(kind, radius, color);
        copy.setAttribute('opacity', String(TRAIL_OPACITY[i]));
        ghosts.append(copy);
        ghostCopies.push(copy);
      }
      marker.append(buildMarker(kind, radius, color));
      fixed.append(svgEl('circle', { cx: 0, cy: 0, r: Math.max(1.5, radius * 0.07), fill: '#0f172a' }));
    },
    setPosition(cx, cy) {
      outer.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);
    },
    setAngle(angle, trail) {
      turning.setAttribute('transform', `rotate(${(direction * wrapAngle(angle) * DEGREES).toFixed(2)})`);
      const visible = trail > 0.06;
      ghostCopies.forEach((copy, i) => {
        copy.setAttribute('visibility', visible ? 'visible' : 'hidden');
        copy.setAttribute('transform', `rotate(${(-direction * trail * TRAIL_COPIES[i] * DEGREES).toFixed(2)})`);
      });
    },
  };
}
