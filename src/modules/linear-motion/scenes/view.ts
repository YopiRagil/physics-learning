// Shared drawing helpers for the linear motion scenes (SVG, viewBox 0 0 400 300): a ruler road with cars, and small
// position/velocity graphs. Everything is positioned from plain numbers so no element can leave the stage.
// Colors: car or body A blue, body B orange, velocity green, turnaround red.
import { formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = { a: '#38bdf8', b: '#fb923c', velocity: '#4ade80', turn: '#f87171' };

const STYLE = `
.lm-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.lm-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.lm-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.lm-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.lm-road { stroke: var(--c-ground); stroke-width: 3; }
.lm-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.lm-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.lm-zero { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.lm-wheel { fill: #0f172a; stroke: var(--c-stage-muted); stroke-width: 1; }
.lm-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.lm-ghost { fill: none; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.55; }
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

/** Range [lo, hi] covering all values, padded and rounded outward to the nice step, at least `minSpan` wide (never below zero if no value is). */
export function niceRange(values: number[], minSpan: number): { lo: number; hi: number; step: number } {
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (hi - lo < minSpan) {
    const mid = (lo + hi) / 2;
    lo = mid - minSpan / 2;
    hi = mid + minSpan / 2;
  }
  const nonNegative = Math.min(...values) >= 0;
  const pad = (hi - lo) * 0.06;
  lo -= pad;
  hi += pad;
  if (nonNegative) lo = Math.max(lo, 0); // no empty negative axis when every value is at or above zero
  const step = niceStep(hi - lo);
  return { lo: Math.floor(lo / step) * step, hi: Math.ceil(hi / step) * step, step };
}

export interface Road {
  /** Pixel x of position `x` metres. */
  toPx(x: number): number;
  setRange(lo: number, hi: number, step: number): void;
  /** Moves a car (created by `addCar`) to position `x` metres. */
  moveCar(car: Car, x: number): void;
  addCar(color: string, label: string, lane: number): Car;
}

export interface Car {
  group: SVGGElement;
}

const ROAD_LEFT = 30;
const ROAD_RIGHT = 370;
const CAR_WIDTH = 28;
const CAR_HEIGHT = 12;

/**
 * A horizontal road with a ruler. `lanes` are the baseline y of each car lane (top to bottom); the ruler sits under
 * the last lane. The range is set later because it depends on the chosen slider values.
 */
export function createRoad(svg: SVGSVGElement, lanes: number[]): Road {
  let lo = 0;
  let hi = 1;
  const ruler = svgEl('g');
  const carLayer = svgEl('g');
  const lastLane = lanes[lanes.length - 1];
  for (const y of lanes) svg.append(svgEl('line', { class: 'lm-road', x1: ROAD_LEFT - 10, y1: y, x2: ROAD_RIGHT + 10, y2: y }));
  svg.append(ruler, carLayer);

  const toPx = (x: number): number => ROAD_LEFT + ((x - lo) / (hi - lo)) * (ROAD_RIGHT - ROAD_LEFT);

  return {
    toPx,
    setRange(newLo, newHi, step) {
      lo = newLo;
      hi = newHi;
      ruler.replaceChildren();
      const first = Math.ceil(lo / step - 1e-9);
      const last = Math.floor(hi / step + 1e-9);
      for (let i = first; i <= last; i += 1) {
        const value = i * step;
        const px = toPx(value);
        ruler.append(
          svgEl('line', { class: 'lm-tick', x1: px, y1: lastLane, x2: px, y2: lastLane + 6 }),
          svgEl('text', { class: 'lm-muted', x: px, y: lastLane + 17, 'text-anchor': 'middle' }, formatNumber(value, step < 1 ? 1 : 0)),
        );
      }
      ruler.append(svgEl('text', { class: 'lm-muted', x: ROAD_RIGHT + 10, y: lastLane + 29, 'text-anchor': 'end' }, 'posisi x (m)'));
    },
    addCar(color, label, lane) {
      const y = lanes[lane];
      const group = svgEl('g');
      group.append(
        svgEl('rect', { x: -CAR_WIDTH / 2, y: -CAR_HEIGHT - 4, width: CAR_WIDTH, height: CAR_HEIGHT, rx: 3, fill: color, stroke: '#0f172a', 'stroke-width': 1 }),
        svgEl('circle', { class: 'lm-wheel', cx: -CAR_WIDTH / 2 + 6, cy: -2, r: 3.5 }),
        svgEl('circle', { class: 'lm-wheel', cx: CAR_WIDTH / 2 - 6, cy: -2, r: 3.5 }),
        svgEl('text', { class: 'lm-strong lm-halo', x: 0, y: -CAR_HEIGHT - 8, 'text-anchor': 'middle' }, label),
      );
      group.dataset.baseY = String(y);
      carLayer.append(group);
      return { group };
    },
    moveCar(car, x) {
      car.group.setAttribute('transform', `translate(${toPx(x).toFixed(1)},${car.group.dataset.baseY})`);
    },
  };
}

export interface GraphSpec {
  x: number;
  y: number;
  width: number;
  height: number;
  xMax: number;
  xLabel: string;
  yLabel: string;
  color: string;
}

export interface Graph {
  /** Pixel position of data point (t, value) inside this graph. */
  px(t: number): number;
  py(value: number): number;
  setYRange(lo: number, hi: number, step: number): void;
  /** Changes the time span of the x axis (call before drawing curves). */
  setXMax(max: number): void;
  /** Draws the dashed full curve (prediction) from a list of [t, value] samples. */
  setGhost(points: [number, number][]): void;
  /** Draws the solid curve (what has happened so far). */
  setSolid(points: [number, number][]): void;
  /** Dot at the present moment. */
  setDot(t: number, value: number): void;
  group: SVGGElement;
}

function pointsAttr(points: [number, number][], px: (t: number) => number, py: (v: number) => number): string {
  return points.map(([t, v]) => `${px(t).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
}

/** A small graph of a quantity against time with nice y ticks and a dashed zero line when zero is inside the range. */
export function createGraph(svg: SVGSVGElement, spec: GraphSpec): Graph {
  let lo = 0;
  let hi = 1;
  const group = svgEl('g');
  const ticks = svgEl('g');
  const ghost = svgEl('polyline', { class: 'lm-ghost', stroke: spec.color });
  const solid = svgEl('polyline', { class: 'lm-curve', stroke: spec.color });
  const dot = svgEl('circle', { r: 4.5, fill: spec.color, stroke: '#0f172a', 'stroke-width': 1.5 });
  let xMax = spec.xMax;
  const px = (t: number): number => spec.x + (t / xMax) * spec.width;
  const py = (v: number): number => spec.y + spec.height - ((v - lo) / (hi - lo)) * spec.height;

  const midLabel = svgEl('text', { class: 'lm-muted', x: spec.x + spec.width / 2, y: spec.y + spec.height + 13, 'text-anchor': 'middle' }, formatNumber(spec.xMax / 2, 1));
  group.append(
    svgEl('rect', { x: spec.x, y: spec.y, width: spec.width, height: spec.height, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }),
    ticks,
    ghost,
    solid,
    dot,
    svgEl('text', { class: 'lm-strong', x: spec.x, y: spec.y - 5 }, spec.yLabel),
    svgEl('text', { class: 'lm-muted', x: spec.x + spec.width, y: spec.y + spec.height + 13, 'text-anchor': 'end' }, spec.xLabel),
    svgEl('text', { class: 'lm-muted', x: spec.x, y: spec.y + spec.height + 13, 'text-anchor': 'start' }, '0'),
    midLabel,
  );
  svg.append(group);

  return {
    px,
    py,
    group,
    setXMax(max) {
      xMax = max;
      midLabel.textContent = formatNumber(max / 2, 1);
    },
    setYRange(newLo, newHi, step) {
      lo = newLo;
      hi = newHi;
      ticks.replaceChildren();
      const first = Math.ceil(lo / step - 1e-9);
      const last = Math.floor(hi / step + 1e-9);
      for (let i = first; i <= last; i += 1) {
        const value = i * step;
        const y = py(value);
        ticks.append(
          svgEl('line', { class: value === 0 ? 'lm-zero' : 'lm-tick', x1: spec.x, y1: y, x2: spec.x + spec.width, y2: y, 'stroke-opacity': value === 0 ? 1 : 0.35 }),
          svgEl('text', { class: 'lm-muted', x: spec.x - 4, y: y + 3.5, 'text-anchor': 'end' }, formatNumber(value, step < 1 ? 1 : 0)),
        );
      }
    },
    setGhost(points) {
      ghost.setAttribute('points', pointsAttr(points, px, py));
    },
    setSolid(points) {
      solid.setAttribute('points', pointsAttr(points, px, py));
    },
    setDot(t, value) {
      dot.setAttribute('cx', px(t).toFixed(1));
      dot.setAttribute('cy', py(value).toFixed(1));
    },
  };
}

/** Evenly spaced samples of f over [0, tMax] (inclusive), including exactly tMax. */
export function sample(f: (t: number) => number, tMax: number, count = 60): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= count; i += 1) {
    const t = (tMax * i) / count;
    points.push([t, f(t)]);
  }
  return points;
}
