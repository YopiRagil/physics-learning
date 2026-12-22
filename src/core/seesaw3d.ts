// A 3D seesaw shared by the rotation and statics modules: plank on a wedge, two loads, their weights and the distances on the
// floor, plus the way it tips. World units are px; the pivot is the origin and the plank turns about the z axis.
import { formatNumber } from './format';
import type { Vec3, View3d } from './view3d';

export interface SeesawLoad {
  /** Distance from the pivot along the plank, px. */
  distance: number;
  /** Side of the cube, px. */
  size: number;
  /** Length of the weight arrow, px. */
  weight: number;
  color: string;
  weightColor: string;
  massText: string;
  distanceText: string;
}

export interface SeesawPicture {
  halfPlank: number;
  /** Distance between two marks on the plank, px. */
  mark: number;
  pivotHeight: number;
  /** rad, positive when the right end goes down. */
  tilt: number;
  left: SeesawLoad;
  right: SeesawLoad;
  /** Where the right load would balance, px from the pivot; null when that is off the plank. */
  balance: number | null;
  balanceColor: string;
  /** CSS classes of the masses and the distances. */
  textClass: string;
  smallClass: string;
}

const PLANK = { thick: 7, wide: 34 };
const FLOOR_LABEL_Z = 58;

export function drawSeesaw(view: View3d, p: SeesawPicture): void {
  const { tilt, pivotHeight: h } = p;
  const half = p.halfPlank;
  /** Point `along` the plank and `lift` above its centre line. */
  const on = (along: number, lift: number, z = 0): Vec3 => [along * Math.cos(tilt) + lift * Math.sin(tilt), -along * Math.sin(tilt) + lift * Math.cos(tilt), z];
  const top = PLANK.thick / 2;
  view.face([[-half - 12, -h, -45], [half + 12, -h, -45], [half + 12, -h, 72], [-half - 12, -h, 72]], '#1e293b', { bias: -2000, stroke: '#475569' });
  view.prism([[0, -top], [-17, -h], [17, -h]], 0, 30, '#64748b', { bias: -300 });
  view.box([0, 0, 0], [2 * half, PLANK.thick, PLANK.wide], '#a16207', { turn: -tilt, bias: -100 });
  for (let d = p.mark; d <= half + 1e-6; d += p.mark) {
    for (const side of [-d, d]) view.line([on(side, top, -PLANK.wide / 2), on(side, top, PLANK.wide / 2)], '#fde68a', 0.8, { bias: 0, opacity: 0.7 });
  }
  if (p.balance !== null) {
    const s = p.right.size;
    const ring = (lift: number): Vec3[] => [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => on(p.balance! + (a * s) / 2, lift, (b * s) / 2));
    view.line(ring(top), p.balanceColor, 1.5, { dash: '4 3', bias: 60 });
    view.line(ring(top + s), p.balanceColor, 1.5, { dash: '4 3', bias: 60 });
    for (const [a, b] of [[-1, 1], [1, 1]]) view.line([on(p.balance + (a * s) / 2, top, (b * s) / 2), on(p.balance + (a * s) / 2, top + s, (b * s) / 2)], p.balanceColor, 1.5, { dash: '4 3', bias: 60 });
  }
  for (const [side, load] of [[-1, p.left], [1, p.right]] as [1 | -1, SeesawLoad][]) {
    const at = side * load.distance;
    const middle = on(at, top + load.size / 2);
    view.box(middle, [load.size, load.size, load.size], load.color, { turn: -tilt, bias: 100 });
    const front: Vec3 = [middle[0], middle[1], load.size / 2 + 1];
    view.arrow(front, [front[0], front[1] - load.weight, front[2]], load.weightColor, 4, { bias: 900 });
    view.label(on(at, top + load.size, -load.size / 2), p.textClass, load.massText, { dy: -5 });
    // distance on the floor in front of the seesaw
    const end = at * Math.cos(tilt);
    const floor = (x: number, z = FLOOR_LABEL_Z): Vec3 => [x, -h, z];
    view.line([floor(0), floor(end)], load.color, 1.5, { bias: -500 });
    view.line([floor(end, FLOOR_LABEL_Z - 8), floor(end, FLOOR_LABEL_Z + 8)], load.color, 1.5, { bias: -500 });
    view.label(floor(side * Math.max(34, Math.abs(end) / 2)), p.smallClass, load.distanceText, { dy: 13, fill: load.color });
  }
  view.line([[0, -h, FLOOR_LABEL_Z - 8], [0, -h, FLOOR_LABEL_Z + 8]], '#94a3b8', 1.5, { bias: -500 });
}

export interface Tipping {
  /** Real seconds until the run is over. */
  end: number;
  /** Tilt at real time t, rad. */
  tilt(t: number): number;
  /** How the picture relates to real time, e.g. "diperlambat 4,2×". */
  pace: string;
}

const HOLD = 0.5; // s, held level before the release
const FALL = 3; // s on screen from the release to the floor
const ROCK = { angle: (3 * Math.PI) / 180, period: 5 };

/**
 * Released from level: the net torque turns the plank with alpha = torque / inertia until its end meets the floor at `limit`.
 * A balanced plank does not turn by itself; it only rocks gently because someone touches it.
 */
export function tipping(netTorque: number, inertia: number, limit: number): Tipping {
  if (netTorque === 0) return { end: ROCK.period, pace: 'disentuh pelan', tilt: (t) => (t >= ROCK.period ? 0 : ROCK.angle * Math.sin((2 * Math.PI * t) / ROCK.period)) };
  const seconds = Math.sqrt((2 * limit * inertia) / Math.abs(netTorque));
  const slower = FALL / seconds;
  const factor = slower >= 1 ? slower : 1 / slower;
  return {
    end: HOLD + FALL,
    pace: factor < 1.05 ? 'waktu sebenarnya' : `${slower > 1 ? 'diperlambat' : 'dipercepat'} ${formatNumber(factor, 1)}×`,
    tilt: (t) => Math.sign(netTorque) * limit * Math.min(1, Math.max(0, (t - HOLD) / FALL)) ** 2,
  };
}
