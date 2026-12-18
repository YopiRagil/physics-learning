// Shared drawing helpers for the pendulum scenes (SVG, viewBox 0 0 400 300): a pendulum hanging from a ceiling, a block on
// a spring attached to a wall, and plain graphs. Everything is positioned from plain numbers so no element can leave the stage.
// Colors: true motion blue, small-angle model orange, steady-state envelope and peak marker purple, period bar white.
import { formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = { motion: '#38bdf8', model: '#fb923c', marker: '#a78bfa' };

const STYLE = `
.pn-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.pn-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.pn-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.pn-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.pn-ceiling { stroke: var(--c-stage-muted); stroke-width: 3; stroke-linecap: round; }
.pn-string { stroke: #e2e8f0; stroke-width: 1.5; }
.pn-bob { stroke: #0f172a; stroke-width: 1.5; }
.pn-pivot { fill: var(--c-stage-text); }
.pn-floor { stroke: var(--c-ground); stroke-width: 3; }
.pn-wall { stroke: var(--c-stage-muted); stroke-width: 3; }
.pn-spring { fill: none; stroke: #e2e8f0; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.pn-block { fill: var(--c-body-b); stroke: #7c2d12; stroke-width: 1.5; }
.pn-arrow { fill: #4ade80; stroke: #14532d; stroke-width: 1; stroke-linejoin: round; }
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

interface PendulumRig {
  /** Hangs the bob at `angle` (rad from the vertical, positive to the right); `distance` is the pivot-to-bob-center length in px. */
  place(angle: number, distance: number, radius: number): void;
  /** Dashed lines from the pivot at ±`amplitude` (rad), `distance` px long. */
  setLimits(amplitude: number, distance: number): void;
}

/** A pendulum hanging from a ceiling bar at (`pivotX`, `pivotY`), with a dashed vertical guide through the pivot. */
export function createPendulum(svg: SVGSVGElement, pivotX: number, pivotY: number, color: string): PendulumRig {
  const guide = svgEl('line', { class: 'pn-guide', x1: pivotX, x2: pivotX, y1: pivotY });
  const limitLeft = svgEl('line', { class: 'pn-guide', x1: pivotX, y1: pivotY });
  const limitRight = svgEl('line', { class: 'pn-guide', x1: pivotX, y1: pivotY });
  const string = svgEl('line', { class: 'pn-string', x1: pivotX, y1: pivotY });
  const bob = svgEl('circle', { class: 'pn-bob', fill: color });
  svg.append(
    svgEl('line', { class: 'pn-ceiling', x1: pivotX - 24, y1: pivotY, x2: pivotX + 24, y2: pivotY }),
    guide,
    limitLeft,
    limitRight,
    string,
    bob,
    svgEl('circle', { class: 'pn-pivot', cx: pivotX, cy: pivotY, r: 2.5 }),
  );
  return {
    setLimits(amplitude, distance) {
      limitLeft.setAttribute('x2', (pivotX - distance * Math.sin(amplitude)).toFixed(1));
      limitLeft.setAttribute('y2', (pivotY + distance * Math.cos(amplitude)).toFixed(1));
      limitRight.setAttribute('x2', (pivotX + distance * Math.sin(amplitude)).toFixed(1));
      limitRight.setAttribute('y2', (pivotY + distance * Math.cos(amplitude)).toFixed(1));
    },
    place(angle, distance, radius) {
      const x = pivotX + distance * Math.sin(angle);
      const y = pivotY + distance * Math.cos(angle);
      guide.setAttribute('y2', (pivotY + distance + radius + 6).toFixed(1));
      string.setAttribute('x2', x.toFixed(1));
      string.setAttribute('y2', y.toFixed(1));
      bob.setAttribute('cx', x.toFixed(1));
      bob.setAttribute('cy', y.toFixed(1));
      bob.setAttribute('r', radius.toFixed(1));
    },
  };
}

const WALL_X = 26;
const EQUILIBRIUM_X = 210; // px of x = 0
/** Largest block travel from x = 0 that the drawing allows, px. */
export const MAX_TRAVEL = 90;
const BLOCK_HEIGHT = 34;
const BLOCK_WIDTH = 30;
const COILS = 9;

interface SpringRig {
  /** Moves the block to `offset` px from x = 0 and returns its center x in px. */
  place(offset: number): number;
}

/** A block on a spring attached to a wall, on a floor at lane `laneY`, with a dashed guide and label at x = 0. */
export function createSpringRig(svg: SVGSVGElement, laneY: number): SpringRig {
  const top = laneY - BLOCK_HEIGHT / 2;
  const bottom = laneY + BLOCK_HEIGHT / 2;
  const spring = svgEl('polyline', { class: 'pn-spring' });
  const block = svgEl('rect', { class: 'pn-block', y: top, width: BLOCK_WIDTH, height: BLOCK_HEIGHT, rx: 3 });
  svg.append(
    svgEl('line', { class: 'pn-floor', x1: WALL_X, y1: bottom, x2: 392, y2: bottom }),
    svgEl('line', { class: 'pn-wall', x1: WALL_X, y1: top - 10, x2: WALL_X, y2: bottom }),
    svgEl('line', { class: 'pn-guide', x1: EQUILIBRIUM_X, x2: EQUILIBRIUM_X, y1: top - 6, y2: bottom + 6 }),
    svgEl('text', { class: 'pn-muted pn-halo', x: EQUILIBRIUM_X, y: bottom + 18, 'text-anchor': 'middle' }, 'x = 0'),
    spring,
    block,
  );
  return {
    place(offset) {
      const center = EQUILIBRIUM_X + offset;
      const leftEdge = center - BLOCK_WIDTH / 2;
      block.setAttribute('x', leftEdge.toFixed(1));
      // zigzag from the wall to the block, with straight ends
      const lead = 10;
      const coilSpan = leftEdge - WALL_X - 2 * lead;
      const points: string[] = [`${WALL_X},${laneY}`, `${WALL_X + lead},${laneY}`];
      for (let i = 0; i < COILS; i += 1) {
        const x0 = WALL_X + lead + (coilSpan * (i + 0.25)) / COILS;
        const x1 = WALL_X + lead + (coilSpan * (i + 0.75)) / COILS;
        points.push(`${x0.toFixed(1)},${laneY - 9}`, `${x1.toFixed(1)},${laneY + 9}`);
      }
      points.push(`${(leftEdge - lead).toFixed(1)},${laneY}`, `${leftEdge.toFixed(1)},${laneY}`);
      spring.setAttribute('points', points.join(' '));
      return center;
    },
  };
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
