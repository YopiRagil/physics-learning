// Shared helpers for the double pendulum scenes (SVG, viewBox 0 0 400 300): cached trajectories, playback in real time that stops
// at 30 s, drawing of a pendulum with its trail, and number formatting. Physics y points down, like the SVG y axis.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { positions, simulate } from '../../../core/physics/double-pendulum';
import type { Params, State } from '../../../core/physics/double-pendulum';
import { createKit } from '../../../core/scene-kit';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';

export const DURATION = 30; // s
export const SAMPLE = 0.02; // s

export const COLORS = {
  upper: '#60a5fa',
  lower: '#fb923c',
  first: '#38bdf8',
  second: '#fb923c',
  rod: '#cbd5e1',
  mark: '#facc15',
  kinetic: '#facc15',
  potential: '#38bdf8',
  total: '#4ade80',
};

const STYLE = `
.dpe-rod { fill: none; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.dpe-trail { fill: none; stroke-width: 1; stroke-linejoin: round; opacity: 0.35; }
.dpe-recent { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; opacity: 0.9; }
.dpe-guide { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; }
.dpe-curve { fill: none; stroke-width: 1.8; stroke-linejoin: round; }
`;

export type Kit = ReturnType<typeof createKit>;

export function mountKit(host: HTMLElement, ariaLabel: string): Kit {
  const kit = createKit(host, ariaLabel);
  kit.layer.before(svgEl('style', {}, STYLE));
  return kit;
}

export const radians = (degrees: number): number => (degrees * Math.PI) / 180;

/** Released from rest at the given angles, degrees. */
export const atRest = (theta1: number, theta2: number): State => [radians(theta1), radians(theta2), 0, 0];

const withMinus = (text: string): string => text.replace(/^-/, '−');
export const fixed = (value: number, digits: number): string => withMinus(formatFixed(value, digits));
export const plain = (value: number, digits = 3): string => withMinus(formatNumber(value, digits));
/** Distance in metres: scientific notation below 1 cm. */
export const distance = (value: number): string => (value < 0.01 ? formatSci(value, 2) : formatFixed(value, 3));

/** Angle in degrees brought back to -180..180 (both ends are kept as they are). */
export function wrapDegrees(angle: number): number {
  const degrees = (angle * 180) / Math.PI;
  return Math.abs(degrees) <= 180 + 1e-6 ? degrees : degrees - 360 * Math.ceil(degrees / 360 - 0.5);
}

// One 30 s run takes roughly 15 ms on a laptop, so the latest runs are kept and shared by all scenes.
const cache = new Map<string, State[]>();
const CACHE_SIZE = 8;

function trajectory(p: Params, start: State): State[] {
  const key = [p.m1, p.m2, p.l1, p.l2, ...start].join('|');
  let states = cache.get(key);
  if (!states) {
    states = simulate(p, start, DURATION, SAMPLE);
    if (cache.size >= CACHE_SIZE) cache.delete(cache.keys().next().value as string);
    cache.set(key, states);
  }
  return states;
}

export interface Run {
  states: State[];
  /** Latest sample at or before the current time; readouts use this state. */
  index: number;
  /** State between two samples, for smooth drawing only. */
  shown: State;
}

/** The run at `time`. At time 0 nothing is integrated, so dragging a slider stays cheap. */
export function runAt(p: Params, start: State, time: number): Run {
  if (time <= 0) return { states: [start], index: 0, shown: start };
  const states = trajectory(p, start);
  const position = Math.min(time / SAMPLE, states.length - 1);
  const index = Math.floor(position + 1e-6);
  const a = states[index];
  const b = states[Math.min(index + 1, states.length - 1)];
  const f = Math.max(0, position - index);
  return { states, index, shown: a.map((value, i) => value + (b[i] - value) * f) as State };
}

/** Scene that plays from 0 to 30 s in real time, starts again when a slider changes, and reports done at the end. */
export function playedScene<V>(kit: Kit, initial: V, draw: (values: V, time: number) => Readout): Scene<V> {
  let values = initial;
  let time = 0;
  const render = (): Readout => {
    kit.clear();
    return { ...draw(values, time), done: time >= DURATION };
  };
  return {
    update(next) {
      values = next;
      time = 0;
      return render();
    },
    tick(dt) {
      time = Math.min(DURATION, time + dt);
      return render();
    },
    reset() {
      time = 0;
      render();
    },
    destroy: kit.destroy,
  };
}

export interface Frame {
  x: number;
  y: number;
  /** Pixels per metre. */
  scale: number;
}

const point = (frame: Frame, p: { x: number; y: number }): string =>
  `${(frame.x + p.x * frame.scale).toFixed(1)},${(frame.y + p.y * frame.scale).toFixed(1)}`;

/** Path of the lower bob: the last `recent` seconds bright, and everything before that faint when `full` is set. */
export function drawTrail(kit: Kit, frame: Frame, p: Params, run: Run, color: string, recent: number, full: boolean): void {
  if (run.index < 1) return;
  const split = Math.max(0, run.index - Math.round(recent / SAMPLE));
  const points = (from: number, to: number): string[] => run.states.slice(from, to + 1).map((s) => point(frame, positions(p, s)[1]));
  if (full && split > 0) kit.layer.append(svgEl('polyline', { class: 'dpe-trail', points: points(0, split).join(' '), stroke: color }));
  const tip = point(frame, positions(p, run.shown)[1]);
  kit.layer.append(svgEl('polyline', { class: 'dpe-recent', points: [...points(split, run.index), tip].join(' '), stroke: color }));
}

export interface Look {
  rod: string;
  upper: string;
  lower: string;
  radius1: number;
  radius2: number;
}

export function drawPendulum(kit: Kit, frame: Frame, p: Params, state: State, look: Look): void {
  const [first, second] = positions(p, state);
  const points = [`${frame.x},${frame.y}`, point(frame, first), point(frame, second)].join(' ');
  kit.layer.append(svgEl('polyline', { class: 'dpe-rod', points, stroke: look.rod }));
  drawDot(kit, frame.x, frame.y, 3, '#94a3b8');
  drawDot(kit, frame.x + first.x * frame.scale, frame.y + first.y * frame.scale, look.radius1, look.upper);
  drawDot(kit, frame.x + second.x * frame.scale, frame.y + second.y * frame.scale, look.radius2, look.lower);
}

export function drawDot(kit: Kit, x: number, y: number, r: number, fill: string): void {
  kit.layer.append(svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill, stroke: '#0b1220', 'stroke-width': 1 }));
}
