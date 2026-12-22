// Polarisation of light: Malus's law, a chain of ideal polarisers, and reflection at a dielectric surface (Fresnel intensities, Brewster
// angle). Intensities are relative (1 = incident). Pure functions, no DOM access.

const DEGREE = Math.PI / 180;

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${name} must be a finite number, got ${value}`);
}

/** Intensity after an ideal polariser for light already polarised at an angle `angleDeg` to its axis: I0 cos^2(theta) (Malus). */
export function malus(intensity: number, angleDeg: number): number {
  requireFinite(intensity, 'intensity');
  requireFinite(angleDeg, 'angleDeg');
  const c = Math.cos(angleDeg * DEGREE);
  return intensity * c * c;
}

/** Intensity of unpolarised light after one ideal polariser: half of it. */
export function unpolarisedThrough(intensity: number): number {
  requireFinite(intensity, 'intensity');
  return intensity / 2;
}

/**
 * Relative intensity after unpolarised light passes ideal polarisers whose axes are at `anglesDeg` (degrees, in order). The first one
 * halves the intensity; each next one applies Malus's law to the angle between neighbouring axes.
 * Returns the intensity after each polariser.
 */
export function polariserChain(anglesDeg: readonly number[]): number[] {
  if (anglesDeg.length === 0) throw new RangeError('at least one polariser is needed');
  const result: number[] = [];
  let intensity = 0.5;
  result.push(intensity);
  for (let i = 1; i < anglesDeg.length; i++) {
    intensity = malus(intensity, anglesDeg[i] - anglesDeg[i - 1]);
    result.push(intensity);
  }
  return result;
}

/** Brewster angle in degrees for light going from index n1 into n2: arctan(n2 / n1). */
export function brewsterAngle(n1: number, n2: number): number {
  if (!(n1 > 0) || !(n2 > 0)) throw new RangeError('refractive indices must be positive');
  return Math.atan(n2 / n1) / DEGREE;
}

export interface Reflectance {
  /** Reflected fraction of the intensity polarised perpendicular to the plane of incidence (s). */
  s: number;
  /** Reflected fraction of the intensity polarised in the plane of incidence (p). */
  p: number;
  /** Reflected fraction of unpolarised light: (s + p) / 2. */
  unpolarised: number;
  /** Refraction angle in degrees. */
  refractionDeg: number;
}

/** Fresnel reflectance (intensity) at a lossless dielectric interface for incidence angle `incidenceDeg` in [0, 90) from index n1 to n2 (n1 < n2 or n1 > n2 below the critical angle). */
export function fresnelReflectance(n1: number, n2: number, incidenceDeg: number): Reflectance {
  if (!(n1 > 0) || !(n2 > 0)) throw new RangeError('refractive indices must be positive');
  requireFinite(incidenceDeg, 'incidenceDeg');
  if (incidenceDeg < 0 || incidenceDeg >= 90) throw new RangeError('incidenceDeg must be in [0, 90)');
  const ti = incidenceDeg * DEGREE;
  const sinT = (n1 * Math.sin(ti)) / n2;
  if (sinT >= 1) throw new RangeError('total internal reflection: no transmitted wave');
  const tt = Math.asin(sinT);
  const ci = Math.cos(ti);
  const ct = Math.cos(tt);
  const rs = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct);
  const rp = (n2 * ci - n1 * ct) / (n2 * ci + n1 * ct);
  const s = rs * rs;
  const p = rp * rp;
  return { s, p, unpolarised: (s + p) / 2, refractionDeg: tt / DEGREE };
}
