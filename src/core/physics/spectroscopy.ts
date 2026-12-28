// Spectroscopy: line lists, grating spectrometer, Beer-Lambert law and line profiles. SI units unless a name says otherwise.
// Sources and example values: docs/specs/2026-12-28-spectroscopy-design.md.
import { BOLTZMANN_CONSTANT, SPEED_OF_LIGHT } from './constants';

// ---- Dasar: which gas makes which lines ----
export type GasId = 'h' | 'he' | 'na' | 'ne' | 'hg';
export interface Gas {
  name: string;
  /** Strong lines of the neutral atom between 400 and 720 nm, nm in air (NIST). */
  lines: number[];
}
export const GASES: Record<GasId, Gas> = {
  h: { name: 'hidrogen', lines: [410.17, 434.05, 486.13, 656.28] },
  he: { name: 'helium', lines: [402.62, 447.15, 471.31, 492.19, 501.57, 587.56, 667.82, 706.52] },
  na: { name: 'natrium', lines: [589.0, 589.59] },
  ne: { name: 'neon', lines: [540.06, 585.25, 640.22, 650.65, 692.95, 703.24, 717.39] },
  hg: { name: 'raksa', lines: [404.66, 435.83, 546.07, 576.96, 579.07] },
};
/** Contents of the numbered secret lamps. */
export const SECRETS: GasId[][] = [['he'], ['na'], ['h'], ['hg'], ['ne'], ['h', 'he']];
export const linesOf = (gases: GasId[]): number[] => gases.flatMap((id) => GASES[id].lines).sort((a, b) => a - b);
export type Match = 'same' | 'part' | 'none';
/** same: exactly this gas; part: this gas is in there with something else; none: some of its lines are missing. */
export function compare(found: number[], reference: number[]): Match {
  if (!reference.every((nm) => found.includes(nm))) return 'none';
  return found.length === reference.length ? 'same' : 'part';
}

// ---- Menengah: grating and absorbance ----
/** Distance between slits, nm. */
export const spacing = (perMm: number): number => 1e6 / perMm;
/** Angle of a line, degrees; null when this order does not exist. */
export function lineAngle(nm: number, perMm: number, order: number): number | null {
  const s = (order * nm) / spacing(perMm);
  return s > 1 ? null : (Math.asin(s) * 180) / Math.PI;
}
/** Wavelength read from an angle, nm. */
export const readWavelength = (degrees: number, perMm: number, order: number): number => (spacing(perMm) * Math.sin((degrees * Math.PI) / 180)) / order;
export const SODIUM = [588.995, 589.592]; // nm in air (NIST)
/** Resolving power needed for the sodium pair: mean wavelength over their distance. */
export const SODIUM_NEEDED = (SODIUM[0] + SODIUM[1]) / 2 / (SODIUM[1] - SODIUM[0]);
/** Resolving power of a grating: order times lit slits. */
export const resolvingPower = (order: number, slits: number): number => order * slits;
/** Shape of one ideal line at `nm` for a grating with this resolving power, 1 at the centre. */
export function gratingShape(nm: number, centre: number, power: number): number {
  const x = (Math.PI * power * (nm - centre)) / centre;
  return Math.abs(x) < 1e-6 ? 1 : (Math.sin(x) / x) ** 2;
}
/** Example molar absorptivity of the red dye for green light, L/(mol cm). */
export const ABSORPTIVITY = 4000;
/** Absorbance for a concentration in umol/L and a path in cm. */
export const absorbance = (micromolar: number, path: number): number => ABSORPTIVITY * micromolar * 1e-6 * path;
export const transmitted = (a: number): number => 10 ** -a;

// ---- Lanjut: position and shape of a line ----
const ATOMIC_MASS = 1.6605390666e-27;
export interface Line {
  name: string;
  atom: string;
  rest: number; // nm in air
  mass: number; // atomic mass, u
}
export const LINES: Record<string, Line> = {
  h: { name: 'Hα', atom: 'hidrogen', rest: 656.28, mass: 1.008 },
  he: { name: 'He 588', atom: 'helium', rest: 587.56, mass: 4.0026 },
  na: { name: 'Na D₂', atom: 'natrium', rest: 589.0, mass: 22.99 },
};
/** Shift of a line, pm, for a speed away from us in km/s (v much smaller than c). */
export const dopplerShift = (line: Line, speed: number): number => (line.rest * 1e3 * speed * 1e3) / SPEED_OF_LIGHT;
/** Standard deviation of the speed along one direction, m/s. */
export const thermalSpeed = (line: Line, kelvin: number): number => Math.sqrt((BOLTZMANN_CONSTANT * kelvin) / (line.mass * ATOMIC_MASS));
const FWHM = 2 * Math.sqrt(2 * Math.LN2);
/** Full width at half depth from the heat motion, pm. */
export const thermalWidth = (line: Line, kelvin: number): number => (FWHM * line.rest * 1e3 * thermalSpeed(line, kelvin)) / SPEED_OF_LIGHT;
/** Mean time between disturbing collisions, s, that gives this Lorentzian width (pm): 1/(pi x width in Hz). */
export const collisionTime = (line: Line, width: number): number => (line.rest * 1e-9) ** 2 / (Math.PI * SPEED_OF_LIGHT * width * 1e-12);
/** Full width of a Voigt profile (Olivero and Longbothum, good to 0.02%). */
export const voigtWidth = (gauss: number, lorentz: number): number => 0.5343 * lorentz + Math.sqrt(0.2169 * lorentz ** 2 + gauss ** 2);

export const gaussShape = (x: number, width: number): number => Math.exp(-4 * Math.LN2 * (x / width) ** 2);
export const lorentzShape = (x: number, width: number): number => 1 / (1 + (2 * x / width) ** 2);
/** Points in the mean that replaces the convolution. */
const POINTS = 60;
/** Evenly spread speeds of a normal distribution, in standard deviations. */
export function normalQuantile(p: number): number {
  let [low, high] = [-6, 6];
  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    if (normalShare(mid) < p) low = mid; else high = mid;
  }
  return (low + high) / 2;
}
/** Share of a normal distribution below z (Abramowitz and Stegun 26.2.17). */
function normalShare(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z < 0 ? tail : 1 - tail;
}
const NORMAL = Array.from({ length: POINTS }, (_, i) => normalQuantile((i + 0.5) / POINTS));
const TANGENT = Array.from({ length: POINTS }, (_, i) => Math.tan(Math.PI * ((i + 0.5) / POINTS - 0.5)));
/** Gaussian and Lorentzian combined, 1 at the centre: the narrower one is spread over equal shares, the wider one is averaged. */
export function voigtShape(x: number, gauss: number, lorentz: number): number {
  if (lorentz <= 0) return gaussShape(x, gauss);
  const at = lorentz < gauss
    ? (p: number) => TANGENT.reduce((sum, t) => sum + gaussShape(p - (t * lorentz) / 2, gauss), 0)
    : (p: number) => NORMAL.reduce((sum, z) => sum + lorentzShape(p - (z * gauss) / FWHM, lorentz), 0);
  return at(x) / at(0);
}
