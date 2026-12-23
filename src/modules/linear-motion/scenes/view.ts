// Shared drawing helpers for the linear motion scenes (SVG, viewBox 0 0 400 300): a 3D ruler road with cars, and
// small flat position/velocity graphs under it.
// Colors: car or body A blue, body B orange, velocity green, turnaround red.
import { formatNumber } from '../../../core/format';
import { BEHIND, createPicture3d, floor } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = { a: '#38bdf8', b: '#fb923c', velocity: '#4ade80', turn: '#f87171' };

const STYLE = `
.lm-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.lm-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.lm-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.lm-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.lm-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.lm-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.lm-zero { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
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

export interface RoadMark {
  /** Position in metres. */
  x: number;
  color: string;
  label?: string;
}

export interface Road {
  setRange(lo: number, hi: number, step: number): void;
  /** Moves a car (created by `addCar`) to position `x` metres; call redraw() after the last change. */
  moveCar(car: Car, x: number): void;
  addCar(color: string, label: string, lane: number): Car;
  /** Posts across the road, e.g. the start, a turnaround or a meeting. */
  setMarks(marks: RoadMark[]): void;
  /** Dots left on the road, positions in metres. */
  setTrail(positions: number[], color: string): void;
  redraw(): void;
  resetView(): void;
}

export interface Car {
  x: number;
  color: string;
  label: string;
  lane: number;
}

const HALF_ROAD = 170; // px from the middle of the road to the ends of the ruler
const LANE_WIDTH = 30;
const CAR_SCALE = 0.8;

/** A straight road with a ruler along its near edge, seen from above the side; `lanes` run from far to near. */
export function createRoad(svg: SVGSVGElement, lanes: number, screenY: number): Road {
  let lo = 0;
  let hi = 1;
  let step = 1;
  let marks: RoadMark[] = [];
  let trail: number[] = [];
  let trailColor = COLORS.a;
  const cars: Car[] = [];
  const near = (lanes * LANE_WIDTH) / 2;
  const laneZ = (lane: number) => -near + (lane + 0.5) * LANE_WIDTH;
  const X = (x: number): number => ((x - lo) / (hi - lo)) * 2 * HALF_ROAD - HALF_ROAD;

  const picture = createPicture3d(
    svg,
    { cx: 200, cy: screenY, scale: 1, yaw: 0.1, pitch: 0.5 },
    (view) => {
      floor(view, -HALF_ROAD - 12, HALF_ROAD + 12, 0, 2 * near, '#475569');
      for (let lane = 1; lane < lanes; lane += 1) {
        for (let x = -HALF_ROAD; x < HALF_ROAD; x += 20) view.line([[x, 0, laneZ(lane) - LANE_WIDTH / 2], [x + 10, 0, laneZ(lane) - LANE_WIDTH / 2]], '#e2e8f0', 1.2, { bias: BEHIND / 2 });
      }
      const first = Math.ceil(lo / step - 1e-9);
      const last = Math.floor(hi / step + 1e-9);
      for (let i = first; i <= last; i += 1) {
        const value = i * step;
        view.line([[X(value), 0, near - 7], [X(value), 0, near]], '#e2e8f0', 1.2, { bias: BEHIND / 2 });
        view.label([X(value), -6, near], 'lm-muted', formatNumber(value, step < 1 ? 1 : 0), { dy: 12 });
      }
      view.label([HALF_ROAD + 10, -6, near], 'lm-muted', 'posisi x (m)', { dy: 24, anchor: 'end' });
      for (const x of trail) view.ball([X(x), 1, laneZ(lanes - 1) + 11], 2.4, trailColor);
      for (const mark of marks) {
        view.line([[X(mark.x), 0, -near], [X(mark.x), 26, -near], [X(mark.x), 26, near], [X(mark.x), 0, near]], mark.color, 1.4, { dash: '3 3' });
        if (mark.label) view.label([X(mark.x), 26, -near], 'lm-muted', mark.label, { dy: -5, fill: mark.color });
      }
      for (const car of cars) {
        const [x, z] = [X(car.x), laneZ(car.lane)];
        const k = CAR_SCALE;
        view.box([x, 8 * k, z], [40 * k, 9 * k, 18 * k], car.color, { bias: 1 });
        view.box([x - 2 * k, 16 * k, z], [22 * k, 7 * k, 15 * k], '#cbd5e1', { bias: 2 });
        for (const dx of [-12, 12]) view.wheel([x + dx * k, 4 * k, z + 9 * k], 4.5 * k, 3 * k, '#334155', { bias: 6, turn: -X(car.x) / (4.5 * k) });
        view.label([x, 20 * k, z], 'lm-strong', car.label, { dy: -5 });
      }
    },
    'lm-halo',
    { yaw: 0.2, pitch: [0.25, 0.7] },
  );

  return {
    setRange(newLo, newHi, newStep) {
      [lo, hi, step] = [newLo, newHi, newStep];
    },
    addCar(color, label, lane) {
      const car: Car = { x: 0, color, label, lane };
      cars.push(car);
      return car;
    },
    moveCar(car, x) {
      car.x = x;
    },
    setMarks(next) {
      marks = next;
    },
    setTrail(positions, color) {
      trail = positions;
      trailColor = color;
    },
    redraw: picture.redraw,
    resetView: picture.resetView,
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
