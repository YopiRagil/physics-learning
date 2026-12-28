// Magnetic nanoparticles and ferrofluid: Langevin magnetisation, Néel flips, grains of a hard disk and the spike instability.
// Sources and unverified values: docs/specs/2026-12-28-magnetic-nanoparticles-design.md. SI units throughout.
import { BOLTZMANN_CONSTANT as KB } from './constants';

const MU0 = 4e-7 * Math.PI; // T m/A
const G = 9.80665; // m/s^2
export const ROOM = 300; // K
export const YEAR = 365.25 * 86400; // s

export const MAGNETITE = { saturation: 446e3, anisotropy: 13.5e3, density: 5170 }; // A/m (typical value), J/m^3 (size of K1), kg/m^3
export const FLUID = { share: 0.07, grain: 10e-9, density: 1200, tension: 0.025 }; // example ferrofluid
export const MAGNET = { remanence: 1.25, radius: 0.02, length: 0.02 }; // example disc magnet, T and m
export const OIL = { density: 900, viscosity: 0.01, depth: 0.05 }; // example light oil in a jar 5 cm deep

export const sphere = (diameter: number) => (Math.PI / 6) * diameter ** 3;
export const moment = (diameter: number) => MAGNETITE.saturation * sphere(diameter);

/** Langevin function coth x - 1/x. */
export const langevin = (x: number) => (Math.abs(x) < 1e-3 ? x / 3 : 1 / Math.tanh(x) - 1 / x);

/** Magnetic energy over thermal energy for a grain in the field mu0 H (T). */
export const alignment = (diameter: number, field: number, temperature = ROOM) => (moment(diameter) * field) / (KB * temperature);

/** Cosine of the angle to the field for the share u (0..1) of the Boltzmann distribution e^(x cos). */
export function directionCosine(x: number, u: number): number {
  if (Math.abs(x) < 1e-6) return 2 * u - 1;
  return Math.max(-1, Math.min(1, 1 + Math.log(u + (1 - u) * Math.exp(-2 * x)) / x));
}

/** Field on the axis of the disc magnet, `gap` metres from its face, T. */
export function magnetField(gap: number): number {
  const { remanence, radius, length } = MAGNET;
  return (remanence / 2) * ((gap + length) / Math.hypot(radius, gap + length) - gap / Math.hypot(radius, gap));
}

const fluidM = (field: number) => FLUID.share * MAGNETITE.saturation * langevin(alignment(FLUID.grain, field));

/** State of a flat ferrofluid layer in a vertical field B: inside, B = mu0 (H + M). */
export function layer(outside: number): { inner: number; magnetisation: number; ratio: number } {
  let [low, high] = [0, outside];
  for (let i = 0; i < 50; i += 1) {
    const mid = (low + high) / 2;
    if (mid + MU0 * fluidM(mid) > outside) high = mid;
    else low = mid;
  }
  const inner = Math.max(1e-7, (low + high) / 2);
  const magnetisation = fluidM(inner);
  const step = inner * 1e-3;
  const chord = 1 + (MU0 * magnetisation) / inner;
  const tangent = 1 + (MU0 * (fluidM(inner + step) - fluidM(inner - step))) / (2 * step);
  return { inner, magnetisation, ratio: Math.sqrt(chord * tangent) };
}

/** Magnetic pull on the surface mu0 M^2 / (1 + 1/r), Pa. */
export function surfacePull(outside: number): number {
  const { magnetisation, ratio } = layer(outside);
  return (MU0 * magnetisation ** 2) / (1 + 1 / ratio);
}
/** Pull at which a flat surface stops being stable, 2 sqrt(rho g sigma), Pa. */
export const criticalPull = (tension = FLUID.tension) => 2 * Math.sqrt(FLUID.density * G * tension);
/** Outside field at which spikes start, T. */
export function criticalField(tension = FLUID.tension): number {
  let [low, high] = [0, 0.3];
  for (let i = 0; i < 50; i += 1) {
    const mid = (low + high) / 2;
    if (surfacePull(mid) > criticalPull(tension)) high = mid;
    else low = mid;
  }
  return (low + high) / 2;
}
export const spikeSpacing = (tension = FLUID.tension) => 2 * Math.PI * Math.sqrt(tension / (FLUID.density * G));
/** Square of the wave frequency for wavenumber k on a deep layer, 1/s^2; negative means the bump grows. */
export const rippleSquare = (k: number, outside: number, tension: number) => G * k + (tension * k ** 3 - surfacePull(outside) * k ** 2) / FLUID.density;

/** Stokes sinking speed of a magnetite grain in the oil, m/s. */
export const sinking = (diameter: number) => ((MAGNETITE.density - OIL.density) * G * diameter ** 2) / (18 * OIL.viscosity);
/** Height over which thermal kicks spread the grains, kT / (net weight), m. */
export const spreadHeight = (diameter: number) => (KB * ROOM) / ((MAGNETITE.density - OIL.density) * sphere(diameter) * G);

export const ATTEMPT = 1e-9; // s, tau0; sources give 1e-13 to 1e-9 s
/** Barrier over thermal energy, K V / kT. */
export const barrier = (anisotropy: number, volume: number, temperature: number) => (anisotropy * volume) / (KB * temperature);
/** log10 of the mean time between flips, s. */
export const logFlip = (ratio: number) => Math.log10(ATTEMPT) + ratio / Math.LN10;
export const MEASURE = 100; // s
export const blockingTemperature = (diameter: number, time = MEASURE) => (MAGNETITE.anisotropy * sphere(diameter)) / (KB * Math.log(time / ATTEMPT));
export const blockingDiameter = (temperature: number, time = MEASURE) => ((6 / Math.PI) * ((KB * temperature * Math.log(time / ATTEMPT)) / MAGNETITE.anisotropy)) ** (1 / 3);

export const GRAIN_HEIGHT = 15e-9; // m, example thickness of the disk layer
export const diskVolume = (diameter: number) => (Math.PI / 4) * diameter ** 2 * GRAIN_HEIGHT;
/** Share of grains found turned over after `time`, when each flips at random with mean time 10^logTime. */
export const turned = (time: number, logTime: number) => -Math.expm1(-2 * time * 10 ** -logTime) / 2;

/** Example hysteresis of an ordinary magnet between large fields: M/Ms on the falling (+1) or rising (-1) branch. */
export const bulkBranch = (field: number, falling: boolean) => Math.tanh((field + (falling ? 0.06 : -0.06)) / 0.04);
