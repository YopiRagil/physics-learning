// Shared drawing for the roller coaster scenes: rails with ties and supports, and the car.
import { pointAt, type TrackPoint } from '../../../core/physics/roller-coaster';
import type { Vec3, View3d } from '../../../core/view3d';

export { stage } from '../../../core/stage3d';

export const COLORS = { rail: '#f87171', potential: '#38bdf8', kinetic: '#4ade80', heat: '#fb923c', car: '#facc15', support: '#475569', weight: '#f87171', normal: '#4ade80', ground: '#1f3a2b' };

/** Maps metres on the track to the picture; z may move aside so that a loop does not run into itself. */
export interface Place {
  scale: number;
  x0: number;
  side: (s: number) => number;
}

export const placed = (place: Place, p: { s: number; x: number; y: number }, lift = 0, angle = 0): Vec3 => [
  (p.x - place.x0) * place.scale - lift * Math.sin(angle),
  p.y * place.scale + lift * Math.cos(angle) + 4,
  place.side(p.s),
];

const GAUGE = 5;

export function drawTrack(view: View3d, track: TrackPoint[], place: Place, options: { supports?: boolean; every?: number } = {}): void {
  const end = track[track.length - 1].s;
  const count = Math.round((end * place.scale) / 6);
  const points = Array.from({ length: count + 1 }, (_, i) => pointAt(track, (end * i) / count));
  for (let i = 0; i < count; i += 1) {
    const [a, b] = [placed(place, points[i]), placed(place, points[i + 1])];
    for (const dz of [-GAUGE, GAUGE]) view.line([[a[0], a[1], a[2] + dz], [b[0], b[1], b[2] + dz]], COLORS.rail, 1.8);
    view.line([[a[0], a[1], a[2] - GAUGE], [a[0], a[1], a[2] + GAUGE]], '#94a3b8', 1, { bias: -1 });
    // supports only under the parts where the rails are the right way up
    if (options.supports !== false && i % (options.every ?? 6) === 3 && a[1] > 8 && Math.cos(points[i].angle) > 0.2) view.line([[a[0], 0, a[2]], a], COLORS.support, 2, { bias: -12 });
  }
}

export function drawGround(view: View3d, left: number, right: number, depth = 34): void {
  view.face([[left, 0, -depth], [right, 0, -depth], [right, 0, depth], [left, 0, depth]], COLORS.ground, { bias: -600 });
}

/** Car centred 6 px above the rails; `angle` is its direction. Returns its centre. */
export function drawCar(view: View3d, at: Vec3, angle: number): Vec3 {
  view.box(at, [17, 8, 13], COLORS.car, { turn: angle, bias: 12 });
  const head = (dx: number): Vec3 => [at[0] + dx * Math.cos(angle) - 7 * Math.sin(angle), at[1] + dx * Math.sin(angle) + 7 * Math.cos(angle), at[2]];
  for (const dx of [-4, 4]) view.ball(head(dx), 2.8, '#f8fafc', { bias: 16 });
  return at;
}
