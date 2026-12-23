// Shared helpers for the double pendulum scenes (SVG, viewBox 0 0 400 300): cached trajectories, playback in real time that stops
// at 30 s, the 3D picture of a pendulum on its stand with its trail, and number formatting. Physics y points down, world y up.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { positions, simulate } from '../../../core/physics/double-pendulum';
import type { Params, State } from '../../../core/physics/double-pendulum';
import { stage } from '../../../core/stage3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type OrbitLimits, type Vec3, type View3d } from '../../../core/view3d';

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

const STYLE = '.dpe-curve { fill: none; stroke-width: 1.8; stroke-linejoin: round; }';

/** The kit for texts and graphs, the 3D view, and the turning of the picture (playedScene connects the redraw). */
export function mountStage(host: HTMLElement, ariaLabel: string, camera: Camera, limits: OrbitLimits) {
  const { kit, view, svg } = stage(host, ariaLabel, camera);
  kit.layer.before(svgEl('style', {}, STYLE));
  const turning = { redraw: (): void => {} };
  const orbit = attachOrbit(svg, camera, () => turning.redraw(), limits);
  return { kit, view, camera, turning, resetView: orbit.reset };
}

export type Stage = ReturnType<typeof mountStage>;
export type Kit = Stage['kit'];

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
export function playedScene<V>({ kit, turning, resetView }: Stage, initial: V, draw: (values: V, time: number) => Readout): Scene<V> {
  let values = initial;
  let time = 0;
  const render = (): Readout => {
    kit.clear();
    return { ...draw(values, time), done: time >= DURATION };
  };
  turning.redraw = () => void render();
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
      resetView();
      render();
    },
    destroy: kit.destroy,
  };
}

/** The pivot is the origin of the world; lengths are px. */
export interface Frame {
  /** Pixels per metre. */
  scale: number;
  /** Plane in which the pendulum swings; 0 by default. */
  z?: number;
  /** Paint order of a pendulum in front of another one. */
  bias?: number;
}

/** World point of a position in metres (physics y points down). */
export const place = ({ scale, z = 0 }: Frame, p: { x: number; y: number }): Vec3 => [p.x * scale, -p.y * scale, z];

/** Post behind the pendulum with an axle through the pivot, on a foot `drop` px below the pivot. */
export function drawStand(view: View3d, drop: number, reach: number): void {
  const back = -24;
  view.box([0, -drop - 4, back + 12], [104, 8, 58], '#334155', { bias: -3000 });
  view.box([0, (8 - drop) / 2, back], [9, drop + 8, 8], '#64748b', { bias: -2000 });
  view.line([[0, 0, back], [0, 0, reach]], '#94a3b8', 5, { bias: -1000 });
}

/** Path of the lower bob: the last `recent` seconds bright, and everything before that faint when `full` is set. */
export function drawTrail(view: View3d, frame: Frame, p: Params, run: Run, color: string, recent: number, full: boolean): void {
  if (run.index < 1) return;
  const split = Math.max(0, run.index - Math.round(recent / SAMPLE));
  const points = (from: number, to: number): Vec3[] => run.states.slice(from, to + 1).map((s) => place(frame, positions(p, s)[1]));
  if (full && split > 0) view.line(points(0, split), color, 1, { opacity: 0.35, bias: -500 });
  view.line([...points(split, run.index), place(frame, positions(p, run.shown)[1])], color, 2, { opacity: 0.9, bias: -400 });
}

export interface Look {
  rod: string;
  upper: string;
  lower: string;
  radius1: number;
  radius2: number;
}

export function drawPendulum(view: View3d, frame: Frame, p: Params, state: State, look: Look): void {
  const [first, second] = positions(p, state).map((position) => place(frame, position));
  const { z = 0, bias = 0 } = frame;
  const pivot: Vec3 = [0, 0, z];
  const rod = (from: Vec3, to: Vec3): void => {
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    view.box([from[0] + dx / 2, from[1] + dy / 2, z], [Math.hypot(dx, dy), 4, 4], look.rod, { turn: Math.atan2(dy, dx), bias });
  };
  rod(pivot, first);
  rod(first, second);
  view.ball(pivot, 3.5, '#94a3b8', { bias: bias + 20 });
  view.ball(first, look.radius1, look.upper, { bias: bias + 20 });
  view.ball(second, look.radius2, look.lower, { bias: bias + 30 });
}

/** Dot of a legend, flat on the stage. */
export function drawDot(kit: Kit, x: number, y: number, r: number, fill: string): void {
  kit.layer.append(svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill, stroke: '#0b1220', 'stroke-width': 1 }));
}
