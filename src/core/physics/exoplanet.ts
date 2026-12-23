// Planets of other stars: transit, wobble of the star and the habitable zone. See docs/specs/2026-12-23-exoplanet-design.md.
const G = 6.6743e-11;
const SUN = 1.98847e30;
const SUN_RADIUS = 6.957e8;
export const AU = 1.495978707e11;
const EARTH_RADIUS = 6.371e6;
export const JUPITER = 1.89813e27;
export const DAY = 86400;

/** Mass, radius and light in units of the Sun. */
export const STARS = {
  sun: { name: 'Matahari', mass: 1, radius: 1, light: 1, color: '#fde047' },
  peg: { name: '51 Pegasi', mass: 1.09, radius: 1.152, light: 1.398, color: '#fde68a' },
  trappist: { name: 'TRAPPIST-1', mass: 0.0898, radius: 0.1191, light: 5.66e-4, color: '#fb7185' },
} as const;
export type StarKey = keyof typeof STARS;

/** Orbit size (m) from the period (s) and back, for a planet much lighter than its star. */
export const orbitOf = (star: StarKey, period: number) => Math.cbrt((G * STARS[star].mass * SUN * period ** 2) / (4 * Math.PI ** 2));
export const periodOf = (star: StarKey, orbit: number) => 2 * Math.PI * Math.sqrt(orbit ** 3 / (G * STARS[star].mass * SUN));

/** Radius of the planet (Earth radii) compared with its star. */
export const sizeRatio = (star: StarKey, planet: number) => (planet * EARTH_RADIUS) / (STARS[star].radius * SUN_RADIUS);
/** Share of the disc of the star that is covered; k is the size ratio, d the distance of the centres in star radii. */
export function covered(k: number, d: number): number {
  if (d >= 1 + k) return 0;
  if (d <= Math.abs(1 - k)) return Math.min(1, k * k);
  const a = Math.acos((d * d + k * k - 1) / (2 * d * k));
  const b = Math.acos((d * d + 1 - k * k) / (2 * d));
  return (k * k * a + b - 0.5 * Math.sqrt((-d + k + 1) * (d + k - 1) * (d - k + 1) * (d + k + 1))) / Math.PI;
}
/** Time the centre of the planet needs to cross the middle of the star, s, and the chance that we see it cross. */
export function transit(star: StarKey, period: number) {
  const orbit = orbitOf(star, period);
  const near = (STARS[star].radius * SUN_RADIUS) / orbit;
  return { orbit, duration: (period / Math.PI) * Math.asin(Math.min(1, near)), chance: Math.min(1, near) };
}

/** Speed of the star around the common centre along our line of sight, m/s, and its distance from that centre, m. */
export function wobble(star: StarKey, planetMass: number, orbit: number, tilt: number) {
  const mass = STARS[star].mass * SUN;
  const total = mass + planetMass;
  const speed = Math.sqrt((G * total) / orbit) * (planetMass / total);
  return { speed, seen: speed * Math.sin(tilt), centre: (orbit * planetMass) / total };
}
export const starRadius = (star: StarKey) => STARS[star].radius * SUN_RADIUS;

/** Light received compared with the Earth at the two edges of the habitable zone (0.99 and 1.67 AU for the Sun). */
export const ZONE = { hot: 1 / 0.99 ** 2, cold: 1 / 1.67 ** 2 };
export const distanceFor = (star: StarKey, light: number) => Math.sqrt(STARS[star].light / light) * AU;
/** Temperature of a planet without an atmosphere, K. */
export const balance = (light: number, albedo: number) => 278.3 * (light * (1 - albedo)) ** 0.25;
