// Shared drawing helpers for the pendulum scenes (SVG, viewBox 0 0 400 300): a 3D pendulum, a 3D block on a spring
// attached to a wall, and plain flat graphs. Everything is positioned from plain numbers so no element can leave the stage.
// Colors: true motion blue, small-angle model orange, steady-state envelope and peak marker purple, period bar white.
import { formatNumber } from '../../../core/format';
import { createPicture3d, floor, spring, type Picture3d } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';

export const COLORS = { motion: '#38bdf8', model: '#fb923c', marker: '#a78bfa' };

const STYLE = `
.pn-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.pn-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.pn-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.pn-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.pn-ceiling { stroke: var(--c-stage-muted); stroke-width: 3; stroke-linecap: round; }
.pn-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.pn-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.pn-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.pn-ghost { fill: none; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.55; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Smallest "nice" step (1, 2 or 5 times a power of ten) that gives at most `maxTicks` ticks over `span`. */
function niceStep(span: number, maxTicks = 5): number {
  const raw = span / maxTicks;
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const factor of [1, 2, 5, 10]) if (factor * power >= raw) return factor * power;
  return 10 * power;
}

/** Largest "nice" number (1, 2 or 5 times a power of ten) that does not exceed `value`. */
export function niceFloor(value: number): number {
  const power = Math.pow(10, Math.floor(Math.log10(value)));
  for (const factor of [5, 2, 1]) if (factor * power <= value) return factor * power;
  return power;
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
function decimalsFor(step: number): number {
  return Math.min(4, Math.max(0, -Math.floor(Math.log10(step) + 1e-9)));
}

export interface PendulumState {
  /** rad from the vertical, positive to the right. */
  angle: number;
  /** Pivot to the center of the bob, px. */
  distance: number;
  /** Radius of the bob, px. */
  radius: number;
  /** Dashed lines mark the farthest angles ±amplitude, rad. */
  amplitude: number;
  color: string;
}

/** A pendulum swinging in the plane z = 0: a ball on a thin string or rod, with dashed lines for the vertical and the farthest angles. */
export function drawPendulum(view: View3d, pivot: Vec3, { angle, distance, radius, amplitude, color }: PendulumState): void {
  const at = (theta: number, length: number): Vec3 => [pivot[0] + length * Math.sin(theta), pivot[1] - length * Math.cos(theta), pivot[2]];
  const guide = (theta: number, length: number) => view.line([pivot, at(theta, length)], '#94a3b8', 1, { dash: '3 3', bias: -5 });
  guide(0, distance + radius + 6);
  guide(amplitude, distance);
  guide(-amplitude, distance);
  view.line([pivot, at(angle, distance)], '#e2e8f0', 2, { bias: 10 });
  view.ball(at(angle, distance), radius, color, { bias: 20 });
}

const WALL_X = -184; // px from x = 0
const EQUILIBRIUM_X = 210; // screen x of x = 0
/** Largest block travel from x = 0 that the drawing allows, px. */
export const MAX_TRAVEL = 90;
const BLOCK: Vec3 = [30, 34, 30];
const FLOOR_DEPTH = 46;
const COILS = 9;

/** A solid block on a coil spring attached to a wall, pushed by a force; the floor is at screen height `floorY`. `state` gives the
 *  block's distance from x = 0 and the signed length of the force arrow, both in px. */
export function createSpringRig(svg: SVGSVGElement, floorY: number, state: () => { offset: number; force: number }): Picture3d {
  return createPicture3d(svg, { cx: EQUILIBRIUM_X, cy: floorY, scale: 1, yaw: 0.06, pitch: 0.26 }, (view) => {
    const { offset, force } = state();
    const [width, height] = BLOCK;
    const front = FLOOR_DEPTH / 2;
    floor(view, WALL_X - 8, 182, 0, FLOOR_DEPTH, '#475569', 0, 5);
    view.box([WALL_X - 4, 20, 0], [8, 40, FLOOR_DEPTH], '#64748b', { bias: -500 });
    view.line([[0, 0, front], [0, 0, -front], [0, 40, -front]], '#cbd5e1', 1.1, { dash: '3 3', bias: -400 });
    view.label([0, -5, front], 'pn-muted', 'x = 0', { dy: 11 });
    spring(view, [WALL_X, height / 2, 0], [offset - width / 2, height / 2, 0], 9, COILS, '#e2e8f0');
    view.box([offset, height / 2, 0], BLOCK, '#f97316');
    view.arrow([offset, height + 9, 0], [offset + force, height + 9, 0], '#4ade80', 5, { bias: 100 });
  }, 'pn-halo', { yaw: 0.12, pitch: [0.12, 0.36] });
}

interface GraphSpec {
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
}

interface Curve {
  /** Dashed full curve (the prediction). */
  setGhost(points: [number, number][]): void;
  /** Solid curve (what has happened so far). */
  setSolid(points: [number, number][]): void;
  /** Dot at the present moment (or at the chosen setting). */
  setDot(x: number, value: number): void;
}

interface Graph {
  px(x: number): number;
  py(value: number): number;
  /** Horizontal range with tick labels at `ticks`, printed with `digits` decimals. */
  setXAxis(lo: number, hi: number, ticks: number[], digits: number): void;
  setYRange(lo: number, hi: number, step: number): void;
  addCurve(color: string, options?: { dot?: boolean }): Curve;
  /** Adds an element drawn inside the graph, above the axes. */
  append(el: SVGElement): void;
}

function pointsAttr(points: [number, number][], px: (x: number) => number, py: (v: number) => number): string {
  return points.map(([x, v]) => `${px(x).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
}

/** Axes with nice y ticks and labeled x ticks; curves are added with addCurve(). The title and x tick labels sit outside the box. */
export function createGraph(svg: SVGSVGElement, spec: GraphSpec): Graph {
  let lo = 0;
  let hi = 1;
  let xLo = 0;
  let xHi = 1;
  const group = svgEl('g');
  const ticks = svgEl('g');
  const xTicks = svgEl('g');
  const curves = svgEl('g');
  const px = (x: number): number => spec.x + ((x - xLo) / (xHi - xLo)) * spec.width;
  const py = (v: number): number => spec.y + spec.height - ((v - lo) / (hi - lo)) * spec.height;
  group.append(
    svgEl('rect', { x: spec.x, y: spec.y, width: spec.width, height: spec.height, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }),
    ticks,
    xTicks,
    curves,
    svgEl('text', { class: 'pn-strong', x: spec.x, y: spec.y - 5 }, spec.title),
  );
  svg.append(group);
  return {
    px,
    py,
    append: (el) => curves.append(el),
    setXAxis(newLo, newHi, tickValues, digits) {
      xLo = newLo;
      xHi = newHi;
      xTicks.replaceChildren();
      for (const value of tickValues) {
        const x = px(value);
        xTicks.append(
          svgEl('line', { class: 'pn-tick', x1: x, y1: spec.y + spec.height, x2: x, y2: spec.y + spec.height + 3 }),
          svgEl('text', { class: 'pn-muted', x, y: spec.y + spec.height + 13, 'text-anchor': 'middle' }, formatNumber(value, digits)),
        );
      }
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
          svgEl('line', { class: 'pn-tick', x1: spec.x, y1: y, x2: spec.x + spec.width, y2: y, 'stroke-opacity': Math.abs(value) < 1e-12 ? 0.9 : 0.3 }),
          svgEl('text', { class: 'pn-muted', x: spec.x - 4, y: y + 3.5, 'text-anchor': 'end' }, formatNumber(value, digits)),
        );
      }
    },
    addCurve(color, options = {}) {
      const ghost = svgEl('polyline', { class: 'pn-ghost', stroke: color });
      const solid = svgEl('polyline', { class: 'pn-curve', stroke: color });
      const dot = svgEl('circle', { r: 4.5, fill: color, stroke: '#0f172a', 'stroke-width': 1.5 });
      curves.append(ghost, solid);
      if (options.dot !== false) curves.append(dot);
      return {
        setGhost: (points) => ghost.setAttribute('points', pointsAttr(points, px, py)),
        setSolid: (points) => solid.setAttribute('points', pointsAttr(points, px, py)),
        setDot(x, value) {
          dot.setAttribute('cx', px(x).toFixed(1));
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

/** Real seconds a full run takes; the simulated time is stretched or squeezed to fit, and the screen says so. */
export const REAL_SECONDS = 12;

/** One sentence telling the learner how the simulated time relates to real time (empty when they are about equal). */
export function rateNote(rate: number): string {
  if (Math.abs(rate - 1) < 0.05) return '';
  const factor = rate < 1 ? 1 / rate : rate;
  const digits = factor >= 10 ? 0 : 1;
  return `Waktu pada layar berjalan ${formatNumber(factor, digits)} kali lebih ${rate < 1 ? 'lambat' : 'cepat'} dari waktu sebenarnya supaya gerakannya mudah diikuti.`;
}
