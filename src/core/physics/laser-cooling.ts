// Laser cooling and optical trapping: photon recoil, two-beam Doppler force, Doppler limit, magneto-optical trap, optical tweezers in
// the small-bead limit, and the atomic fountain. SI units. Sources and example values: docs/specs/2026-12-30-laser-cooling-design.md.
import { BOLTZMANN_CONSTANT, PLANCK_CONSTANT, SPEED_OF_LIGHT, STANDARD_GRAVITY } from './constants';

export const HBAR = PLANCK_CONSTANT / (2 * Math.PI);
/** Bohr magneton, J/T (CODATA). */
export const BOHR_MAGNETON = 9.2740100783e-24;

export interface Atom { name: string; mass: number; wavelength: number; width: number } // kg, m (vacuum), natural width in Hz
/** D2 lines (D. A. Steck, Alkali D Line Data). */
export const ATOMS = {
  na: { name: 'natrium', mass: 3.8175e-26, wavelength: 589.158e-9, width: 9.795e6 },
  rb: { name: 'rubidium-87', mass: 1.44316e-25, wavelength: 780.241e-9, width: 6.0666e6 },
} satisfies Record<string, Atom>;
export type AtomId = keyof typeof ATOMS;
export const CESIUM = { mass: 2.20695e-25, wavelength: 852.347e-9, clock: 9192631770 };

/** Speed change by one photon, m/s. */
export const recoil = (a: { mass: number; wavelength: number }) => PLANCK_CONSTANT / (a.wavelength * a.mass);
/** Largest possible rate of absorbed photons, 1/s: half of the decay rate. */
export const topRate = (a: Atom) => Math.PI * a.width;
export const topSlowing = (a: Atom) => recoil(a) * topRate(a);

/** Photons, time and distance to stop an atom that always absorbs at the largest rate. */
export function stopping(a: Atom, speed: number) {
  const slowing = topSlowing(a);
  return { photons: speed / recoil(a), time: speed / slowing, distance: speed ** 2 / (2 * slowing) };
}

/** Absorption compared with exact resonance, weak light; `offset` is the laser minus the atom, Hz, `shift` the Doppler shift, Hz. */
export const share = (a: Atom, offset: number, shift: number) => 1 / (1 + 4 * ((offset + shift) / a.width) ** 2);

/** Scattering rate for one beam, 1/s; detuning in units of the natural width. */
export const rate = (a: Atom, s: number, detuning: number) => (topRate(a) * s) / (1 + s + 4 * detuning ** 2);

/** Force of the pair of beams along x, N. `delta` in natural widths, `gradient` in T/m. */
export function pairForce(a: Atom, s: number, delta: number, v: number, x = 0, gradient = 0): number {
  const seen = (v / a.wavelength + (BOHR_MAGNETON * gradient * x) / PLANCK_CONSTANT) / a.width;
  return (PLANCK_CONSTANT / a.wavelength) * (rate(a, s, delta - seen) - rate(a, s, delta + seen));
}
/** Largest force of one beam at this strength, N. */
export const beamForce = (a: Atom, s: number) => (PLANCK_CONSTANT / a.wavelength) * rate(a, s, 0);

export interface Path { time: number[]; x: number[]; v: number[]; end: 'slow' | 'fast' | 'late' | 'out' }
const KEEP = 240;
/** Atom in two beams without a magnetic field until it is nearly at rest, much faster, or `limit` seconds have passed. */
export function molasses(a: Atom, s: number, delta: number, v0: number, limit = 4e-3, fastest = 30): Path {
  const dt = 1e-7;
  const all: [number, number, number][] = [[0, 0, v0]];
  let [t, x, v] = [0, 0, v0];
  let end: Path['end'] = 'late';
  while (t < limit) {
    v += (pairForce(a, s, delta, v) / a.mass) * dt;
    x += v * dt;
    t += dt;
    all.push([t, x, v]);
    if (v < 0.05 * v0) { end = 'slow'; break; }
    if (v > fastest) { end = 'fast'; break; }
  }
  return thin(all, end);
}

export const TRAP = { x0: 3e-3, v0: 1, time: 10e-3, edge: 5e-3 };
/** Atom in a magneto-optical trap, along one axis. */
export function trapped(a: Atom, s: number, delta: number, gradient: number): Path {
  const dt = 1e-6;
  const all: [number, number, number][] = [[0, TRAP.x0, TRAP.v0]];
  let [t, x, v] = [0, TRAP.x0, TRAP.v0];
  let end: Path['end'] = 'late';
  while (t < TRAP.time - dt / 2) {
    v += (pairForce(a, s, delta, v, x, gradient) / a.mass) * dt;
    x += v * dt;
    t += dt;
    all.push([t, x, v]);
    if (Math.abs(x) > TRAP.edge) { end = 'out'; break; }
  }
  return thin(all, end);
}

function thin(all: [number, number, number][], end: Path['end']): Path {
  const n = Math.min(KEEP, all.length - 1);
  const kept = Array.from({ length: n + 1 }, (_, i) => all[Math.round((i / n) * (all.length - 1))]);
  return { time: kept.map((p) => p[0]), x: kept.map((p) => p[1]), v: kept.map((p) => p[2]), end };
}

/** Steady temperature for weak light and detuning `offset` widths below the line, K. Lowest at 1/2. */
export const dopplerTemperature = (a: Atom, offset: number) => ((PLANCK_CONSTANT * a.width) / (8 * BOLTZMANN_CONSTANT)) * ((1 + 4 * offset ** 2) / offset);
export const dopplerLimit = (a: Atom) => (PLANCK_CONSTANT * a.width) / (2 * BOLTZMANN_CONSTANT);
/** Time constant of the kinetic energy for slow atoms, s. */
export function coolingTime(a: Atom, s: number, offset: number): number {
  const wave = (2 * Math.PI) / a.wavelength;
  const damping = (8 * HBAR * wave ** 2 * offset * s) / (1 + s + 4 * offset ** 2) ** 2;
  return a.mass / (2 * damping);
}
/** Typical speed along one direction, m/s. */
export const spread = (mass: number, temperature: number) => Math.sqrt((BOLTZMANN_CONSTANT * temperature) / mass);
export const recoilTemperature = (a: { mass: number; wavelength: number }) => (a.mass * recoil(a) ** 2) / BOLTZMANN_CONSTANT;

/** Example tweezers: polystyrene in water at 25 °C, 1064 nm. */
export const TWEEZERS = { bead: 1.57, water: 1.33, wavelength: 1064e-9, waist: 0.5e-6, temperature: 298.15, viscosity: 0.89e-3 };
export const HEAT = BOLTZMANN_CONSTANT * TWEEZERS.temperature;
/** Depth (J), stiffness for small shifts (N/m) and largest holding force (N), for a bead much smaller than the wavelength. */
export function tweezers(power: number, radius: number) {
  const m = TWEEZERS.bead / TWEEZERS.water;
  const peak = (2 * power) / (Math.PI * TWEEZERS.waist ** 2);
  const depth = ((2 * Math.PI * TWEEZERS.water * radius ** 3) / SPEED_OF_LIGHT) * ((m ** 2 - 1) / (m ** 2 + 2)) * peak;
  return { depth, stiffness: (4 * depth) / TWEEZERS.waist ** 2, strongest: ((2 * depth) / TWEEZERS.waist) * Math.exp(-0.5) };
}
/** Pull back towards the middle at sideways shift x, N. */
export const holding = (power: number, radius: number, x: number) => tweezers(power, radius).stiffness * x * Math.exp((-2 * x ** 2) / TWEEZERS.waist ** 2);
/** Shift at which the trap balances a sideways force, m; null when the bead is pulled out. */
export function shiftFor(power: number, radius: number, force: number): number | null {
  if (force > tweezers(power, radius).strongest) return null;
  let [low, high] = [0, TWEEZERS.waist / 2];
  for (let i = 0; i < 50; i += 1) { const mid = (low + high) / 2; if (holding(power, radius, mid) < force) low = mid; else high = mid; }
  return (low + high) / 2;
}
export const drag = (radius: number) => 6 * Math.PI * TWEEZERS.viscosity * radius;

/** Repeatable normal random numbers. */
export function normals(count: number, seed = 20261230): number[] {
  let state = seed % 2147483647;
  const next = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  return Array.from({ length: count }, () => Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next()));
}

/** Fountain: time between the two passes through the cavity for a rise of `height` metres above it, s. */
export const flight = (height: number) => 2 * Math.sqrt((2 * height) / STANDARD_GRAVITY);
export const fringeWidth = (time: number) => 1 / (2 * time);
export const FOUNTAIN = { start: 2e-3, opening: 5e-3 }; // m: rms size of the cloud and radius of the opening, examples
/** Rms size of the cloud after `time` seconds, m, and the part that fits through the opening. */
export function returning(temperature: number, time: number) {
  const size = Math.hypot(FOUNTAIN.start, spread(CESIUM.mass, temperature) * time);
  return { size, part: 1 - Math.exp(-(FOUNTAIN.opening ** 2) / (2 * size ** 2)) };
}
