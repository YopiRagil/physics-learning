// Satellite navigation: ranging from signal travel time, position in a plane from circles, orbit speed and period, and the two
// relativistic clock-rate offsets of a satellite clock against a ground clock (weak field, circular orbit, ground speed neglected).

import { BODIES, G, SPEED_OF_LIGHT } from './constants';

export const EARTH_MU = G * BODIES.bumi.mass;
export const EARTH_RADIUS = 6.371e6;
/** GPS orbit radius from the Earth's centre, m (semi-major axis about 26 560 km). */
export const GPS_ORBIT_RADIUS = 2.656e7;
export const SECONDS_PER_DAY = 86400;

/** Distance travelled by the radio signal in time t (s). */
export function signalDistance(time: number): number {
  return SPEED_OF_LIGHT * time;
}

export function orbitSpeed(radius: number): number {
  return Math.sqrt(EARTH_MU / radius);
}

export function orbitPeriod(radius: number): number {
  return 2 * Math.PI * Math.sqrt(radius ** 3 / EARTH_MU);
}

/** Microseconds per day gained (+) or lost (-) by the satellite clock: speed (special), gravity (general) and their sum. */
export function clockOffsets(radius: number): { speed: number; gravity: number; net: number } {
  const c2 = SPEED_OF_LIGHT * SPEED_OF_LIGHT;
  const speed = (-EARTH_MU / radius / (2 * c2)) * SECONDS_PER_DAY * 1e6;
  const gravity = ((EARTH_MU / c2) * (1 / EARTH_RADIUS - 1 / radius)) * SECONDS_PER_DAY * 1e6;
  return { speed, gravity, net: speed + gravity };
}

export interface Point {
  x: number;
  y: number;
}

/** Position from distances to three non-collinear points in a plane (linearised circle equations). */
export function trilaterate(centres: [Point, Point, Point], distances: [number, number, number]): Point {
  const [a, b, c] = centres;
  const [da, db, dc] = distances;
  const a11 = 2 * (b.x - a.x);
  const a12 = 2 * (b.y - a.y);
  const a21 = 2 * (c.x - a.x);
  const a22 = 2 * (c.y - a.y);
  const b1 = da * da - db * db + b.x * b.x - a.x * a.x + b.y * b.y - a.y * a.y;
  const b2 = da * da - dc * dc + c.x * c.x - a.x * a.x + c.y * c.y - a.y * a.y;
  const det = a11 * a22 - a12 * a21;
  return { x: (b1 * a22 - a12 * b2) / det, y: (a11 * b2 - a21 * b1) / det };
}
