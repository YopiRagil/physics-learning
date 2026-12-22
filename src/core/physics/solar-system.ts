// Earth, Sun and Moon: the Sun's declination through the year (seasons, day length, noon altitude), the phases of the Moon, and the
// geometry of solar eclipses. Angles are in degrees unless the name says otherwise; angular sizes in arcminutes; distances in km.
// Simplified models: a circular Moon orbit tilted against the ecliptic, the mean Sun distance, no atmosphere. Pure functions.

/** Tilt of Earth's axis to its orbit (obliquity of the ecliptic), degrees (about 23.44 deg, J2000). */
export const AXIAL_TILT = 23.44;

/** Mean synodic month (new moon to new moon), days. */
export const SYNODIC_MONTH = 29.530589;

/** Inclination of the Moon's orbit to the ecliptic, degrees (mean value 5.145 deg). */
export const LUNAR_INCLINATION = 5.145;

/** Radii and distances, km. */
export const SUN_RADIUS = 695700;
export const MOON_RADIUS = 1737.4;
export const EARTH_EQUATORIAL_RADIUS = 6378.137;
export const SUN_DISTANCE = 149597870.7;

/** Earth-Moon distance choices, km: typical perigee and apogee values (rounded; the true extremes reach about 356 400 and
 * 406 700 km) and the mean. */
export const MOON_DISTANCE = {
  perigee: 363300,
  mean: 384400,
  apogee: 405500,
} as const;
export type MoonDistanceKey = keyof typeof MOON_DISTANCE;

const DEG = Math.PI / 180;

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export interface DateLabel {
  day: number;
  month: string;
}

/** Calendar date (non-leap year) of a day-of-year number 1..365. */
export function dateOfDay(dayOfYear: number): DateLabel {
  let remaining = Math.min(365, Math.max(1, Math.round(dayOfYear)));
  for (let i = 0; i < 12; i += 1) {
    if (remaining <= MONTH_LENGTHS[i]) return { day: remaining, month: MONTH_NAMES[i] };
    remaining -= MONTH_LENGTHS[i];
  }
  return { day: 31, month: 'Desember' };
}

/**
 * Declination of the Sun, degrees, for a day of the year (1 = 1 January). Spencer (1971) Fourier series, accurate to about 0.05 deg;
 * about +23.44 at the June solstice, -23.44 at the December solstice and near 0 at the equinoxes.
 */
export function solarDeclination(dayOfYear: number): number {
  const g = (2 * Math.PI * (dayOfYear - 1)) / 365;
  const rad =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  return rad / DEG;
}

/** Altitude of the Sun at local noon, degrees above the horizon (negative = below it): 90 - |latitude - declination|. */
export function noonAltitude(latitude: number, declination: number): number {
  return 90 - Math.abs(latitude - declination);
}

/** Length of the day, hours, between sunrise and sunset of the Sun's centre (no refraction); 24 = polar day, 0 = polar night. */
export function dayLength(latitude: number, declination: number): number {
  const x = -Math.tan(latitude * DEG) * Math.tan(declination * DEG);
  if (x <= -1) return 24;
  if (x >= 1) return 0;
  return (24 * Math.acos(x)) / Math.PI;
}

/** Angle Moon-Earth-Sun elongation seen from Earth, degrees, for the Moon's age in days (0 = new moon), on a circular orbit. */
export function moonElongation(age: number): number {
  return (360 * age) / SYNODIC_MONTH;
}

/** Fraction of the Moon's visible disk that is lit, 0..1: (1 - cos(elongation)) / 2. */
export function moonIlluminatedFraction(age: number): number {
  return (1 - Math.cos(moonElongation(age) * DEG)) / 2;
}

/** Phase name for the Moon's age in days (eight 45-degree sectors of the elongation). */
export function moonPhaseName(age: number): string {
  const e = (((moonElongation(age) + 22.5) % 360) + 360) % 360;
  const names = [
    'Bulan baru',
    'Sabit awal',
    'Kuartal awal',
    'Cembung awal',
    'Purnama',
    'Cembung akhir',
    'Kuartal akhir',
    'Sabit akhir',
  ];
  return names[Math.floor(e / 45) % 8];
}

/**
 * Time of moonrise, hours of local solar time (0..24), for a Moon of the given age, for an observer on the equator at an equinox:
 * a new moon rises with the Sun at 06:00 and the Moon rises about 24/29.53 h later each day.
 */
export function moonriseHour(age: number): number {
  return (((6 + (24 * age) / SYNODIC_MONTH) % 24) + 24) % 24;
}

/** Angular radius of a sphere of radius `radius` seen from distance `distance`, arcminutes. */
export function angularRadius(radius: number, distance: number): number {
  return (Math.asin(radius / distance) / DEG) * 60;
}

/** Horizontal parallax of the Moon (angle that Earth's equatorial radius subtends at the Moon), arcminutes. */
export function horizontalParallax(moonDistance: number): number {
  return angularRadius(EARTH_EQUATORIAL_RADIUS, moonDistance);
}

/**
 * Angular distance, arcminutes, between the Moon's centre and the ecliptic (hence from the Sun's centre) at new moon, as seen from
 * Earth's centre, when the Moon is u degrees (argument of latitude) from the node of its orbit: asin(sin i sin u).
 */
export function newMoonOffset(u: number): number {
  return (Math.asin(Math.sin(LUNAR_INCLINATION * DEG) * Math.sin(u * DEG)) / DEG) * 60;
}

/** Fraction (0..1) of the Sun's disk (radius rs) hidden by the Moon's disk (radius rm) with centres s apart; all in the same unit. */
export function coveredFraction(rs: number, rm: number, s: number): number {
  const d = Math.abs(s);
  if (d >= rs + rm) return 0;
  if (d <= Math.abs(rm - rs)) return rm >= rs ? 1 : (rm * rm) / (rs * rs);
  const a = Math.acos((d * d + rs * rs - rm * rm) / (2 * d * rs));
  const b = Math.acos((d * d + rm * rm - rs * rs) / (2 * d * rm));
  const area =
    rs * rs * a +
    rm * rm * b -
    0.5 * Math.sqrt((-d + rs + rm) * (d + rs - rm) * (d - rs + rm) * (d + rs + rm));
  return area / (Math.PI * rs * rs);
}

export type EclipseKind = 'none' | 'partial' | 'annular' | 'total';

export interface EclipseResult {
  sunRadius: number;
  moonRadius: number;
  parallax: number;
  /** Separation of the centres seen from Earth's centre, arcminutes. */
  offset: number;
  /** Smallest separation reachable from some place on Earth (offset - parallax, not below 0), arcminutes. */
  bestSeparation: number;
  kind: EclipseKind;
  /** Fraction of the Sun's disk covered at that best place, 0..1. */
  covered: number;
}

/**
 * Solar eclipse seen from the most favourable place on Earth: the observer can shift the Moon's apparent position by up to the
 * horizontal parallax, so the apparent separation can be reduced to max(0, offset - parallax). Total when the Moon's disk is the
 * larger and covers the Sun, annular when it is the smaller and lies inside the Sun's disk, partial when the disks overlap.
 */
export function solarEclipse(moonDistance: number, u: number): EclipseResult {
  const sunRadius = angularRadius(SUN_RADIUS, SUN_DISTANCE);
  const moonRadius = angularRadius(MOON_RADIUS, moonDistance);
  const parallax = horizontalParallax(moonDistance);
  const offset = newMoonOffset(u);
  const bestSeparation = Math.max(0, offset - parallax);
  let kind: EclipseKind = 'none';
  if (bestSeparation < sunRadius + moonRadius) {
    if (bestSeparation <= Math.abs(moonRadius - sunRadius)) kind = moonRadius >= sunRadius ? 'total' : 'annular';
    else kind = 'partial';
  }
  return {
    sunRadius,
    moonRadius,
    parallax,
    offset,
    bestSeparation,
    kind,
    covered: coveredFraction(sunRadius, moonRadius, bestSeparation),
  };
}
