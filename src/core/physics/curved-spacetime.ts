// Curved spacetime: rooms that accelerate, geometry on a sphere, clocks in weak gravity, and paths around a mass.
// Orbit and light paths follow the Schwarzschild geodesic (du/dphi)^2 = 1/b^2 - (1 - u rs)(1/a^2 + u^2), u = 1/r.
import { MU_SUN } from './blackhole';
import { SPEED_OF_LIGHT } from './constants';

const DEG = Math.PI / 180;

// ---- closed room ----
export const EARTH_G = 9.8; // m/s^2, rounded as on the slider
export const ROOM_WIDTH = 3; // m
export const DROP = 2; // m
export const fallTime = (g: number) => (g > 0 ? Math.sqrt((2 * DROP) / g) : Infinity);
export const heightAt = (g: number, t: number) => Math.max(0, DROP - 0.5 * g * t * t);
/** How far a light beam drops while it crosses the room, m. */
export const lightDrop = (g: number) => 0.5 * g * (ROOM_WIDTH / SPEED_OF_LIGHT) ** 2;

// ---- sphere ----
export const GLOBE = 6371; // km, mean radius of Earth
export type Vector = [number, number, number];
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vector): Vector => {
  const length = Math.hypot(...a);
  return [a[0] / length, a[1] / length, a[2] / length];
};
const angle = (a: Vector, b: Vector) => Math.atan2(Math.hypot(...cross(a, b)), dot(a, b));

/** Point on the unit sphere; y points to the north pole. */
export const place = (latitude: number, longitude: number): Vector => [
  Math.cos(latitude * DEG) * Math.sin(longitude * DEG),
  Math.sin(latitude * DEG),
  Math.cos(latitude * DEG) * Math.cos(longitude * DEG),
];
/** Shortest way over the ground, km. */
export const groundDistance = (a: Vector, b: Vector) => GLOBE * angle(a, b);
/** Gap between two travellers who left the equator `gap` degrees apart and have both gone `km` straight north. */
export const travellersGap = (gap: number, km: number) => groundDistance(place(km / GLOBE / DEG, 0), place(km / GLOBE / DEG, gap));
export const QUARTER = (Math.PI / 2) * GLOBE; // km from the equator to the pole

function rotate(v: Vector, axis: Vector, turn: number): Vector {
  const c = cross(axis, v);
  const d = dot(axis, v) * (1 - Math.cos(turn));
  return [0, 1, 2].map((i) => v[i] * Math.cos(turn) + c[i] * Math.sin(turn) + axis[i] * d) as Vector;
}

/** Great circle from a to b in `parts` steps. */
export function greatCircle(a: Vector, b: Vector, parts: number): Vector[] {
  const axis = unit(cross(a, b));
  const total = angle(a, b);
  return Array.from({ length: parts + 1 }, (_, i) => rotate(a, axis, (total * i) / parts));
}

/** Inner angle at `at` between the great circles to `b` and `c`, degrees. */
const corner = (at: Vector, b: Vector, c: Vector) => angle(cross(at, b), cross(at, c)) / DEG;

/** Triangle of the pole and two points on one latitude, `wide` degrees apart. */
export function triangle(latitude: number, wide: number, middle = 0) {
  const points: [Vector, Vector, Vector] = [[0, 1, 0], place(latitude, middle - wide / 2), place(latitude, middle + wide / 2)];
  const [p, b, c] = points;
  const angles = [corner(p, b, c), corner(b, p, c), corner(c, p, b)];
  const excess = angles[0] + angles[1] + angles[2] - 180;
  return { points, angles, excess, area: excess * DEG * GLOBE ** 2, short: groundDistance(b, c), parallel: GLOBE * Math.cos(latitude * DEG) * wide * DEG };
}

/** An arrow carried round the triangle without ever being turned; it starts along the first side. */
export function carry(points: [Vector, Vector, Vector], parts: number): { at: Vector; arrow: Vector }[] {
  const steps: { at: Vector; arrow: Vector }[] = [];
  let at = points[0];
  let arrow = unit(cross(cross(points[0], points[1]), points[0]));
  for (let side = 0; side < 3; side += 1) {
    const goal = points[(side + 1) % 3];
    const axis = unit(cross(points[side], goal));
    const turn = angle(points[side], goal) / parts;
    for (let i = 0; i < parts; i += 1) {
      steps.push({ at, arrow });
      at = rotate(at, axis, turn);
      arrow = rotate(arrow, axis, turn);
    }
  }
  steps.push({ at, arrow });
  return steps;
}
export const turned = (a: Vector, b: Vector) => angle(a, b) / DEG;

// ---- clocks in weak gravity ----
export const G_FIELD = 9.81; // m/s^2
export const TRIP = 2; // s
/** Share by which a clock `height` metres higher runs faster. */
export const clockGain = (height: number) => (G_FIELD * height) / SPEED_OF_LIGHT ** 2;
export const FREE_FALL_TOP = (G_FIELD * TRIP ** 2) / 8; // m, height of a throw that lasts TRIP
export const tripHeight = (top: number, share: number) => 4 * top * share * (1 - share);
/** Extra time (s) on a clock that has gone `share` of a trip up to `top` and back, against a clock on the floor. */
export function tripGain(top: number, share = 1): { height: number; motion: number; total: number } {
  const c2 = SPEED_OF_LIGHT ** 2;
  const height = (TRIP * G_FIELD * top * (2 * share ** 2 - (4 / 3) * share ** 3)) / c2;
  const motion = (-TRIP * 8 * (top / TRIP) ** 2 * ((1 - (1 - 2 * share) ** 3) / 6)) / c2;
  return { height, motion, total: height + motion };
}

// ---- around a mass ----
export const ARCSEC = DEG / 3600;
export const SUN = { gm: MU_SUN, radius: 6.957e8 }; // m^3/s^2, m
export const schwarzschild = (gm: number) => (2 * gm) / SPEED_OF_LIGHT ** 2;
/** Weak-field turn of the perihelion in one orbit, rad: 6 pi GM / (c^2 p), with p = a (1 - e^2) in Schwarzschild radii. */
export const advanceFormula = (p: number) => (3 * Math.PI) / p;

export interface Planet {
  name: string;
  a: number; // m
  e: number;
  days: number;
}
export const PLANETS: Record<string, Planet> = {
  mercury: { name: 'Merkurius', a: 5.7909e10, e: 0.2056, days: 87.969 },
  venus: { name: 'Venus', a: 1.08209e11, e: 0.0067, days: 224.701 },
  earth: { name: 'Bumi', a: 1.49598e11, e: 0.0167, days: 365.256 },
};
/** Turn of the perihelion in a century of 36,525 days, arcseconds. */
export const advancePerCentury = ({ a, e, days }: Planet) => ((advanceFormula((a * (1 - e * e)) / schwarzschild(SUN.gm)) * 36525) / days) / ARCSEC;

export interface OrbitPoint {
  phi: number;
  r: number; // Schwarzschild radii
  time: number;
}

/** Orbit with nearest point p/(1+e) and farthest point p/(1-e), lengths in Schwarzschild radii: u'' = A - u + 1.5 u^2. */
export function orbitAround(p: number, e: number, turns: number, step = 0.01): { points: OrbitPoint[]; nearest: number[] } {
  const spin = 1 / ((2 / p) * (1 - (3 + e * e) / (2 * p))); // h^2/c^2 of this orbit
  const drive = 1 / (2 * spin);
  const f = (u: number) => drive - u + 1.5 * u * u;
  let [u, w, time, phi] = [(1 + e) / p, 0, 0, 0];
  const points: OrbitPoint[] = [{ phi, r: 1 / u, time }];
  const nearest = [0];
  while (nearest.length <= turns && phi < 40 * Math.PI) {
    const [k1, l1] = [w, f(u)];
    const [k2, l2] = [w + (step / 2) * l1, f(u + (step / 2) * k1)];
    const [k3, l3] = [w + (step / 2) * l2, f(u + (step / 2) * k2)];
    const [k4, l4] = [w + step * l3, f(u + step * k3)];
    const before = w;
    u += (step / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    w += (step / 6) * (l1 + 2 * l2 + 2 * l3 + l4);
    phi += step;
    time += step / (u * u);
    if (before > 0 && w <= 0) nearest.push(phi - (step * -w) / (before - w));
    points.push({ phi, r: 1 / u, time });
  }
  return { points, nearest };
}
/** Turn of the nearest point in one orbit from the full orbit equation, rad. */
export const advanceExact = (p: number, e: number) => orbitAround(p, e, 1, 0.005).nearest[1] - 2 * Math.PI;

/** Bending of light that passes `b` solar radii from the centre of the Sun, arcseconds. */
export const sunBending = (b: number) => (4 * SUN.gm) / (SPEED_OF_LIGHT ** 2 * b * SUN.radius) / ARCSEC;
/** Bending of light with nearest distance r0 (in Schwarzschild radii) from the full equation, rad. */
export function bendingExact(r0: number, parts = 4000): number {
  // u = (1 - s^2)/r0 removes the root at the nearest point
  let sum = 0;
  for (let i = 0; i < parts; i += 1) {
    const s = (i + 0.5) / parts;
    const u = (1 - s * s) / r0;
    sum += (2 * s) / r0 / Math.sqrt((1 - 1 / r0) / (r0 * r0) - u * u * (1 - u)) / parts;
  }
  return 2 * sum - Math.PI;
}
