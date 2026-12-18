// Shared drawing helpers for the vibration scenes (SVG, viewBox 0 0 400 300): a mass on a horizontal spring and small
// graphs against time. Everything is positioned from plain numbers so no element can leave the stage.
// Colors: displacement blue, potential energy light blue, kinetic energy orange, total energy and envelope grey.
import { formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = { position: '#38bdf8', potential: '#38bdf8', kinetic: '#fb923c', total: '#cbd5e1', envelope: '#a78bfa' };

const STYLE = `
.vb-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.vb-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.vb-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.vb-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.vb-floor { stroke: var(--c-ground); stroke-width: 3; }
.vb-wall { stroke: var(--c-stage-muted); stroke-width: 3; }
.vb-spring { fill: none; stroke: #e2e8f0; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.vb-block { fill: var(--c-body-b); stroke: #7c2d12; stroke-width: 1.5; }
.vb-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.vb-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.vb-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.vb-ghost { fill: none; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.55; }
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

const WALL_X = 26;
export const EQUILIBRIUM_X = 232; // px of x = 0
export const PX_PER_M = 400;
const BLOCK_HEIGHT = 36;
const COILS = 9;

export interface Rig {
  /** Moves the block to displacement `x` (m); `mass` (kg) sets the block width. */
  setDisplacement(x: number, mass: number): void;
  /** Dashed guide lines at ±amplitude (m) with labels. */
  setAmplitude(amplitude: number, symmetric: boolean): void;
}

/** A block on a spring attached to a wall, on a floor at lane `laneY`. */
export function createRig(svg: SVGSVGElement, laneY: number): Rig {
  const top = laneY - BLOCK_HEIGHT / 2;
  const spring = svgEl('polyline', { class: 'vb-spring' });
  const block = svgEl('rect', { class: 'vb-block', y: top, height: BLOCK_HEIGHT, rx: 3 });
  const guideZero = svgEl('line', { class: 'vb-guide', x1: EQUILIBRIUM_X, x2: EQUILIBRIUM_X, y1: top - 8, y2: laneY + BLOCK_HEIGHT / 2 + 14 });
  const guideA = svgEl('line', { class: 'vb-guide' });
  const guideB = svgEl('line', { class: 'vb-guide' });
  const labelZero = svgEl('text', { class: 'vb-muted vb-halo', x: EQUILIBRIUM_X, y: laneY + BLOCK_HEIGHT / 2 + 26, 'text-anchor': 'middle' }, 'x = 0');
  const labelA = svgEl('text', { class: 'vb-muted vb-halo', 'text-anchor': 'middle', y: laneY + BLOCK_HEIGHT / 2 + 26 });
  const labelB = svgEl('text', { class: 'vb-muted vb-halo', 'text-anchor': 'middle', y: laneY + BLOCK_HEIGHT / 2 + 26 });
  svg.append(
    svgEl('line', { class: 'vb-floor', x1: WALL_X, y1: laneY + BLOCK_HEIGHT / 2, x2: 392, y2: laneY + BLOCK_HEIGHT / 2 }),
    svgEl('line', { class: 'vb-wall', x1: WALL_X, y1: top - 10, x2: WALL_X, y2: laneY + BLOCK_HEIGHT / 2 }),
    guideZero,
    guideA,
    guideB,
    labelZero,
    labelA,
    labelB,
    spring,
    block,
  );
  return {
    setAmplitude(amplitude, symmetric) {
      const right = EQUILIBRIUM_X + amplitude * PX_PER_M;
      const left = EQUILIBRIUM_X - amplitude * PX_PER_M;
      guideA.setAttribute('x1', right.toFixed(1));
      guideA.setAttribute('x2', right.toFixed(1));
      guideA.setAttribute('y1', String(top - 8));
      guideA.setAttribute('y2', String(laneY + BLOCK_HEIGHT / 2 + 14));
      labelA.setAttribute('x', right.toFixed(1));
      labelA.textContent = symmetric ? '+A' : 'x₀';
      const crowded = amplitude * PX_PER_M < 24; // the labels would overlap each other and 'x = 0'
      labelA.setAttribute('visibility', crowded ? 'hidden' : 'visible');
      guideB.setAttribute('visibility', symmetric ? 'visible' : 'hidden');
      labelB.setAttribute('visibility', symmetric && !crowded ? 'visible' : 'hidden');
      guideB.setAttribute('x1', left.toFixed(1));
      guideB.setAttribute('x2', left.toFixed(1));
      guideB.setAttribute('y1', String(top - 8));
      guideB.setAttribute('y2', String(laneY + BLOCK_HEIGHT / 2 + 14));
      labelB.setAttribute('x', left.toFixed(1));
      labelB.textContent = '−A';
    },
    setDisplacement(x, mass) {
      const width = 22 + mass * 9; // 0.1 kg -> 23 px, 2 kg -> 40 px
      const center = EQUILIBRIUM_X + x * PX_PER_M;
      const leftEdge = center - width / 2;
      block.setAttribute('x', leftEdge.toFixed(1));
      block.setAttribute('width', width.toFixed(1));
      // zigzag from the wall to the block, with straight ends
      const start = WALL_X;
      const end = leftEdge;
      const lead = 10;
      const points: string[] = [`${start},${laneY}`, `${(start + lead).toFixed(1)},${laneY}`];
      const coilSpan = end - start - 2 * lead;
      for (let i = 0; i < COILS; i += 1) {
        const x0 = start + lead + (coilSpan * (i + 0.25)) / COILS;
        const x1 = start + lead + (coilSpan * (i + 0.75)) / COILS;
        points.push(`${x0.toFixed(1)},${laneY - 9}`, `${x1.toFixed(1)},${laneY + 9}`);
      }
      points.push(`${(end - lead).toFixed(1)},${laneY}`, `${end.toFixed(1)},${laneY}`);
      spring.setAttribute('points', points.join(' '));
    },
  };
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
  px(t: number): number;
  py(value: number): number;
  setXMax(max: number): void;
  setYRange(lo: number, hi: number, step: number): void;
  addCurve(color: string, options?: { dot?: boolean }): Curve;
  /** Adds an element drawn inside the graph, above the axes. */
  append(el: SVGElement): void;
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
  const midLabel = svgEl('text', { class: 'vb-muted', x: spec.x + spec.width / 2, y: spec.y + spec.height + 13, 'text-anchor': 'middle' });
  const endLabel = svgEl('text', { class: 'vb-muted', x: spec.x + spec.width, y: spec.y + spec.height + 13, 'text-anchor': 'end' });
  const px = (t: number): number => spec.x + (t / xMax) * spec.width;
  const py = (v: number): number => spec.y + spec.height - ((v - lo) / (hi - lo)) * spec.height;
  group.append(
    svgEl('rect', { x: spec.x, y: spec.y, width: spec.width, height: spec.height, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }),
    ticks,
    curves,
    svgEl('text', { class: 'vb-strong', x: spec.x, y: spec.y - 5 }, spec.yLabel),
    svgEl('text', { class: 'vb-muted', x: spec.x, y: spec.y + spec.height + 13 }, '0'),
    midLabel,
    endLabel,
    svgEl('text', { class: 'vb-muted', x: spec.x + spec.width / 2, y: spec.y + spec.height + 25, 'text-anchor': 'middle' }, 't (s)'),
  );
  svg.append(group);
  return {
    px,
    py,
    append: (el) => curves.append(el),
    setXMax(max) {
      xMax = max;
      midLabel.textContent = formatNumber(max / 2, 1);
      endLabel.textContent = formatNumber(max, 1);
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
          svgEl('line', { class: 'vb-tick', x1: spec.x, y1: y, x2: spec.x + spec.width, y2: y, 'stroke-opacity': Math.abs(value) < 1e-12 ? 0.9 : 0.3 }),
          svgEl('text', { class: 'vb-muted', x: spec.x - 4, y: y + 3.5, 'text-anchor': 'end' }, formatNumber(value, digits)),
        );
      }
    },
    addCurve(color, options = {}) {
      const ghost = svgEl('polyline', { class: 'vb-ghost', stroke: color });
      const solid = svgEl('polyline', { class: 'vb-curve', stroke: color });
      const dot = svgEl('circle', { r: 4.5, fill: color, stroke: '#0f172a', 'stroke-width': 1.5 });
      curves.append(ghost, solid);
      if (options.dot !== false) curves.append(dot);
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

/** Real seconds a full run takes; the simulated time is stretched or squeezed to fit, and the screen says so. */
export const REAL_SECONDS = 12;

/** One sentence telling the learner how the simulated time relates to real time (empty when they are about equal). */
export function rateNote(rate: number): string {
  if (Math.abs(rate - 1) < 0.05) return '';
  const factor = rate < 1 ? 1 / rate : rate;
  const digits = factor >= 10 ? 0 : 1;
  return `Waktu pada layar berjalan ${formatNumber(factor, digits)} kali lebih ${rate < 1 ? 'lambat' : 'cepat'} dari waktu sebenarnya supaya gerakannya mudah diikuti.`;
}
