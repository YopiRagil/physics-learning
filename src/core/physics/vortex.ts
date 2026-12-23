// Vortices: a core that turns like a solid with a free vortex around it (Rankine), its water surface and pressure, and a tropical
// cyclone in gradient-wind balance. SI units. See docs/specs/2026-12-23-vortex-design.md for the sources.
export const GRAVITY = 9.81;
export const AIR_DENSITY = 1.15;
const EARTH_SPIN = 7.2921e-5;

/** Speed at distance r when the largest speed `top` is at the edge of the core. */
export const swirl = (r: number, core: number, top: number) => (r <= core ? (top * r) / core : (top * core) / r);
/** Pressure drop at distance r compared with far away, divided by the density: integral of v^2 / r. */
export const dropPerDensity = (r: number, core: number, top: number) =>
  r <= core ? top ** 2 * (1 - 0.5 * (r / core) ** 2) : 0.5 * (top * core / r) ** 2;
/** Depth of the water surface below the far level, m. */
export const dip = (r: number, core: number, top: number) => dropPerDensity(r, core, top) / GRAVITY;

/** Lowest three-second gust of each class, km/h. */
export const EF_SCALE = [105, 138, 178, 218, 267, 323] as const;
/** Class 0 to 5, or null below the scale. */
export function efClass(kmh: number): number | null {
  const rounded = Math.round(kmh);
  let found: number | null = null;
  EF_SCALE.forEach((from, i) => {
    if (rounded >= from) found = i;
  });
  return found;
}

export const coriolis = (latitudeDeg: number) => 2 * EARTH_SPIN * Math.sin((latitudeDeg * Math.PI) / 180);
export const PEAKEDNESS = 1.5; // shape number B of the pressure profile, example

/** Pressure (Pa) below the surroundings at distance r of a cyclone whose centre is `deficit` lower. */
export const stormDrop = (r: number, core: number, deficit: number) => deficit * (1 - Math.exp(-((core / r) ** PEAKEDNESS)));
/** Gradient wind at distance r, m/s: the pressure force supplies the centripetal force plus the Coriolis force. */
export function stormWind(r: number, core: number, deficit: number, latitudeDeg: number): number {
  if (r <= 0) return 0;
  const x = (core / r) ** PEAKEDNESS;
  const push = (PEAKEDNESS * deficit * x * Math.exp(-x)) / AIR_DENSITY; // r / density * dp/dr
  const half = (r * Math.abs(coriolis(latitudeDeg))) / 2;
  return Math.sqrt(push + half ** 2) - half;
}
/** Largest distance with at least this wind, m; 0 when it never blows that hard. */
export function windRadius(wind: number, core: number, deficit: number, latitudeDeg: number): number {
  for (let r = 1500e3; r >= core; r -= 1e3) if (stormWind(r, core, deficit, latitudeDeg) >= wind) return r;
  return 0;
}
