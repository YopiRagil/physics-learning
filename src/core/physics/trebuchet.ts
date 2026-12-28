// Planar counterweight trebuchet with rigid parts and no friction or air drag. SI units, angles in rad.
// theta: angle of the long arm before upright (it falls from START to 0 and beyond as the arm swings clockwise).
// phi: hanger of the weight from straight down. psi: sling from the arm tip to the ball, counter-clockwise from horizontal.
// Euler-Lagrange equations written as M(q) a = F(q, v), integrated with fixed-step fourth-order Runge-Kutta.

import { STANDARD_GRAVITY as G } from './constants';

/** Example machine, not a historical one. The arm tip starts on the ground, which fixes the height of the axle. */
export const MACHINE = { short: 0.5, long: 2, hanger: 0.5, ball: 1, beamPerMetre: 2 };
export const START = (3 * Math.PI) / 4;

export interface Build {
  weight: number; // kg
  ball: number; // kg
  short: number; // m, axle to weight
  long: number; // m, axle to tip
  hanger: number; // m, 0: the weight is fixed to the arm
  sling: number; // m, 0: the ball lies in a cup on the tip
}
type Vec = [number, number];
export interface Frame {
  t: number;
  theta: number;
  tip: Vec; // positions from the axle
  end: Vec;
  load: Vec;
  ball: Vec;
  ballV: Vec;
  onGround: boolean;
  /** Energies, J. Zero for heights: start of the ball and the arm, lowest point of the weight. */
  energy: { height: number; swing: number; arm: number; ball: number };
}

export const build = (part: Partial<Build>): Build => ({ weight: 50, ball: MACHINE.ball, short: MACHINE.short, long: MACHINE.long, hanger: 0, sling: 0, ...part });
export const beamMass = (b: Build) => MACHINE.beamPerMetre * (b.short + b.long);
export const axleHeight = (b: Build) => b.long * Math.cos(Math.PI - START);
/** Greatest height the weight can fall, m. */
export const drop = (b: Build) => b.short * (1 - Math.cos(START));
export const supply = (b: Build) => b.weight * G * drop(b);
/** Range if every joule of the weight went into the ball, thrown at 45 degrees over flat ground: 2 (M/m) h. */
export const idealRange = (b: Build) => (2 * b.weight * drop(b)) / b.ball;
/** Does the weight win from the ball and the long arm at the start? */
export const starts = (b: Build) => b.weight * b.short > b.ball * b.long + (beamMass(b) * (b.long - b.short)) / 2;

/** Solves the small linear system in place (Gauss with pivoting). */
function solve(m: number[][]): number[] {
  const n = m.length;
  for (let i = 0; i < n; i += 1) {
    let p = i;
    for (let r = i + 1; r < n; r += 1) if (Math.abs(m[r][i]) > Math.abs(m[p][i])) p = r;
    [m[i], m[p]] = [m[p], m[i]];
    for (let r = i + 1; r < n; r += 1) {
      const f = m[r][i] / m[i][i];
      for (let c = i; c <= n; c += 1) m[r][c] -= f * m[i][c];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i -= 1) x[i] = (m[i][n] - m[i].reduce((sum, value, c) => (c > i && c < n ? sum + value * x[c] : sum), 0)) / m[i][i];
  return x;
}

type State = { q: number[]; v: number[] };

function machine(b: Build) {
  const hung = b.hanger > 0;
  const slung = b.sling > 0;
  const mb = beamMass(b);
  const lead = (b.long - b.short) / 2; // axle to the middle of the arm
  const inertia = mb * ((b.long + b.short) ** 2 / 12 + lead ** 2);
  const [iPhi, iPsi] = [1, hung ? 2 : 1];
  const size = 1 + Number(hung) + Number(slung);
  /** Position, derivative by each coordinate and velocity-squared part of the acceleration of a point. */
  const points = (q: number[], v: number[]) => {
    const [sin, cos] = [Math.sin(q[0]), Math.cos(q[0])];
    const w2 = v[0] * v[0];
    const row = () => Array.from({ length: size }, (): Vec => [0, 0]);
    const load = { at: [b.short * sin, -b.short * cos] as Vec, d: row(), c: [-b.short * sin * w2, b.short * cos * w2] as Vec };
    load.d[0] = [b.short * cos, b.short * sin];
    const end: Vec = [load.at[0], load.at[1]];
    if (hung) {
      const [s, c, u] = [Math.sin(q[iPhi]), Math.cos(q[iPhi]), v[iPhi] ** 2];
      load.at = [end[0] + b.hanger * s, end[1] - b.hanger * c];
      load.d[iPhi] = [b.hanger * c, b.hanger * s];
      load.c = [load.c[0] - b.hanger * s * u, load.c[1] + b.hanger * c * u];
    }
    const tip: Vec = [-b.long * sin, b.long * cos];
    const ball = { at: [tip[0], tip[1]] as Vec, d: row(), c: [b.long * sin * w2, -b.long * cos * w2] as Vec };
    ball.d[0] = [-b.long * cos, -b.long * sin];
    if (slung) {
      const [s, c, u] = [Math.sin(q[iPsi]), Math.cos(q[iPsi]), v[iPsi] ** 2];
      ball.at = [tip[0] + b.sling * c, tip[1] + b.sling * s];
      ball.d[iPsi] = [-b.sling * s, b.sling * c];
      ball.c = [ball.c[0] - b.sling * c * u, ball.c[1] - b.sling * s * u];
    }
    return { load, ball, end, tip };
  };
  /** Accelerations; `floor` keeps the ball at its height and returns the push of the ground as the last number. */
  const accelerate = ({ q, v }: State, ball: number, floor: boolean, brake: number): number[] => {
    const p = points(q, v);
    // after the release the empty sling keeps a tiny mass so that the equations stay solvable
    const parts = [{ m: b.weight, ...p.load }, { m: Math.max(ball, 1e-3), ...p.ball }];
    const rows = Array.from({ length: size }, (_, i) => {
      const line = Array.from({ length: size }, (_, j) => parts.reduce((sum, k) => sum + k.m * (k.d[i][0] * k.d[j][0] + k.d[i][1] * k.d[j][1]), i + j === 0 ? inertia : 0));
      const force = parts.reduce((sum, k) => sum - k.m * (k.d[i][0] * k.c[0] + k.d[i][1] * (k.c[1] + G)), i === 0 ? mb * G * lead * Math.sin(q[0]) : 0) - brake * v[i] * (i === iPsi && slung ? 1e-3 : 1);
      return [...line, ...(floor ? [-p.ball.d[i][1]] : []), force];
    });
    if (floor) rows.push([...p.ball.d.map((d) => d[1]), 0, -p.ball.c[1]]);
    return solve(rows);
  };
  const step = (s: State, dt: number, ball: number, floor: boolean, brake: number): State => {
    const add = (f: number, dq: number[], dv: number[]): State => ({ q: s.q.map((x, i) => x + f * dq[i]), v: s.v.map((x, i) => x + f * dv[i]) });
    const k1 = accelerate(s, ball, floor, brake);
    const s2 = add(dt / 2, s.v, k1);
    const k2 = accelerate(s2, ball, floor, brake);
    const s3 = add(dt / 2, s2.v, k2);
    const k3 = accelerate(s3, ball, floor, brake);
    const s4 = add(dt, s3.v, k3);
    const k4 = accelerate(s4, ball, floor, brake);
    return add(dt / 6, s.v.map((x, i) => x + 2 * s2.v[i] + 2 * s3.v[i] + s4.v[i]), k1.map((x, i) => x + 2 * k2[i] + 2 * k3[i] + k4[i]));
  };
  const frame = (t: number, { q, v }: State, onGround: boolean): Frame => {
    const p = points(q, v);
    const speed = (d: Vec[]): Vec => [d.reduce((sum, x, i) => sum + x[0] * v[i], 0), d.reduce((sum, x, i) => sum + x[1] * v[i], 0)];
    const [lv, bv] = [speed(p.load.d), speed(p.ball.d)];
    const low = -b.short - b.hanger;
    return {
      t,
      theta: q[0],
      tip: p.tip,
      end: p.end,
      load: p.load.at,
      ball: p.ball.at,
      ballV: bv,
      onGround,
      energy: {
        height: b.weight * G * (p.load.at[1] - low),
        swing: 0.5 * b.weight * (lv[0] ** 2 + lv[1] ** 2),
        arm: 0.5 * inertia * v[0] ** 2 + mb * G * lead * (Math.cos(q[0]) - Math.cos(START)),
        ball: b.ball * (0.5 * (bv[0] ** 2 + bv[1] ** 2) + G * (p.ball.at[1] + axleHeight(b))),
      },
    };
  };
  const first: State = { q: [START, ...(hung ? [0] : []), ...(slung ? [0] : [])], v: new Array<number>(size).fill(0) };
  return { accelerate, step, frame, first, size, slung };
}

export const STEP = 0.001; // s
const LIMIT = 4; // s

/** Direction of the ball above the horizontal, rad: it falls from above 90 degrees to 0 and below while the ball rounds the top. */
export const elevation = (f: Frame) => Math.atan2(f.ballV[1], f.ballV[0]);
/** Horizontal distance from the release point to the landing point on flat ground, no air drag. */
export function flight(b: Build, f: Frame) {
  const up = f.ball[1] + axleHeight(b);
  const time = (f.ballV[1] + Math.sqrt(Math.max(0, f.ballV[1] ** 2 + 2 * G * up))) / G;
  return { time, range: f.ballV[0] * time, height: up };
}

export interface Swing {
  b: Build;
  frames: Frame[]; // every STEP, ball still attached, until the ball flies level or lower
  states: State[];
}

/** The throw with the ball attached, from rest until the ball would leave horizontally. */
export function swing(b: Build): Swing {
  const m = machine(b);
  let state = m.first;
  let floor = m.slung;
  const frames = [m.frame(0, state, floor)];
  const states = [state];
  if (!starts(b)) return { b, frames, states };
  for (let i = 1; i * STEP < LIMIT; i += 1) {
    if (floor && m.accelerate(state, b.ball, true, 0)[m.size] <= 0) floor = false;
    state = m.step(state, STEP, b.ball, floor, 0);
    const f = m.frame(i * STEP, state, floor);
    frames.push(f);
    states.push(state);
    if (!floor && f.ballV[0] > 0 && f.ballV[1] <= 0) break;
  }
  return { b, frames, states };
}

/** Index of the frame in which the ball flies forward closest to `angle`; -1 if that never happens. */
export function releaseIndex(s: Swing, angle: number): number {
  const k = s.frames.findIndex((f) => !f.onGround && f.ballV[0] > -1e-9 && Math.hypot(...f.ballV) > 0.1 && elevation(f) <= angle + 1e-9);
  return k > 0 && !s.frames[k - 1].onGround && elevation(s.frames[k - 1]) - angle < angle - elevation(s.frames[k]) ? k - 1 : k;
}

/** Ranges for every release direction, from late (0) to early (90 degrees). */
export function ranges(s: Swing, count = 60): { angle: number; range: number }[] {
  return Array.from({ length: count + 1 }, (_, i) => (i / count) * (Math.PI / 2)).flatMap((angle) => {
    const k = releaseIndex(s, angle);
    if (k < 0) return [];
    // straight line between two neighbouring frames, so that the curve is smooth
    const here = elevation(s.frames[k]);
    const other = s.frames[here > angle ? k + 1 : k - 1];
    const range = flight(s.b, s.frames[k]).range;
    const share = other && !other.onGround ? (angle - here) / (elevation(other) - here) : 0;
    return [{ angle, range: share > 0 && share < 1 ? range + share * (flight(s.b, other).range - range) : range }];
  });
}

/** Motion after the release. The braking is only for the picture. */
export function after(s: Swing, index: number, seconds: number): Frame[] {
  const m = machine(s.b);
  let state = s.states[index];
  const out: Frame[] = [];
  const brake = 0.6 * s.b.weight * s.b.short;
  for (let i = 1; i <= seconds / (2 * STEP); i += 1) {
    state = m.step(state, 2 * STEP, 0, false, brake * Math.min(1, i / 200));
    out.push(m.frame(i * 2 * STEP, state, false));
  }
  return out;
}

/** Weight fixed to the arm, no sling, ball leaving at 45 degrees: energy conservation gives everything without time steps. */
export function plainThrow(b: Build) {
  const angle = Math.PI / 4;
  const mb = beamMass(b);
  const lead = (b.long - b.short) / 2;
  const beam = mb * ((b.long + b.short) ** 2 / 12 + lead ** 2);
  const inertia = b.weight * b.short ** 2 + b.ball * b.long ** 2 + beam;
  const turn = Math.cos(angle) - Math.cos(START);
  const work = G * turn * (b.weight * b.short - b.ball * b.long - mb * lead);
  const spin = Math.sqrt(Math.max(0, (2 * work) / inertia));
  const speed = spin * b.long;
  const up = b.long * turn;
  const vy = speed * Math.SQRT1_2;
  return { speed, range: starts(b) ? (vy * (vy + Math.sqrt(vy * vy + 2 * G * up))) / G : 0 };
}
