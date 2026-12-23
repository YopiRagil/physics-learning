// Shared drawing helpers for the rotation scenes (SVG, viewBox 0 0 400 300): small graphs against time and a solid
// turning body (ring, cylinder, sphere or rod) whose turn angle comes from the physics, never from the frame rate.
// Everything is positioned from plain numbers so no element can leave the stage.
import { formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Shape } from '../../../core/physics/rotation';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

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
.ro-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.ro-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.ro-ghost { fill: none; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.55; }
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

const SIDES = 28; // flat strips around a round body
const TRAIL = [[1, 0.12], [2 / 3, 0.22], [1 / 3, 0.34]]; // part of the trail angle and opacity of each faint copy

/** Is the outer side of this polygon turned to the camera? Corners run counter-clockwise seen from outside. */
function turnedToCamera(view: View3d, corners: Vec3[]): boolean {
  const [a, b, c] = corners.map(view.at);
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0;
}

/** Round body with its axis along z: a solid cylinder, or a ring when `inner` is above 0. Its front faces the learner. */
function tube(view: View3d, [x, y, z]: Vec3, outer: number, inner: number, width: number, color: string): void {
  const on = (i: number, r: number, side: number): Vec3 => [x + r * Math.cos((TWO_PI * i) / SIDES), y + r * Math.sin((TWO_PI * i) / SIDES), z + (side * width) / 2];
  for (let i = 0; i < SIDES; i += 1) {
    const light = 0.62 + 0.25 * Math.sin((TWO_PI * (i + 0.5)) / SIDES);
    const wall = [on(i, outer, -1), on(i + 1, outer, -1), on(i + 1, outer, 1), on(i, outer, 1)];
    if (turnedToCamera(view, wall)) view.face(wall, shade(color, light));
    if (inner <= 0) continue;
    const inside = [on(i, inner, 1), on(i + 1, inner, 1), on(i + 1, inner, -1), on(i, inner, -1)];
    if (turnedToCamera(view, inside)) view.face(inside, shade(color, 1.05 - light * 0.7), { bias: -1 });
  }
  const circle = (r: number) => Array.from({ length: SIDES + 1 }, (_, i) => on(i, r, 1));
  // one outline that runs around the outside and back around the hole
  view.face(inner > 0 ? [...circle(outer), ...circle(inner).reverse()] : circle(outer), shade(color, 0.92), { bias: 1 });
  for (const r of inner > 0 ? [outer, inner] : [outer]) view.line(circle(r), '#0f172a', 1, { bias: 2 });
}

/**
 * A ring, solid cylinder, solid sphere or thin rod with its axis along z, toward the learner; `radius` in px (for the rod:
 * half its length). A light mark shows the turn: `angle` in rad, counter-clockwise. `trail` (rad, with the sign of the turn, 0 for none) adds
 * faint copies of the mark behind it, so a fast spin reads as a blur instead of jumping between frames.
 */
export function drawBody(view: View3d, kind: Shape, center: Vec3, radius: number, width: number, angle: number, trail: number, color: string): void {
  const [x, y, z] = center;
  const front = z + width / 2 + 0.5;
  if (kind === 'cincin') tube(view, center, radius, radius * 0.74, width, color);
  if (kind === 'silinder') tube(view, center, radius, 0, width, color);
  if (kind === 'bola') view.ball(center, radius, color);
  const dot = Math.max(2, radius * 0.1);
  const mark = (at: number, opacity: number, bias: number) => {
    const [c, s] = [Math.cos(at), Math.sin(at)];
    if (kind === 'batang') {
      const height = Math.max(6, radius * 0.2);
      view.box(center, [2 * radius, height, height], color, { turn: at, opacity, bias });
      const tip = radius - height / 2;
      view.ball([x + tip * c, y + tip * s, z + height / 2], height * 0.24, '#f8fafc', { opacity, bias: bias + 20 });
      return;
    }
    // on the sphere the mark follows the surface from the front pole to near the edge
    const path: Vec3[] =
      kind === 'bola'
        ? Array.from({ length: 8 }, (_, i) => {
            const tilt = (i / 7) * 1.25;
            return [x + radius * Math.sin(tilt) * c, y + radius * Math.sin(tilt) * s, z + radius * Math.cos(tilt)];
          })
        : [[x, y, front], [x + radius * 0.86 * c, y + radius * 0.86 * s, front]];
    // the part of the mark that has turned to the far side is hidden
    const near = kind === 'bola' ? path.filter((p) => view.at(p).depth >= view.at(center).depth) : path;
    view.line(near, '#f8fafc', Math.max(1.5, radius * 0.05), { opacity, bias: bias + radius + 5 });
    if (near.length === path.length) view.ball(path[path.length - 1], dot, '#f8fafc', { opacity, bias: bias + radius + 6 });
  };
  if (Math.abs(trail) > 0.06) TRAIL.forEach(([part, opacity], i) => mark(angle - trail * part, opacity, i));
  mark(angle, 1, 4);
}
