// Aharonov-Bohm effect: two electron paths around a magnetic flux that they never touch. SI units.
// Signs: electrons travel along +x, the field in the magnet points along +y (up) for a positive flux, z is the sideways direction.
// Sources and example values: docs/specs/2026-12-30-aharonov-bohm-design.md.
import { ELECTRON_MASS, ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

/** h/e, the flux that shifts the pattern by exactly one stripe, Wb. */
export const FLUX_STEP = PLANCK_CONSTANT / ELEMENTARY_CHARGE;
/** Example apparatus after Bach et al. 2013; the voltage and the screen distance are examples. */
export const SLITS = { width: 62e-9, distance: 272e-9, voltage: 600, screen: 1 };
/** Example magnet: an iron needle, tesla and metres. */
export const NEEDLE = { field: 2.1, radius: 25e-9 };

/** Wavelength of an electron after `voltage` volts, with the relativistic correction, m. */
export function wavelength(voltage: number): number {
  const energy = ELEMENTARY_CHARGE * voltage;
  return PLANCK_CONSTANT / Math.sqrt(2 * ELECTRON_MASS * energy * (1 + energy / (2 * ELECTRON_MASS * SPEED_OF_LIGHT ** 2)));
}
/** Distance between two bright stripes on the example screen, m. */
export const stripeGap = () => (wavelength(SLITS.voltage) * SLITS.screen) / SLITS.distance;

/** Flux through a round needle or loop, Wb. */
export const roundFlux = (field: number, radius: number) => field * Math.PI * radius ** 2;
/** Vector potential at `radius` outside a long magnet, T m; `steps` is the flux in units of h/e. */
export const potential = (steps: number, radius: number) => (steps * FLUX_STEP) / (2 * Math.PI * radius);

/** Single-slit envelope; `u` is the place on the screen in stripe gaps. */
export function envelope(u: number): number {
  const x = (Math.PI * u * SLITS.width) / SLITS.distance;
  return Math.abs(x) < 1e-6 ? 1 : (Math.sin(x) / x) ** 2;
}
/** Hidden flux: the stripes move by -steps, the envelope stays. */
export const hiddenPattern = (u: number, steps: number) => envelope(u) * Math.cos(Math.PI * (u + steps)) ** 2;
/** Ordinary field with the same flux between the paths: every electron is bent, so stripes and envelope move together. */
export const bentPattern = (u: number, steps: number) => hiddenPattern(u + steps, 0);
/** Brightness at the middle of the screen compared with the brightest stripe without a magnet. */
export const middle = (steps: number) => Math.cos(Math.PI * steps) ** 2;

/** Repeatable random numbers (Park-Miller), 0..1. */
export function random(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}
/** Landing places of `count` electrons between -reach and reach, drawn from `pattern` (largest value 1). */
export function landings(count: number, reach: number, pattern: (u: number) => number, seed = 20261230): { u: number; height: number }[] {
  const next = random(seed);
  const list: { u: number; height: number }[] = [];
  while (list.length < count) {
    const u = (2 * next() - 1) * reach;
    if (next() < pattern(u)) list.push({ u, height: 2 * next() - 1 });
  }
  return list;
}

/** Angle swept around the origin along a list of points in the horizontal plane [x, z], rad; positive in the direction of A for a flux up. */
export function swept(points: [number, number][]): number[] {
  const out = [0];
  for (let i = 1; i < points.length; i += 1) {
    const [[x0, z0], [x1, z1]] = [points[i - 1], points[i]];
    out.push(out[i - 1] + Math.atan2(z0 * x1 - x0 * z1, x0 * x1 + z0 * z1));
  }
  return out;
}

/** Niobium shield: below this temperature the enclosed flux is locked to whole multiples of h/2e. */
export const NIOBIUM_CRITICAL = 9.2; // K
export const lockedFlux = (steps: number) => Math.round(2 * steps) / 2;

/** Magnetic field that adds one h/e to a ring, T. */
export const ringPeriod = (radius: number) => FLUX_STEP / (Math.PI * radius ** 2);
/** Relative size of the resistance ripple of the example ring. */
export const RIPPLE = 0.001;
