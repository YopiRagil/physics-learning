// Aurora: how deep electrons reach into the air, where the magnetic field stops the solar wind, and particles bouncing along a
// field line of a dipole. SI units unless noted. See docs/specs/2026-12-23-aurora-design.md for the sources.
export const EARTH_RADIUS = 6.371e6;
export const FIELD_EQUATOR = 3.12e-5; // T, at the surface
const MU0 = 1.25663706e-6;
const PROTON_MASS = 1.67262e-27;
const LIGHT = 299792458;
const REST_KEV = 510.999; // electron

/** Air density (kg/m^3) against altitude (km), U.S. Standard Atmosphere 1976. */
const AIR: [number, number][] = [[80, 1.846e-5], [90, 3.416e-6], [100, 5.604e-7], [110, 9.708e-8], [120, 2.222e-8], [130, 8.152e-9], [150, 2.076e-9], [200, 2.541e-10], [250, 6.073e-11], [300, 1.916e-11], [400, 2.803e-12]];

/** Mass of air above each altitude of the table, kg/m^2; the density falls exponentially between two entries. */
const ABOVE: number[] = (() => {
  const out = new Array<number>(AIR.length).fill(0);
  out[AIR.length - 1] = AIR[AIR.length - 1][1] * 60e3;
  for (let i = AIR.length - 2; i >= 0; i -= 1) {
    const [[h0, d0], [h1, d1]] = [AIR[i], AIR[i + 1]];
    out[i] = out[i + 1] + ((d0 - d1) * (h1 - h0) * 1000) / Math.log(d0 / d1);
  }
  return out;
})();

/** Altitude (km) with this much air above it, kg/m^2. */
export function altitudeOf(column: number): number {
  let i = 0;
  while (i < AIR.length - 2 && ABOVE[i + 1] > column) i += 1;
  return AIR[i][0] + ((AIR[i + 1][0] - AIR[i][0]) * Math.log(ABOVE[i] / column)) / Math.log(ABOVE[i] / ABOVE[i + 1]);
}

/** Air an electron of this energy (keV) passes before it stops, kg/m^2. */
export const electronRange = (energy: number) => 10 * (4.3e-7 + 5.36e-6 * energy ** 1.67);
export const stopAltitude = (energy: number) => altitudeOf(electronRange(energy));
/** Altitude where most of the energy is given off, km. */
export const brightAltitude = (energy: number) => altitudeOf(0.45 * electronRange(energy));

/** Pressure of the solar wind, Pa; speed in km/s, density in protons per cm^3. */
export const windPressure = (speed: number, density: number) => density * 1e6 * PROTON_MASS * (speed * 1000) ** 2;
/** Distance of the edge of the magnetic shield on the Sun side, in Earth radii. */
export const standoff = (speed: number, density: number) => ((2 * FIELD_EQUATOR ** 2) / (MU0 * windPressure(speed, density))) ** (1 / 6);

/** Field along a dipole line at a magnetic latitude (rad), compared with the field where the line crosses the equator. */
export const fieldRatio = (latitude: number) => Math.sqrt(1 + 3 * Math.sin(latitude) ** 2) / Math.cos(latitude) ** 6;
const AIR_TOP = 1 + 100e3 / EARTH_RADIUS; // light is made at about 100 km
/** Latitude where the line that reaches `shell` Earth radii enters the air, rad. */
export const footLatitude = (shell: number) => Math.acos(Math.sqrt(AIR_TOP / shell));
/** Largest pitch angle at the equator that still reaches the air, rad. */
export const lossCone = (shell: number) => Math.asin(Math.sqrt(1 / fieldRatio(footLatitude(shell))));
/** Latitude where a particle with this pitch angle at the equator turns back, rad. */
export function mirrorLatitude(pitch: number): number {
  const target = 1 / Math.sin(pitch) ** 2;
  let [low, high] = [0, 1.55];
  for (let i = 0; i < 60; i += 1) {
    const mid = (low + high) / 2;
    if (fieldRatio(mid) < target) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
export const electronSpeed = (kev: number) => LIGHT * Math.sqrt(1 - (REST_KEV / (REST_KEV + kev)) ** 2);

/**
 * Travel from the equator to the turning point (or to the air): total time (s) and the latitude at evenly spaced shares of it.
 */
export function journey(shell: number, pitch: number, kev: number, steps = 400) {
  const end = Math.min(mirrorLatitude(pitch), footLatitude(shell));
  const s2 = Math.sin(pitch) ** 2;
  // latitude = end sin(u) keeps the integrand finite at the turning point
  const times = [0];
  const lats = [0];
  for (let i = 0; i < steps; i += 1) {
    const u = ((i + 0.5) / steps) * (Math.PI / 2);
    const lat = end * Math.sin(u);
    const path = Math.cos(lat) * Math.sqrt(1 + 3 * Math.sin(lat) ** 2) * end * Math.cos(u) * (Math.PI / 2 / steps);
    times.push(times[i] + path / Math.sqrt(Math.max(1e-9, 1 - s2 * fieldRatio(lat))));
    lats.push(end * Math.sin(((i + 1) / steps) * (Math.PI / 2)));
  }
  const total = times[steps];
  const at = (share: number) => {
    const t = Math.min(1, Math.max(0, share)) * total;
    let i = times.findIndex((x) => x >= t);
    if (i <= 0) return 0;
    i -= 1;
    return lats[i] + ((lats[i + 1] - lats[i]) * (t - times[i])) / (times[i + 1] - times[i]);
  };
  return { time: (total * shell * EARTH_RADIUS) / electronSpeed(kev), latitudeAt: at, end };
}
