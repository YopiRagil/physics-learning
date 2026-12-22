// Hohmann transfer between two coplanar circular orbits around one central body, the three-burn bi-elliptic alternative, positions
// along the transfer ellipse, and the interplanetary version (heliocentric transfer, phase angle, synodic period, departure burn from
// a low circular orbit around the Earth). SI units (m, s, m/s). The burns are instantaneous and tangential, the orbits are circular
// and coplanar, and only the gravity of the central body acts (of the patched-conic idea only the departure burn from a parking orbit is included; no capture at the target). Pure functions.

import { BODIES, G } from './constants';

/** Standard gravitational parameter GM of the Earth, m^3/s^2 (G times the NASA mass in constants.ts, about 3.986e14). */
export const MU_EARTH = G * BODIES.bumi.mass;

/** Nominal solar gravitational parameter GM, m^3/s^2 (IAU 2015 Resolution B3 nominal value). */
export const MU_SUN = 1.3271244e20;

/** Astronomical unit, m (exact, IAU 2012). */
export const ASTRONOMICAL_UNIT = 1.495978707e11;

/** Equatorial radius of the Earth, m (NASA, constants.ts). */
export const EARTH_RADIUS = BODIES.bumi.radius;

export type PlanetId = 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn';

/** Mean distance from the Sun, m: NASA Planetary Fact Sheet semi-major axes in 10^6 km, rounded textbook values. */
export const PLANET_ORBIT: Record<PlanetId, number> = {
  venus: 108.21e9,
  earth: 149.6e9,
  mars: 227.92e9,
  jupiter: 778.57e9,
  saturn: 1433.53e9,
};

/** Speed on a circular orbit of radius r, m/s: sqrt(mu / r). */
export function circularSpeed(mu: number, r: number): number {
  return Math.sqrt(mu / r);
}

/** Orbital period on a circular orbit of radius r (or an ellipse of semi-major axis r), s. */
export function orbitalPeriod(mu: number, r: number): number {
  return 2 * Math.PI * Math.sqrt((r * r * r) / mu);
}

/** Vis-viva speed at distance r on an orbit of semi-major axis a, m/s: sqrt(mu (2 / r - 1 / a)). */
export function visViva(mu: number, r: number, a: number): number {
  return Math.sqrt(mu * (2 / r - 1 / a));
}

export interface Hohmann {
  /** Semi-major axis of the transfer ellipse, m. */
  a: number;
  /** Eccentricity of the transfer ellipse. */
  e: number;
  /** Speed on the first circular orbit, m/s. */
  v1: number;
  /** Speed on the second circular orbit, m/s. */
  v2: number;
  /** Speed on the transfer ellipse at the departure point, m/s. */
  vDepart: number;
  /** Speed on the transfer ellipse at the arrival point, m/s. */
  vArrive: number;
  /** Signed change of speed at departure (positive = speed up), m/s. */
  dv1: number;
  /** Signed change of speed at arrival, m/s. */
  dv2: number;
  /** Total change of speed, |dv1| + |dv2|, m/s. */
  total: number;
  /** Flight time on half of the transfer ellipse, s. */
  time: number;
}

/** Hohmann transfer from a circular orbit of radius r1 to one of radius r2 (either larger or smaller). */
export function hohmann(mu: number, r1: number, r2: number): Hohmann {
  if (!(r1 > 0 && r2 > 0) || r1 === r2) throw new RangeError(`orbit radii must be positive and different, got ${r1} and ${r2}`);
  const a = (r1 + r2) / 2;
  const e = Math.abs(r2 - r1) / (r1 + r2);
  const v1 = circularSpeed(mu, r1);
  const v2 = circularSpeed(mu, r2);
  const vDepart = visViva(mu, r1, a);
  const vArrive = visViva(mu, r2, a);
  const dv1 = vDepart - v1;
  const dv2 = v2 - vArrive;
  return { a, e, v1, v2, vDepart, vArrive, dv1, dv2, total: Math.abs(dv1) + Math.abs(dv2), time: Math.PI * Math.sqrt((a * a * a) / mu) };
}

/** Total change of speed of the bi-elliptic transfer r1 -> rb -> r2 (rb >= r2 > r1), m/s, with three burns. */
export function biEllipticTotal(mu: number, r1: number, r2: number, rb: number): number {
  const a1 = (r1 + rb) / 2;
  const a2 = (r2 + rb) / 2;
  const d1 = visViva(mu, r1, a1) - circularSpeed(mu, r1);
  const d2 = visViva(mu, rb, a2) - visViva(mu, rb, a1);
  const d3 = Math.abs(circularSpeed(mu, r2) - visViva(mu, r2, a2));
  return Math.abs(d1) + Math.abs(d2) + d3;
}

/** Position on the Hohmann transfer ellipse t seconds after the departure burn (0 <= t <= time), metres, in a frame centred on the body with the departure point on the +x axis and the motion counter-clockwise. */
export function transferPosition(mu: number, r1: number, r2: number, t: number): { x: number; y: number; r: number } {
  const a = (r1 + r2) / 2;
  const e = Math.abs(r2 - r1) / (r1 + r2);
  const period = 2 * Math.PI * Math.sqrt((a * a * a) / mu);
  // Outward: departure at periapsis (time since periapsis = t). Inward: departure at apoapsis (time since periapsis = period/2 + t).
  const tp = r2 > r1 ? t : period / 2 + t;
  const meanAnomaly = ((2 * Math.PI * tp) / period) % (2 * Math.PI);
  let ea = meanAnomaly + e * Math.sin(meanAnomaly);
  for (let i = 0; i < 50; i++) ea -= (ea - e * Math.sin(ea) - meanAnomaly) / (1 - e * Math.cos(ea));
  const xp = a * (Math.cos(ea) - e);
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(ea);
  const sign = r2 > r1 ? 1 : -1;
  return { x: sign * xp, y: sign * yp, r: a * (1 - e * Math.cos(ea)) };
}

/** Phase angle in degrees (-180, 180] by which the target planet must lead the origin planet at departure: 180 - 360 t / T_target. */
export function departurePhaseAngle(mu: number, rOrigin: number, rTarget: number): number {
  const transfer = hohmann(mu, rOrigin, rTarget).time;
  const targetPeriod = orbitalPeriod(mu, rTarget);
  let phi = 180 - (360 * transfer) / targetPeriod;
  phi = ((((phi + 180) % 360) + 360) % 360) - 180;
  return phi === -180 ? 180 : phi;
}

/** Synodic period of two planets, s: 1 / |1/T1 - 1/T2|. */
export function synodicPeriod(period1: number, period2: number): number {
  return 1 / Math.abs(1 / period1 - 1 / period2);
}

/** Speed at the periapsis of the escape hyperbola that leaves a circular orbit of radius r around the Earth with excess speed vInf: sqrt(vInf^2 + 2 mu / r). */
export function hyperbolicPeriapsisSpeed(vInf: number, r: number): number {
  return Math.sqrt(vInf * vInf + (2 * MU_EARTH) / r);
}

/** Burn needed on a circular orbit of radius r around the Earth to leave with excess speed vInf, m/s. */
export function departureBurn(vInf: number, r: number): number {
  return hyperbolicPeriapsisSpeed(vInf, r) - circularSpeed(MU_EARTH, r);
}
