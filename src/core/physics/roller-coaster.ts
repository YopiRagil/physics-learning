// Roller coaster physics: a car treated as a point that runs along a track. Heights in m, speeds in m/s, angles in rad.
import { STANDARD_GRAVITY } from './constants';

export const GRAVITY = STANDARD_GRAVITY;

/** One point of a track: s is the distance along it, `angle` the direction of travel and `curvature` 1/R (positive bends up). */
export interface TrackPoint {
  s: number;
  x: number;
  y: number;
  angle: number;
  curvature: number;
}

/** Track through equally dense points of a height function y(x). */
export function trackFromHeight(height: (x: number) => number, x0: number, x1: number, count = 600): TrackPoint[] {
  const step = (x1 - x0) / count;
  const points: TrackPoint[] = [];
  let s = 0;
  for (let i = 0; i <= count; i += 1) {
    const x = x0 + i * step;
    if (i > 0) s += Math.hypot(step, height(x) - height(x - step));
    const slope = (height(x + 1e-3) - height(x - 1e-3)) / 2e-3;
    const bend = (height(x + 1e-2) - 2 * height(x) + height(x - 1e-2)) / 1e-4;
    points.push({ s, x, y: height(x), angle: Math.atan(slope), curvature: bend / (1 + slope * slope) ** 1.5 });
  }
  return points;
}

/** Continues a track by `length` metres with the given curvature along the new part. */
export function extendTrack(track: TrackPoint[], length: number, curvature: (s: number) => number, count = 200): TrackPoint[] {
  const points = [...track];
  let { s, x, y, angle } = points[points.length - 1];
  const step = length / count;
  for (let i = 1; i <= count; i += 1) {
    const mid = angle + (curvature((i - 0.75) * step) * step) / 2;
    x += Math.cos(mid) * step;
    y += Math.sin(mid) * step;
    angle += curvature((i - 0.5) * step) * step;
    s += step;
    points.push({ s, x, y, angle, curvature: curvature(i * step) });
  }
  return points;
}

/** Point of the track at distance s, by linear interpolation. */
export function pointAt(track: TrackPoint[], s: number): TrackPoint {
  let low = 0;
  let high = track.length - 1;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (track[mid].s <= s) low = mid;
    else high = mid;
  }
  const [a, b] = [track[low], track[high]];
  const f = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s)));
  const mix = (p: number, q: number) => p + (q - p) * f;
  return { s: mix(a.s, b.s), x: mix(a.x, b.x), y: mix(a.y, b.y), angle: mix(a.angle, b.angle), curvature: mix(a.curvature, b.curvature) };
}

export interface RideSample {
  time: number;
  s: number;
  speed: number; // signed: negative when the car rolls back
  /** Energy turned into heat so far, per kg. */
  heat: number;
}

/**
 * Motion along the track with rolling friction mu (the extra friction in curves is neglected, so the loss per metre of
 * horizontal distance is mu g). Ends at either end of the track, when the car comes to rest, or after `limit` seconds.
 */
export function ride(track: TrackPoint[], startSpeed: number, mu: number, limit = 60): RideSample[] {
  const dt = 0.002;
  const end = track[track.length - 1].s;
  const samples: RideSample[] = [{ time: 0, s: 0, speed: startSpeed, heat: 0 }];
  let s = 0;
  let speed = startSpeed;
  let heat = 0;
  const total = GRAVITY * track[0].y + startSpeed ** 2 / 2;
  for (let i = 1; i * dt <= limit; i += 1) {
    const here = pointAt(track, s);
    const drive = -GRAVITY * Math.sin(here.angle);
    const grip = mu * GRAVITY * Math.abs(Math.cos(here.angle));
    if (Math.abs(speed) < 0.01 && Math.abs(drive) <= grip && i > 1) break;
    const next = speed + (drive - grip * Math.sign(speed)) * dt;
    const move = ((speed + next) / 2) * dt;
    s += move;
    heat += grip * Math.abs(move);
    // the size of the speed follows from the energy left, so rounding errors cannot build up
    const left = 2 * (total - heat - GRAVITY * pointAt(track, Math.max(0, s)).y);
    speed = left > 0.05 ? Math.sign(next) * Math.sqrt(left) : next;
    if (i % 5 === 0 || s >= end || s <= 0) samples.push({ time: i * dt, s: Math.min(end, Math.max(0, s)), speed, heat });
    if (s >= end || s <= 0) break;
  }
  return samples;
}

/** Track force per weight pressing the rider into the seat ("g-force"): v^2 kappa / g + cos(angle). Negative: held by the harness. */
export const seatForce = (speed: number, curvature: number, angle: number) => (speed * speed * curvature) / GRAVITY + Math.cos(angle);

/** Lowest start height that keeps a car on a frictionless circular loop: 5/2 R. */
export const minimumStart = (radius: number) => 2.5 * radius;

/**
 * Where a car without locking wheels leaves a circular loop, as an angle from the bottom; null when it stays on all the way or
 * rolls back (start below the centre of the loop). From v^2 / R = -g cos(angle).
 */
export function leavingAngle(start: number, radius: number): number | null {
  if (start >= minimumStart(radius) || start <= radius) return null;
  return Math.acos((-2 * (start / radius - 1)) / 3);
}

/** Teardrop loop of the given height: the curvature grows evenly, kappa = rate s, up to the top and shrinks evenly after it. */
export function clothoid(height: number): { rate: number; half: number } {
  // for rate = 1 the direction is s^2 / 2 and reaches pi (upside down) at s = sqrt(2 pi)
  const end = Math.sqrt(2 * Math.PI);
  const n = 2000;
  let unit = 0;
  for (let i = 0; i < n; i += 1) unit += Math.sin((((i + 0.5) * end) / n) ** 2 / 2) * (end / n);
  const scale = height / unit;
  return { rate: 1 / (scale * scale), half: end * scale };
}
