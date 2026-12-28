// Gravitational lensing by a compact mass in the weak-field, small-angle limit: deflection, image places, brightness, microlensing.
// Sources and open points: docs/specs/2026-12-28-gravitational-lens-design.md. SI units unless a name says otherwise.

export const C = 299792458; // m/s, exact
export const GM_SUN = 1.32712440018e20; // m^3/s^2; known far better than G and the mass apart
export const R_SUN = 6.957e8; // m, IAU nominal solar radius
export const AU = 1.495978707e11; // m
export const PARSEC = 3.0856775814914e16; // m
export const KPC = 1000 * PARSEC;
export const DAY = 86400;
export const ARCSEC = Math.PI / 648000; // rad
export const SUN_ANGLE = Math.asin(R_SUN / AU) / ARCSEC; // arcsec, radius of the Sun seen from 1 au

export interface Deflector {
  name: string;
  gm: number; // m^3/s^2
  radius: number; // m
  color: string;
}
export const DEFLECTORS: Record<string, Deflector> = {
  sun: { name: 'Matahari', gm: GM_SUN, radius: R_SUN, color: '#fbbf24' },
  jupiter: { name: 'Jupiter', gm: 1.26687e17, radius: 7.1492e7, color: '#d6a06b' },
  earth: { name: 'Bumi', gm: 3.986004e14, radius: 6.3781e6, color: '#3b82f6' },
  dwarf: { name: 'Katai putih', gm: 0.6 * GM_SUN, radius: 8.9e6, color: '#dbeafe' }, // example: 0.6 solar masses, 8,900 km
};

/** Deflection of light that passes at distance b from the centre, rad: 4GM/(c^2 b). */
export const deflection = (gm: number, b: number) => (4 * gm) / (C * C * b);
/** The older calculation with Newton's gravity gives half of it. */
export const newtonDeflection = (gm: number, b: number) => deflection(gm, b) / 2;
/** Distance behind the mass at which parallel rays that pass at b cross the axis, m. */
export const crossing = (gm: number, b: number) => b / deflection(gm, b);

/** Einstein angle in rad for distances to the lens, to the source, and between them (angular-diameter distances). */
export const einsteinAngle = (gm: number, dl: number, ds: number, dls: number) => Math.sqrt(((4 * gm) / (C * C)) * (dls / (dl * ds)));
export const SOURCE_KPC = 8; // stars near the centre of the Milky Way
/** Inside the Milky Way space may be treated as flat, so the distance between lens and source is the plain difference. */
export const nearbyAngle = (suns: number, lensKpc: number) => einsteinAngle(suns * GM_SUN, lensKpc * KPC, SOURCE_KPC * KPC, (SOURCE_KPC - lensKpc) * KPC);
/** Time in s to move one Einstein radius at the sideways speed (m/s). */
export const crossingTime = (suns: number, lensKpc: number, speed: number) => (nearbyAngle(suns, lensKpc) * lensKpc * KPC) / speed;

/** Image places in Einstein angles for a source at u >= 0; the second one lies on the other side (negative). */
export const imagePlaces = (u: number): [number, number] => [(u + Math.hypot(u, 2)) / 2, (u - Math.hypot(u, 2)) / 2];
/** Total brightness of both images of a point source, times the brightness without a lens. */
export const brightness = (u: number) => (u * u + 2) / (u * Math.hypot(u, 2));
/** Brightness of the outer and the inner image apart. */
export const imageBrightness = (u: number): [number, number] => [(brightness(u) + 1) / 2, (brightness(u) - 1) / 2];
/** Separation during a passage: closest approach u0, time in Einstein times. */
export const separation = (u0: number, time: number) => Math.hypot(u0, time);

/** Image of one point of the source plane (Einstein angles); side +1: outer image, -1: inner image. */
export function imagePoint([y, z]: [number, number], side: 1 | -1): [number, number] {
  const u = Math.max(1e-6, Math.hypot(y, z));
  const place = imagePlaces(u)[side === 1 ? 0 : 1];
  return [(y / u) * place, (z / u) * place];
}
/** Outlines of both images of a round source of radius r. When the source covers the axis they are the edges of a ring. */
export const outlines = (y: number, z: number, r: number, parts = 48): [number, number][][] =>
  ([1, -1] as const).map((side) => Array.from({ length: parts }, (_, i) => imagePoint([y + r * Math.cos((2 * Math.PI * i) / parts), z + r * Math.sin((2 * Math.PI * i) / parts)], side)));
