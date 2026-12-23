// Sundial: where the Sun stands, how long a stick's shadow is, and why a sundial and a clock differ. Angles in degrees, times in hours.
// See docs/specs/2026-12-23-sundial-design.md for the sources. The declination comes from solar-system.ts.
const DEG = Math.PI / 180;

/** Unit vector to the Sun in the local frame. */
export interface SunVector {
  east: number;
  north: number;
  up: number;
}

/** Hour angle, degrees, for a solar time: 15 degrees per hour, 0 at solar noon, positive in the afternoon. */
export const hourAngle = (solarTime: number) => 15 * (solarTime - 12);

export function sunVector(latitude: number, declination: number, solarTime: number): SunVector {
  const [f, d, h] = [latitude * DEG, declination * DEG, hourAngle(solarTime) * DEG];
  return {
    east: -Math.cos(d) * Math.sin(h),
    north: Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(h),
    up: Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h),
  };
}

/** Altitude of the Sun, degrees above the horizon. */
export const altitudeOf = (sun: SunVector) => Math.asin(Math.max(-1, Math.min(1, sun.up))) / DEG;

/** Length of the shadow of an upright stick on level ground, same unit as the stick; Infinity when the Sun is not up. */
export const shadowLength = (stick: number, sun: SunVector) => (sun.up <= 1e-6 ? Infinity : (stick * Math.hypot(sun.east, sun.north)) / sun.up);

/** Equation of time, minutes: apparent minus mean solar time. `dayOfYear` 1 = 1 January; the reference year is 2026. */
export function equationOfTime(dayOfYear: number): number {
  const d = 6.24004077 + 0.01720197 * (365.25 * (2026 - 2000) + dayOfYear - 1);
  return -7.659 * Math.sin(d) + 9.863 * Math.sin(2 * d + 3.5932);
}

/** Minutes a sundial lags because the place lies west of the meridian of its time zone (negative: it runs ahead). */
export const longitudeLag = (zoneMeridian: number, longitude: number) => 4 * (zoneMeridian - longitude);

/** Solar time, hours, when the clock shows `clock`. */
export const solarTimeOf = (clock: number, dayOfYear: number, zoneMeridian: number, longitude: number) =>
  clock + (equationOfTime(dayOfYear) - longitudeLag(zoneMeridian, longitude)) / 60;

export interface Place {
  label: string;
  latitude: number;
  longitude: number;
  zone: string;
  /** Meridian of the time zone, degrees east. */
  meridian: number;
}

/** Rounded coordinates of Indonesian cities. */
export const PLACES: Record<string, Place> = {
  aceh: { label: 'Banda Aceh', latitude: 5.55, longitude: 95.32, zone: 'WIB', meridian: 105 },
  jakarta: { label: 'Jakarta', latitude: -6.2, longitude: 106.85, zone: 'WIB', meridian: 105 },
  surabaya: { label: 'Surabaya', latitude: -7.25, longitude: 112.75, zone: 'WIB', meridian: 105 },
  makassar: { label: 'Makassar', latitude: -5.15, longitude: 119.43, zone: 'WITA', meridian: 120 },
  jayapura: { label: 'Jayapura', latitude: -2.53, longitude: 140.7, zone: 'WIT', meridian: 135 },
};
