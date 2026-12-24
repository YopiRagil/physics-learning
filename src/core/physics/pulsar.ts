// Neutron stars and pulsars: lighthouse geometry, collapse with constant angular momentum, surface gravity, break-up spin,
// magnetic dipole braking and the delay of radio waves among interstellar electrons. Newtonian gravity; SI units unless noted.
import { MU_SUN, SOLAR_MASS } from './blackhole';
import { ELECTRON_MASS, ELEMENTARY_CHARGE, SPEED_OF_LIGHT, VACUUM_PERMEABILITY, VACUUM_PERMITTIVITY } from './constants';
import { LIGHT_YEAR, PARSEC } from './stars';

const DEG = Math.PI / 180;

// ---- lighthouse ----
export const BEAM = 12; // half width of the example beam, degrees
/** Angle between the nearer beam and the direction of Earth, degrees. Both angles are measured from the spin axis. */
export function beamAngle(tilt: number, earth: number, phase: number): number {
  const c = Math.sin(tilt * DEG) * Math.sin(earth * DEG) * Math.cos(phase) + Math.cos(tilt * DEG) * Math.cos(earth * DEG);
  return Math.acos(Math.min(1, Math.abs(c))) / DEG;
}
/** Brightness seen from Earth, 0 to 1 (simple example shape, zero outside the beam). */
export const brightness = (tilt: number, earth: number, phase: number) => Math.max(0, 1 - (beamAngle(tilt, earth, phase) / BEAM) ** 2);
/** What Earth sees in one turn: the number of pulses, or a light that never goes out. */
export function sight(tilt: number, earth: number): { pulses: number; steady: boolean; always: boolean } {
  const first = brightness(tilt, earth, 0);
  const second = brightness(tilt, earth, Math.PI);
  const seen = Array.from({ length: 73 }, (_, i) => brightness(tilt, earth, (i / 36) * Math.PI));
  const [low, high] = [Math.min(...seen), Math.max(...seen)];
  return { pulses: high < 0.005 ? 0 : (first > 0.005 ? 1 : 0) + (second > 0.005 && low <= 0 ? 1 : 0), steady: high > 0.005 && high - low < 0.005, always: low > 0.005 };
}

// ---- collapse ----
/** Period after a uniform ball shrinks to `ratio` of its radius with its angular momentum (I w, I ~ R^2) unchanged. */
export const shrunkPeriod = (period: number, ratio: number) => period * ratio * ratio;
export const CORE_RADIUS = 3e6; // m, example radius of the stellar core before the collapse

// ---- the star itself ----
export const starDensity = (suns: number, radius: number) => (suns * SOLAR_MASS) / ((4 / 3) * Math.PI * radius ** 3);
export const starGravity = (gm: number, radius: number) => gm / radius ** 2;
export const dropTime = (g: number, height: number) => Math.sqrt((2 * height) / g);
export const dropSpeed = (g: number, height: number) => Math.sqrt(2 * g * height);
export const crossing = (radius: number) => (2 * radius) / SPEED_OF_LIGHT;

export interface Spinner {
  name: string;
  gm: number; // m^3/s^2
  radius: number; // m
}
export const EARTH: Spinner = { name: 'Bumi', gm: 3.986e14, radius: 6.371e6 };
/** Sirius B: about 1.02 solar masses and 0.0084 solar radii. */
export const WHITE_DWARF: Spinner = { name: 'Katai putih', gm: 1.018 * MU_SUN, radius: 5.84e6 };
export const neutronStar = (suns: number, km: number): Spinner => ({ name: 'Bintang neutron', gm: suns * MU_SUN, radius: km * 1000 });
/** Period at which gravity can just hold a stone on the equator of a rigid ball, s. */
export const limitPeriod = ({ gm, radius }: Spinner) => 2 * Math.PI * Math.sqrt(radius ** 3 / gm);
export const equatorSpeed = (radius: number, period: number) => (2 * Math.PI * radius) / period;

/** Path of a loose stone in units of the radius, launched along the equator at `rate` times the limiting speed. */
export function loosePath(rate: number, step: number, count: number): [number, number][] {
  let [x, y, vx, vy] = [1, 0, 0, rate];
  const path: [number, number][] = [[x, y]];
  for (let i = 0; i < count; i += 1) {
    const pull = (): [number, number] => {
      const r3 = Math.hypot(x, y) ** 3;
      return [-x / r3, -y / r3];
    };
    let [ax, ay] = pull();
    vx += (ax * step) / 2;
    vy += (ay * step) / 2;
    x += vx * step;
    y += vy * step;
    [ax, ay] = pull();
    vx += (ax * step) / 2;
    vy += (ay * step) / 2;
    path.push([x, y]);
  }
  return path;
}

// ---- braking ----
export const INERTIA = 1e38; // kg m^2, conventional value
export const FIELD_RADIUS = 1e4; // m, conventional radius in the field estimate
export const YEAR = 3.15576e7; // s

export interface Pulsar {
  name: string;
  period: number; // s
  slowing: number; // s/s
}
export const PULSARS: Record<string, Pulsar> = {
  crab: { name: 'Pulsar Kepiting', period: 0.0334, slowing: 4.21e-13 },
  vela: { name: 'Pulsar Vela', period: 0.0893, slowing: 1.25e-13 },
  first: { name: 'PSR B1919+21', period: 1.3373, slowing: 1.35e-15 },
};
/** Characteristic age P / (2 dP/dt), s: braking index 3 and a birth period much shorter than now. */
export const pulsarAge = ({ period, slowing }: Pulsar) => period / (2 * slowing);
/** Equatorial surface field from vacuum dipole braking, T; the usual 3.2e19 sqrt(P Pdot) gauss. */
export const pulsarField = ({ period, slowing }: Pulsar) =>
  Math.sqrt((3 * VACUUM_PERMEABILITY * SPEED_OF_LIGHT ** 3 * INERTIA * period * slowing) / (32 * Math.PI ** 3 * FIELD_RADIUS ** 6));
/** Rotational energy lost per second, W. */
export const spinPower = ({ period, slowing }: Pulsar) => (4 * Math.PI ** 2 * INERTIA * slowing) / period ** 3;
/** The same pulsar `ages` characteristic ages from now with an unchanged field: P^2 grows evenly. */
export function later(star: Pulsar, ages: number): Pulsar {
  const stretch = Math.sqrt(1 + ages);
  return { ...star, period: star.period * stretch, slowing: star.slowing / stretch };
}
/** Period at birth if the true age is known (constant field), s. */
export const birthPeriod = (star: Pulsar, age: number) => star.period * Math.sqrt(1 - age / pulsarAge(star));

// ---- dispersion ----
const PER_CM3 = 1e6;
/** e^2 / (8 pi^2 eps0 m c) for a column of 1 pc per cm^3, s Hz^2. */
export const DISPERSION = ((ELEMENTARY_CHARGE ** 2 / (8 * Math.PI ** 2 * VACUUM_PERMITTIVITY * ELECTRON_MASS * SPEED_OF_LIGHT)) * PER_CM3 * PARSEC);
export const BANDS = [1400, 700, 400]; // MHz
/** Delay behind a wave of 1,400 MHz, s; dm in pc/cm^3, f in MHz. */
export const delayAt = (dm: number, mhz: number) => DISPERSION * dm * (1 / (mhz * 1e6) ** 2 - 1 / (BANDS[0] * 1e6) ** 2);
export const distancePc = (dm: number, electrons: number) => dm / electrons;
export const LY_PER_PC = PARSEC / LIGHT_YEAR;
