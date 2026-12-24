// Capacitive touch screen: what a finger adds, where it is between electrodes, and how long a scan takes. SI units unless noted.
// See docs/specs/2026-12-24-touchscreen-design.md.
import { VACUUM_PERMITTIVITY } from './constants';

export const GLASS = { thickness: 0.7e-3, kappa: 7 }; // example cover glass
export const BODY = 100e-12; // F, capacitance of a human body to its surroundings

export interface Thing {
  name: string;
  /** Area pressed on the glass, m². */
  area: number;
  /** Capacitance of the thing to its surroundings, F. */
  ground: number;
  /** Insulating layer between the conductor and the glass. */
  cover?: { thickness: number; kappa: number };
}
const FINGER = 50e-6; // m², a round contact 8 mm across
/** Capacitance of a lone sphere of radius `r`. */
export const sphere = (r: number) => 4 * Math.PI * VACUUM_PERMITTIVITY * r;

export const THINGS: Record<string, Thing> = {
  finger: { name: 'Jari', area: FINGER, ground: BODY },
  medical: { name: 'Sarung tangan medis', area: FINGER, ground: BODY, cover: { thickness: 0.1e-3, kappa: 3 } },
  wool: { name: 'Sarung tangan wol', area: FINGER, ground: BODY, cover: { thickness: 1e-3, kappa: 1.5 } },
  stylus: { name: 'Pena layar', area: 28e-6, ground: BODY },
  pen: { name: 'Pena plastik', area: 3e-6, ground: 0.02e-12 },
  drop: { name: 'Tetes air', area: FINGER, ground: sphere(4e-3) },
};

/** Capacitance that a thing adds to the electrodes under it, `air` metres above the glass: layers in series, then the way to ground. */
export function added(thing: Thing, air: number, glass = GLASS): number {
  const layers = glass.thickness / glass.kappa + air + (thing.cover ? thing.cover.thickness / thing.cover.kappa : 0);
  const plate = (VACUUM_PERMITTIVITY * thing.area) / layers;
  return (plate * thing.ground) / (plate + thing.ground);
}

/** The added capacitance as a share of that of a bare finger on the glass. */
export const signal = (thing: Thing, air: number) => added(thing, air) / added(THINGS.finger, 0);

/** Integral of atan. */
const area = (u: number) => u * Math.atan(u) - 0.5 * Math.log(1 + u * u);

/** Share of the finger's field lines that end on a strip of width `pitch` at distance `offset` from the finger's middle.
 *  Uniformly charged finger of width `width` at height `gap` above a plane of strips (image charges, two-dimensional). */
export function stripShare(offset: number, pitch: number, width: number, gap: number): number {
  const f = (edge: number) => gap * (area((edge + width / 2) / gap) - area((edge - width / 2) / gap));
  return (f(offset + pitch / 2) - f(offset - pitch / 2)) / (Math.PI * width);
}

/** Position from the strips `reach` places either side of the strongest one, as a weighted average. All lengths in the same unit. */
export function locate(x: number, pitch: number, width: number, gap: number, reach: number) {
  const middle = Math.round(x / pitch);
  let sum = 0;
  let moment = 0;
  for (let i = middle - reach; i <= middle + reach; i += 1) {
    const share = stripShare(i * pitch - x, pitch, width, gap);
    sum += share;
    moment += share * i * pitch;
  }
  return { position: moment / sum, middle, error: moment / sum - x };
}

/** Example values per crossing of two lines, and per reading. */
export const CROSSING = 2e-12; // F
export const SIGNAL = { self: 1e-12, mutual: 0.3e-12 }; // F, change caused by a finger
export const NOISE = 0.1e-12; // F, spread of one reading

/** Scan of a grid of `n` rows and `n` columns: line resistance grows with `n`, and so does the line capacitance. */
export function scan(method: 'self' | 'mutual', n: number, ohmPerCrossing: number, samples: number) {
  const tau = n * ohmPerCrossing * n * CROSSING;
  const steps = method === 'self' ? 2 * n : n; // one line at a time; with mutual capacitance all columns are read together
  const frame = steps * samples * 2 * 5 * tau; // charge and discharge, five time constants each
  return { tau, steps, values: method === 'self' ? 2 * n : n * n, frame, rate: 1 / frame, ratio: (SIGNAL[method] / NOISE) * Math.sqrt(samples) };
}

/** Crossings that a scan can report for the touched [column, row] points; the second list holds the false ones. */
export function candidates(method: 'self' | 'mutual', points: [number, number][]) {
  if (method === 'mutual') return { real: points, ghosts: [] as [number, number][] };
  const columns = [...new Set(points.map((p) => p[0]))];
  const rows = [...new Set(points.map((p) => p[1]))];
  const all = columns.flatMap((c) => rows.map((r): [number, number] => [c, r]));
  return { real: points, ghosts: all.filter(([c, r]) => !points.some((p) => p[0] === c && p[1] === r)) };
}
