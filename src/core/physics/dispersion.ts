// Dispersion of light and rainbows: refractive index that depends on wavelength, deviation of a ray by a prism, and the deviation of
// rays inside a spherical water drop (primary and secondary rainbow). Angles in degrees at the interface of the functions, wavelengths
// in nm. Pure functions. Data: Schott Sellmeier coefficients for BK7 (crown) and N-SF10 (flint) glass (nd and Abbe number reproduce the
// catalogue values: BK7 1.5168 and 64.17, N-SF10 1.72828 and 28.53; see docs/specs/2026-12-23-dispersion-design.md); water uses a two-term Cauchy fit through the rounded
// textbook values nC = 1.3312, nD = 1.3330, nF = 1.3371 (20 degrees C). The geometry assumes parallel rays, a sharp interface and no
// absorption or interference (no Airy supernumerary arcs).

export type Material = 'crown' | 'flint' | 'water';

export const MATERIALS: readonly Material[] = ['crown', 'flint', 'water'];

/** Wavelengths of the colours drawn on screen, nm, with their names (the usual rounded textbook centres). */
export const COLOURS = [
  { id: 'violet', nm: 410 },
  { id: 'blue', nm: 470 },
  { id: 'green', nm: 530 },
  { id: 'yellow', nm: 580 },
  { id: 'orange', nm: 610 },
  { id: 'red', nm: 680 },
] as const;

export type ColourId = (typeof COLOURS)[number]['id'];

const DEG = Math.PI / 180;

interface Sellmeier {
  b: [number, number, number];
  c: [number, number, number];
}

const SELLMEIER: Record<'crown' | 'flint', Sellmeier> = {
  crown: { b: [1.03961212, 0.231792344, 1.01046945], c: [0.00600069867, 0.0200179144, 103.560653] },
  flint: { b: [1.62153902, 0.256287842, 1.64447552], c: [0.0122241457, 0.0595736775, 147.468793] },
};

// Two-term Cauchy fit n = A + B / lambda^2 (lambda in micrometres) for water, from nF - nC and nC.
const WATER_B = (1.3371 - 1.3312) / (1 / 0.4861 ** 2 - 1 / 0.6563 ** 2);
const WATER_A = 1.3312 - WATER_B / 0.6563 ** 2;

/** Refractive index of the material for a wavelength in nm (visible range 380-780 nm). */
export function refractiveIndex(material: Material, wavelengthNm: number): number {
  if (!Number.isFinite(wavelengthNm) || wavelengthNm < 380 || wavelengthNm > 780) throw new RangeError(`wavelength must be 380-780 nm, got ${wavelengthNm}`);
  const um2 = (wavelengthNm / 1000) ** 2;
  if (material === 'water') return WATER_A + WATER_B / um2;
  const { b, c } = SELLMEIER[material];
  let n2 = 1;
  for (let k = 0; k < 3; k++) n2 += (b[k] * um2) / (um2 - c[k]);
  return Math.sqrt(n2);
}

/** Abbe number (nd - 1) / (nF - nC) from the lines d 587.56 nm, F 486.13 nm and C 656.27 nm. */
export function abbeNumber(material: Material): number {
  return (refractiveIndex(material, 587.56) - 1) / (refractiveIndex(material, 486.13) - refractiveIndex(material, 656.27));
}

export interface PrismRay {
  /** Refraction angle at the first face, degrees. */
  r1: number;
  /** Angle of incidence on the second face inside the glass, degrees. */
  r2: number;
  /** True when the ray is totally reflected at the second face (no ray leaves). */
  tir: boolean;
  /** Exit angle from the second face, degrees (NaN when tir). */
  exit: number;
  /** Total deviation from the original direction, degrees (NaN when tir). */
  deviation: number;
}

/**
 * Ray through a prism of apex angle A (degrees), refractive index n, angle of incidence i (degrees) from the normal of the first face.
 * A negative r2 is fine: the ray meets the second face on the other side of its normal and the exit angle is negative.
 */
export function prismRay(n: number, apex: number, incidence: number): PrismRay {
  const r1 = Math.asin(Math.sin(incidence * DEG) / n) / DEG;
  const r2 = apex - r1;
  const s = n * Math.sin(r2 * DEG);
  if (Math.abs(s) > 1) return { r1, r2, tir: true, exit: Number.NaN, deviation: Number.NaN };
  const exit = Math.asin(s) / DEG;
  return { r1, r2, tir: false, exit, deviation: incidence + exit - apex };
}

/** Minimum deviation of a prism, degrees: 2 asin(n sin(A/2)) - A (NaN when the ray cannot leave). */
export function minimumDeviation(n: number, apex: number): number {
  const s = n * Math.sin((apex * DEG) / 2);
  if (s > 1) return Number.NaN;
  return (2 * Math.asin(s)) / DEG - apex;
}

/** Deviation of a ray after k internal reflections in a sphere (k = 1 primary rainbow, k = 2 secondary), degrees, for incidence i (degrees). */
export function dropDeviation(n: number, incidence: number, k: 1 | 2): number {
  const r = Math.asin(Math.sin(incidence * DEG) / n) / DEG;
  return k * 180 + 2 * incidence - 2 * (k + 1) * r;
}

/** Angle of incidence of the minimum deviation (the rainbow ray), degrees: cos^2 i = (n^2 - 1) / (k (k + 2)). */
export function rainbowIncidence(n: number, k: 1 | 2): number {
  return Math.acos(Math.sqrt((n * n - 1) / (k * (k + 2)))) / DEG;
}

/** Minimum deviation of the drop, degrees. */
export function rainbowMinimumDeviation(n: number, k: 1 | 2): number {
  return dropDeviation(n, rainbowIncidence(n, k), k);
}

/** Angular radius of the bow around the point opposite the Sun, degrees: 180 - Dmin (primary) or Dmin - 180 (secondary). */
export function rainbowRadius(n: number, k: 1 | 2): number {
  const d = rainbowMinimumDeviation(n, k);
  return k === 1 ? 180 - d : d - 180;
}

/** Height of the top of a bow above the horizon, degrees, for a Sun elevation h (negative = the bow does not clear the horizon). */
export function bowTopElevation(radius: number, sunElevation: number): number {
  return radius - sunElevation;
}

/** Half of the azimuth span of the bow where it meets the horizon, degrees (null when the top of the bow is below the horizon). */
export function bowHorizonHalfWidth(radius: number, sunElevation: number): number | null {
  if (radius <= sunElevation) return null;
  const c = Math.cos(radius * DEG) / Math.cos(sunElevation * DEG);
  return Math.acos(Math.min(1, c)) / DEG;
}
