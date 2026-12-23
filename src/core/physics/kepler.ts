// Kepler's three laws and the effective potential behind them. Distances in au, times in years, unless the name says otherwise.
// See docs/specs/2026-12-23-kepler-design.md.
import { ASTRONOMICAL_UNIT, MU_SUN, visViva } from './hohmann';

export interface Planet {
  name: string;
  a: number; // au
  e: number;
  days: number; // period
  color: string;
}
export const PLANETS: Record<string, Planet> = {
  mercury: { name: 'Merkurius', a: 0.3871, e: 0.2056, days: 87.97, color: '#a8a29e' },
  venus: { name: 'Venus', a: 0.72333, e: 0.0068, days: 224.7, color: '#fde68a' },
  earth: { name: 'Bumi', a: 1, e: 0.0167, days: 365.26, color: '#38bdf8' },
  mars: { name: 'Mars', a: 1.52366, e: 0.0934, days: 686.98, color: '#f87171' },
  jupiter: { name: 'Jupiter', a: 5.20336, e: 0.0484, days: 4332.82, color: '#d6a77a' },
  saturn: { name: 'Saturnus', a: 9.53707, e: 0.0541, days: 10755.7, color: '#fcd34d' },
  uranus: { name: 'Uranus', a: 19.1913, e: 0.0472, days: 30687.15, color: '#67e8f9' },
  neptune: { name: 'Neptunus', a: 30.069, e: 0.0086, days: 60190.03, color: '#818cf8' },
};

/** Period in years around a star of `mass` Suns. */
export const periodOf = (a: number, mass = 1) => Math.sqrt(a ** 3 / mass);

/** Eccentric anomaly in rad for a share 0..1 of the period since the nearest point (Kepler's equation, Newton's method). */
export function anomalyAt(share: number, e: number): number {
  const mean = 2 * Math.PI * share;
  let E = e > 0.6 ? Math.PI * (1 + 2 * Math.floor(share)) : mean;
  for (let i = 0; i < 30; i += 1) E -= (E - e * Math.sin(E) - mean) / (1 - e * Math.cos(E));
  return E;
}

/** Place with the Sun at the origin and the nearest point on the +x side. */
export function placeAt(a: number, e: number, share: number) {
  const E = anomalyAt(share, e);
  return { x: a * (Math.cos(E) - e), y: a * Math.sqrt(1 - e * e) * Math.sin(E), r: a * (1 - e * Math.cos(E)) };
}

/** km/s around the Sun */
export const speedAt = (r: number, a: number) => visViva(MU_SUN, r * ASTRONOMICAL_UNIT, a * ASTRONOMICAL_UNIT) / 1000;

/** Area of the ellipse in au^2. */
export const ellipseArea = (a: number, e: number) => Math.PI * a * a * Math.sqrt(1 - e * e);

// Launch from 1 au: energies per kilogram in MJ, speeds in units of the circular speed there.
const UNIT = MU_SUN / ASTRONOMICAL_UNIT / 1e6; // MJ/kg, equals the circular speed squared
export const CIRCULAR = Math.sqrt(UNIT * 1e6) / 1000; // km/s

export interface Launch {
  energy: number; // MJ/kg
  spin: number; // angular momentum over that of the circular orbit
  e: number;
  nearest: number; // au
  farthest: number; // au, Infinity when it escapes
}
export function launch(ratio: number, angleDeg: number): Launch {
  const spin = ratio * Math.cos((angleDeg * Math.PI) / 180);
  const energy = ratio * ratio / 2 - 1;
  const e = Math.sqrt(Math.max(0, 1 + 2 * energy * spin * spin));
  const p = spin * spin;
  return { energy: energy * UNIT, spin, e, nearest: p / (1 + e), farthest: e < 1 - 1e-9 ? p / (1 - e) : Infinity };
}
/** Effective potential in MJ/kg. */
export const effective = (r: number, spin: number) => UNIT * ((spin * spin) / (2 * r * r) - 1 / r);

export interface Step {
  t: number; // years
  x: number;
  y: number;
  r: number;
  v: number; // km/s
}
/** Path after the launch: one turn, or until it is `far` au away. */
export function track(ratio: number, angleDeg: number, far: number): Step[] {
  const { farthest, nearest } = launch(ratio, angleDeg);
  const period = Number.isFinite(farthest) ? ((farthest + nearest) / 2) ** 1.5 : Infinity;
  const angle = (angleDeg * Math.PI) / 180;
  let [x, y, vx, vy, t] = [1, 0, ratio * Math.sin(angle), ratio * Math.cos(angle), 0];
  const steps: Step[] = [];
  for (let i = 0; i < 6000; i += 1) {
    const r = Math.hypot(x, y);
    steps.push({ t: t / (2 * Math.PI), x, y, r, v: Math.hypot(vx, vy) * CIRCULAR });
    if (t / (2 * Math.PI) >= period || r > far) break;
    const h = Math.min(0.01 * r ** 1.5, period * 2 * Math.PI - t + 1e-9);
    const half = r ** -3 * (h / 2);
    vx -= x * half;
    vy -= y * half;
    x += vx * h;
    y += vy * h;
    const after = Math.hypot(x, y) ** -3 * (h / 2);
    vx -= x * after;
    vy -= y * after;
    t += h;
  }
  return steps;
}
