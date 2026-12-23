// Comets and meteors: the long orbit of a comet, the paths of dust and gas in its tails, and a stone that burns up in the air.
// Distances in au, times in days or years, unless noted. See docs/specs/2026-12-23-comet-design.md.
import { ASTRONOMICAL_UNIT, MU_SUN, visViva } from './hohmann';
import { airAt } from './atmosphere';

const DAY = 86400;
/** GM of the Sun in au^3/day^2. */
export const MU = (MU_SUN * DAY ** 2) / ASTRONOMICAL_UNIT ** 3;
const TO_KMS = ASTRONOMICAL_UNIT / DAY / 1000;

export interface Orbit {
  a: number;
  e: number;
  /** Years. */
  period: number;
}
export const orbitOf = (perihelion: number, aphelion: number): Orbit => {
  const a = (perihelion + aphelion) / 2;
  return { a, e: (aphelion - perihelion) / (aphelion + perihelion), period: a ** 1.5 };
};
/** Place in the orbit for an eccentric anomaly in rad: Sun at the origin, perihelion on the +x side; years since perihelion. */
export function placeOf({ a, e, period }: Orbit, anomaly: number) {
  const r = a * (1 - e * Math.cos(anomaly));
  return { x: a * (Math.cos(anomaly) - e), y: a * Math.sqrt(1 - e * e) * Math.sin(anomaly), r, years: (period * (anomaly - e * Math.sin(anomaly))) / (2 * Math.PI) };
}
/** km/s */
export const speedAt = (r: number, a: number) => visViva(MU_SUN, r * ASTRONOMICAL_UNIT, a * ASTRONOMICAL_UNIT) / 1000;

export interface State {
  x: number;
  y: number;
  vx: number;
  vy: number;
}
/** Comet on a parabola with this perihelion, `days` after perihelion (Barker's equation). */
export function parabola(q: number, days: number): State {
  const w = 1.5 * Math.sqrt(MU / (2 * q ** 3)) * days;
  const y = Math.cbrt(w + Math.sqrt(w * w + 1));
  const t = y - 1 / y; // tan(true anomaly / 2)
  const speed = Math.sqrt(MU / (2 * q));
  return { x: q * (1 - t * t), y: 2 * q * t, vx: (-2 * t * speed) / (1 + t * t), vy: (2 * speed) / (1 + t * t) };
}
/** Radiation pressure over gravity for a grain of this diameter in micrometres and density 1000 kg/m^3: 0.57 / (density radius). */
export const lightShare = (diameter: number) => 0.57 / (diameter / 2);
/** Grain let go from the comet: it feels only the part (1 - share) of the Sun's gravity. */
export function grain(start: State, share: number, days: number): State {
  let { x, y, vx, vy } = start;
  const steps = Math.max(1, Math.ceil(days / 0.8));
  const h = days / steps;
  const pull = () => (-MU * (1 - share)) / Math.hypot(x, y) ** 3;
  for (let i = 0; i < steps; i += 1) {
    const k = pull();
    vx += (k * x * h) / 2;
    vy += (k * y * h) / 2;
    x += vx * h;
    y += vy * h;
    const n = pull();
    vx += (n * x * h) / 2;
    vy += (n * y * h) / 2;
  }
  return { x, y, vx, vy };
}
/** Dust that left the comet 0..`oldest` days ago, newest first. */
export const dustTail = (q: number, day: number, share: number, oldest = 30, count = 16) =>
  Array.from({ length: count }, (_, i) => grain(parabola(q, day - (oldest * i) / (count - 1)), share, (oldest * i) / (count - 1)));
export const speedOf = ({ vx, vy }: State) => Math.hypot(vx, vy) * TO_KMS;

/** Example stone: density, heat to burn away a kilogram, share of the air's energy that heats it, drag factor. */
const [STONE, BURN, HEATING, DRAG] = [3000, 6e6, 0.5, 1];
export interface Glow {
  time: number; // s
  height: number; // km
  speed: number; // km/s
  mass: number; // kg
  /** Power, W, set free as stone burns away. */
  power: number;
}
/** Path of a stone of diameter mm at speed km/s, angle in degrees above the horizon, from 130 km until it is gone or slower than 3 km/s. */
export function meteor(diameter: number, speed: number, angle: number): Glow[] {
  const start = (Math.PI / 6) * (diameter / 1000) ** 3 * STONE;
  let [height, v, mass, time] = [130, speed * 1000, start, 0];
  const list: Glow[] = [{ time, height, speed, mass, power: 0 }];
  const dt = 100 / v; // about 100 m of path
  while (mass > start * 1e-3 && v > 3000 && height > 0) {
    const air = height <= 100 ? airAt(height).density : airAt(100).density * Math.exp(-(height - 100) / 6);
    const area = Math.PI * ((3 * mass) / (4 * Math.PI * STONE)) ** (2 / 3);
    const loss = (HEATING * air * area * v ** 3) / (2 * BURN);
    v -= ((DRAG * air * area * v * v) / (2 * mass)) * dt;
    const power = 0.5 * Math.min(loss, mass / dt) * v * v;
    mass = Math.max(0, mass - loss * dt);
    height -= (v * Math.sin((angle * Math.PI) / 180) * dt) / 1000;
    time += dt;
    list.push({ time, height, speed: v / 1000, mass, power });
  }
  return list;
}
export const stoneMass = (diameter: number) => (Math.PI / 6) * (diameter / 1000) ** 3 * STONE;
