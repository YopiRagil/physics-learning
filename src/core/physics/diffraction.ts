// Diffraction and interference of light in SI units (m, rad). Single slit and diffraction grating at normal incidence, and thin-film
// interference of a film in air at normal incidence. Monochromatic light, far-field (Fraunhofer) pattern. Pure functions, no DOM access.

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Angle of the m-th dark fringe of a single slit of width a, rad: asin(m lambda / a), or NaN when m lambda >= a (no such fringe). */
export function singleSlitMinimum(wavelength: number, slitWidth: number, order: number): number {
  requirePositive(wavelength, 'wavelength');
  requirePositive(slitWidth, 'slitWidth');
  if (!Number.isInteger(order) || order < 1) throw new RangeError(`order must be an integer >= 1, got ${order}`);
  const s = (order * wavelength) / slitWidth;
  return s < 1 - 1e-12 ? Math.asin(s) : NaN;
}

/** Full width of the central bright fringe on a screen at distance L, m: 2 L tan(theta_1); NaN when the first minimum does not exist. */
export function centralWidth(wavelength: number, slitWidth: number, screenDistance: number): number {
  requirePositive(screenDistance, 'screenDistance');
  const theta = singleSlitMinimum(wavelength, slitWidth, 1);
  return Number.isNaN(theta) ? NaN : 2 * screenDistance * Math.tan(theta);
}

/** Relative intensity of the single-slit pattern at angle theta (rad): (sin beta / beta)^2 with beta = pi a sin(theta) / lambda. */
export function singleSlitIntensity(wavelength: number, slitWidth: number, theta: number): number {
  requirePositive(wavelength, 'wavelength');
  requirePositive(slitWidth, 'slitWidth');
  const beta = (Math.PI * slitWidth * Math.sin(theta)) / wavelength;
  return Math.abs(beta) < 1e-9 ? 1 : (Math.sin(beta) / beta) ** 2;
}

/** Grating spacing, m, from lines per millimetre: 1e-3 / N. */
export function gratingSpacing(linesPerMm: number): number {
  requirePositive(linesPerMm, 'linesPerMm');
  return 1e-3 / linesPerMm;
}

/** Angle of the m-th bright order of a grating, rad: asin(m lambda / d), or NaN when m lambda >= d. Order 0 is the straight-through beam. */
export function gratingAngle(wavelength: number, spacing: number, order: number): number {
  requirePositive(wavelength, 'wavelength');
  requirePositive(spacing, 'spacing');
  if (!Number.isInteger(order) || order < 0) throw new RangeError(`order must be an integer >= 0, got ${order}`);
  const s = (order * wavelength) / spacing;
  return s < 1 - 1e-12 ? Math.asin(s) : NaN;
}

/** Highest order that exists: the largest m with m lambda < d. */
export function maxGratingOrder(wavelength: number, spacing: number): number {
  requirePositive(wavelength, 'wavelength');
  requirePositive(spacing, 'spacing');
  const ratio = spacing / wavelength;
  const m = Math.ceil(ratio - 1e-9) - 1; // tolerance: d / lambda can be 24.999999999999996 or 25.000000000000004
  return Math.max(0, m);
}

/**
 * Relative reflected intensity of a thin film of index n and thickness t in air at normal incidence, for light of vacuum
 * wavelength lambda: sin^2(2 pi n t / lambda). It assumes the two reflected beams have equal strength (an idealisation) and that
 * only the top reflection flips phase (film in air on both sides). 0 = no reflection, 1 = the largest possible for this idealisation.
 */
export function filmReflection(wavelength: number, index: number, thickness: number): number {
  requirePositive(wavelength, 'wavelength');
  requirePositive(index, 'index');
  requirePositive(thickness, 'thickness');
  return Math.sin((2 * Math.PI * index * thickness) / wavelength) ** 2;
}

/** Vacuum wavelengths reinforced in reflection by the film, m: 4 n t / (2 m + 1) for m = 0, 1, 2, ... that are at least `minWavelength`. */
export function filmBrightWavelengths(index: number, thickness: number, minWavelength: number): number[] {
  requirePositive(index, 'index');
  requirePositive(thickness, 'thickness');
  requirePositive(minWavelength, 'minWavelength');
  const out: number[] = [];
  for (let m = 0; ; m += 1) {
    const w = (4 * index * thickness) / (2 * m + 1);
    if (w < minWavelength) break;
    out.push(w);
  }
  return out;
}
