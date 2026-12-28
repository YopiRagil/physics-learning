// Projection lithography: printed line width, smallest half-pitch, depth of focus, aerial image, overlay, mirrors and photon noise.
// Lengths in nm unless a name says otherwise. Sources and example values: docs/specs/2026-12-28-lithography-design.md.
import { PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

// ---- Dasar: exposure of a 100 nm line pattern (example resist) ----
export const LINE = 100; // wanted line and gap on the wafer
export const REDUCTION = 4; // the lens makes the mask pattern four times smaller
const BLUR_SWING = 0.3; // the light behind the lens swings between 0.2 and 0.8 instead of 0 and 1
/** Light needed to make the resist soluble, on the scale where a fully lit wafer gets 1 at 100% exposure. */
export const NEEDED = 0.5;
/** Light at distance x from the middle of a gap, for an exposure of 1 = 100%. */
export const softLight = (x: number, exposure: number): number => exposure * (0.5 + BLUR_SWING * Math.cos((Math.PI * x) / LINE));
/** Width of the resist line that is left. 0: nothing left; 2 x LINE: nothing opened. */
export function resistLine(exposure: number): number {
  const c = (NEEDED / exposure - 0.5) / BLUR_SWING;
  const width = 2 * LINE - (2 * LINE * Math.acos(Math.min(1, Math.max(-1, c)))) / Math.PI;
  return width < 0.5 ? 0 : width;
}
export const TOLERANCE = 15; // example: a line may be this much too wide or too thin

// ---- Menengah: orders through the lens ----
export type LightId = 'g' | 'i' | 'krf' | 'arf' | 'wet' | 'euv';
export interface Light {
  name: string;
  nm: number;
  /** Refractive index of what fills the gap above the wafer. */
  n: number;
  gap: string;
}
export const WATER = 1.44; // water at 193 nm
export const SILICA = 1.56; // fused silica at 193 nm
export const LIGHTS: Record<LightId, Light> = {
  g: { name: '436 nm', nm: 436, n: 1, gap: 'udara' },
  i: { name: '365 nm', nm: 365, n: 1, gap: 'udara' },
  krf: { name: '248 nm', nm: 248, n: 1, gap: 'udara' },
  arf: { name: '193 nm', nm: 193, n: 1, gap: 'udara' },
  wet: { name: '193 nm lewat air', nm: 193, n: WATER, gap: 'air' },
  euv: { name: 'EUV 13,5 nm', nm: 13.5, n: 1, gap: 'hampa' },
};
/** k1 that a half-pitch asks from this light and lens. */
export const kOne = (half: number, nm: number, na: number): number => (half * na) / nm;
export const smallest = (k1: number, nm: number, na: number): number => (k1 * nm) / na;
export type Aim = 'straight' | 'tilted';
/** Sine-space tilt (n sin of the angle) of the light on the mask. Tilted light puts orders 0 and -1 symmetrically in the lens. */
export const tilt = (half: number, nm: number, na: number, aim: Aim): number => (aim === 'tilted' ? Math.min(nm / (4 * half), na) : 0);
export interface Order {
  m: number;
  /** n sin(angle) of this order on the wafer side. */
  s: number;
  passes: boolean;
}
export const orders = (half: number, nm: number, na: number, lean: number): Order[] =>
  [-3, -2, -1, 0, 1, 2, 3].map((m) => { const s = lean + (m * nm) / (2 * half); return { m, s, passes: Math.abs(s) <= na + 1e-9 }; });
/** Total depth over which the image stays sharp: half a quarter-wave rule to each side (k2 = 1 in total). */
export const focusDepth = (nm: number, na: number, n = 1): number => (n * nm) / (na * na);

// ---- Lanjut: aerial image of a mask with equal lines and gaps ----
/** Amplitude of order m for a mask that is half open (gap centred on x = 0). */
export const amplitude = (m: number): number => (m === 0 ? 0.5 : Math.sin((Math.PI * m) / 2) / (Math.PI * m));
/** Light at x, relative to an open mask. Tilted light comes from two mirror-image sides, whose images add up. */
export function aerial(x: number, half: number, nm: number, na: number, n: number, aim: Aim, defocus: number): number {
  const lean = tilt(half, nm, na, aim);
  const one = (side: number) => {
    let [re, im] = [0, 0];
    for (const o of orders(half, nm, na, side)) {
      const a = amplitude(o.m);
      if (!o.passes || Math.abs(a) < 1e-9) continue;
      const phase = (Math.PI * o.m * x) / half + ((2 * Math.PI) / nm) * defocus * (Math.sqrt(n * n - o.s * o.s) - n);
      re += a * Math.cos(phase);
      im += a * Math.sin(phase);
    }
    return re * re + im * im;
  };
  return lean ? (one(lean) + one(-lean)) / 2 : one(0);
}
export const DOSE = 30; // example dose that suits the resist, mJ/cm2
const CLEAR = 0.33; // share of open-mask light that opens the resist at that dose (example)
export const threshold = (dose: number): number => (CLEAR * DOSE) / dose;
export interface Image {
  contrast: number;
  /** Width of the resist line centred on the dark mask line; 0 when it is gone, 2 x half when nothing opened. */
  width: number;
}
export function printed(half: number, nm: number, na: number, n: number, aim: Aim, defocus: number, dose: number): Image {
  const light = (x: number) => aerial(x, half, nm, na, n, aim, defocus);
  const steps = 200;
  const values = Array.from({ length: steps + 1 }, (_, i) => light((half * i) / steps)); // gap centre to line centre
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const limit = threshold(dose);
  let width = 0;
  if (values[steps] < limit) {
    let i = steps;
    while (i >= 0 && values[i] < limit) i -= 1;
    width = i < 0 ? 2 * half : 2 * half * (1 - (i + (values[i] - limit) / (values[i] - values[i + 1])) / steps);
  }
  return { contrast: (high - low) / (high + low), width };
}

// ---- Lanjut: two exposures, mirrors, photons ----
export const FINAL_HALF = 20; // half-pitch after two interleaved exposures
/** The two gaps beside a second line that lands `error` nm too far to one side. */
export const gaps = (error: number): [number, number] => [FINAL_HALF - error, FINAL_HALF + error];
export const GAP_TOLERANCE = 4; // example
export const MIRROR = 0.7; // share that one multilayer mirror reflects
export const lightLeft = (mirrors: number): number => MIRROR ** mirrors;
/** Layer period for the first Bragg order at straight incidence, bending inside the layers left out. */
export const braggPeriod = (nm: number): number => nm / 2;

export const photonEnergy = (nm: number): number => (PLANCK_CONSTANT * SPEED_OF_LIGHT) / (nm * 1e-9); // J
export const ABSORBED = 0.2; // share of the photons that the resist takes (example, same for both lights)
export const PATCH = 5; // nm, side of the square in which photons are counted
/** Mean number of photons taken by one patch; dose in mJ/cm2 = 10 J/m2. */
export const photons = (dose: number, nm: number): number => (dose * 10 * (PATCH * 1e-9) ** 2 * ABSORBED) / photonEnergy(nm);
export const noise = (count: number): number => 1 / Math.sqrt(count);
export const NOISE_HALF = 16; // half-pitch of the lines whose edges are drawn
/** Spread of the edge position for a full-contrast image 1 + cos, whose relative slope at the edge is 2 pi / pitch. */
export const edgeSpread = (relative: number): number => (relative * 2 * NOISE_HALF) / (2 * Math.PI);
