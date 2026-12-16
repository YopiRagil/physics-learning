// Geometric optics: reflection, refraction (Snell's law), critical angle and the thin lens / spherical mirror equation in the
// paraxial approximation. Angles are in degrees measured from the normal. Pure functions, no DOM access.
// Refractive indices are rounded textbook values for yellow light (about 589 nm); see docs/specs/2026-12-16-optics-design.md
// (they must be confirmed by the physics reviewer before a public release).

/** A transparent medium with its refractive index n = c / v. */
export interface Medium {
  id: string;
  name: string;
  n: number;
}

/** Air is taken as exactly 1.00 (the real value is 1.000293). Glass is ordinary crown glass; real glasses vary from about 1.45 to 1.9. */
export const AIR: Medium = { id: 'udara', name: 'Udara', n: 1.0 };
export const MEDIA: Record<string, Medium> = {
  air: { id: 'air', name: 'Air', n: 1.33 },
  kaca: { id: 'kaca', name: 'Kaca', n: 1.5 },
  intan: { id: 'intan', name: 'Intan', n: 2.42 },
};

const RAD = Math.PI / 180;

function requireIndex(n: number, name: string): void {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 1) throw new RangeError(`${name} must be a refractive index of at least 1, got ${n}`);
}

function requireAngle(angle: number): void {
  if (typeof angle !== 'number' || !Number.isFinite(angle) || angle < 0 || angle >= 90) {
    throw new RangeError(`incidence angle must be in [0, 90) degrees, got ${angle}`);
  }
}

/** Critical angle in degrees for light going from index n1 into n2, or null when n1 <= n2 (no total internal reflection). */
export function criticalAngle(n1: number, n2: number): number | null {
  requireIndex(n1, 'n1');
  requireIndex(n2, 'n2');
  return n1 > n2 ? Math.asin(n2 / n1) / RAD : null;
}

export interface Interface {
  /** Reflected angle, degrees (always equal to the incidence angle). */
  reflected: number;
  /** Refracted angle in degrees, or null when the light is totally reflected. */
  refracted: number | null;
  /** Critical angle in degrees (null when n1 <= n2). */
  critical: number | null;
  /** true when no refracted ray exists. */
  totalReflection: boolean;
}

/** Reflection and refraction at a flat boundary: theta_r = theta_i and n1 sin(theta_i) = n2 sin(theta_t). */
export function atInterface(n1: number, n2: number, incidence: number): Interface {
  requireIndex(n1, 'n1');
  requireIndex(n2, 'n2');
  requireAngle(incidence);
  const critical = criticalAngle(n1, n2);
  const sinT = (n1 * Math.sin(incidence * RAD)) / n2;
  // Beyond the critical angle sinT > 1. A tiny tolerance keeps the exactly-critical case (sinT = 1 up to rounding) refracting at 90 degrees.
  const totalReflection = sinT > 1 + 1e-12;
  return {
    reflected: incidence,
    refracted: totalReflection ? null : Math.asin(Math.min(1, sinT)) / RAD,
    critical,
    totalReflection,
  };
}

export type OpticKind = 'convexLens' | 'concaveLens' | 'concaveMirror' | 'convexMirror';

export interface ImageParams {
  kind: OpticKind;
  /** Magnitude of the focal length, cm (> 0). The sign follows from the kind. */
  focal: number;
  /** Object distance, cm (> 0, real object). */
  s: number;
  /** Object height, cm (> 0). */
  h: number;
}

export interface ImageResult {
  /** Signed focal length: positive for a convex lens and a concave mirror, negative for a concave lens and a convex mirror. */
  f: number;
  /** Image distance, cm: positive for a real image, negative for a virtual one, Infinity when the object is at the focal point. */
  sPrime: number;
  /** Lateral magnification M = -s'/s (NaN when the image is at infinity). */
  magnification: number;
  /** Signed image height h' = M h, cm (negative: inverted; NaN at infinity). */
  hImage: number;
  atInfinity: boolean;
  real: boolean;
  /** true when the image is upright (same orientation as the object). */
  upright: boolean;
  /** 'diperbesar', 'diperkecil' or 'sama besar' (undefined at infinity). */
  size: 'diperbesar' | 'diperkecil' | 'sama besar' | null;
  /** Whether the device is a mirror (light returns to the object side) rather than a lens. */
  mirror: boolean;
  /** Whether the device converges parallel light (f > 0). */
  converging: boolean;
}

/** Thin lens and spherical mirror (paraxial): 1/f = 1/s + 1/s', M = -s'/s. */
export function imageOf({ kind, focal, s, h }: ImageParams): ImageResult {
  if (!['convexLens', 'concaveLens', 'concaveMirror', 'convexMirror'].includes(kind)) throw new RangeError(`unknown optic kind: ${String(kind)}`);
  for (const [value, name] of [[focal, 'focal'], [s, 's'], [h, 'h']] as const) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
  const converging = kind === 'convexLens' || kind === 'concaveMirror';
  const mirror = kind === 'concaveMirror' || kind === 'convexMirror';
  const f = converging ? focal : -focal;
  // s = f (only possible for a converging device): the rays leave parallel and the image is at infinity.
  if (Math.abs(s - f) < 1e-9) {
    return { f, sPrime: Infinity, magnification: NaN, hImage: NaN, atInfinity: true, real: false, upright: false, size: null, mirror, converging };
  }
  const sPrime = (s * f) / (s - f);
  const magnification = -sPrime / s;
  const abs = Math.abs(magnification);
  return {
    f,
    sPrime,
    magnification,
    hImage: magnification * h,
    atInfinity: false,
    real: sPrime > 0,
    upright: magnification > 0,
    size: Math.abs(abs - 1) < 1e-9 ? 'sama besar' : abs > 1 ? 'diperbesar' : 'diperkecil',
    mirror,
    converging,
  };
}
