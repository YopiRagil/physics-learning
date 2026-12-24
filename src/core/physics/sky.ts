/** Sky colours by Rayleigh scattering, and the inferior mirage over a hot road. */
import { planck } from './blackbody';
import { measure } from './lamps';

const SUN = 5772; // K

/** Vertical optical depth of clean air at sea level (Hansen & Travis 1974); wavelength in nm. */
export function depth(nm: number): number {
  const um = nm / 1000;
  return 0.008569 * um ** -4 * (1 + 0.0113 * um ** -2 + 0.00013 * um ** -4);
}

/** Air mass by Kasten & Young (1989); altitude in degrees. */
export const airMass = (altitude: number) => 1 / (Math.sin((altitude * Math.PI) / 180) + 0.50572 * (altitude + 6.07995) ** -1.6364);

/** Share of direct sunlight that arrives. */
export const direct = (nm: number, altitude: number) => Math.exp(-depth(nm) * airMass(altitude));

export const sunLight = (altitude: number) => measure((nm) => planck(nm * 1e-9, SUN) * direct(nm, altitude));

/** Light of one patch of sky, scattered once in a flat layer of clean air. */
export function skyLight(altitude: number, looking: number) {
  const sun = airMass(altitude);
  const view = airMass(looking) + 1e-4;
  const share = (nm: number) => {
    const t = depth(nm);
    return Math.abs(view - sun) < 1e-3 ? t * view * Math.exp(-t * view) : (view * (Math.exp(-t * sun) - Math.exp(-t * view))) / (view - sun);
  };
  return measure((nm) => planck(nm * 1e-9, SUN) * share(nm));
}

/** Scattering compared with 550 nm. */
export const scatterStrength = (kind: string, nm: number) => (kind === 'air' ? (550 / nm) ** 4 : 1);
/** Degree of polarisation of light that air scatters through an angle in degrees. */
export function skyPolarisation(angle: number): number {
  const c = Math.cos((angle * Math.PI) / 180) ** 2;
  return (1 - c) / (1 + c);
}

/** Refractive index of air at 1 atm; kelvin. */
export const airIndex = (kelvin: number) => 1 + (0.000293 * 273.15) / kelvin;
export const HOT_LAYER = 0.1; // m, example thickness of the hot layer

/** Mirage over a road that is `hotter` degrees above air of `celsius`, seen from a height in metres. */
export function mirage(celsius: number, hotter: number, eye: number) {
  const air = celsius + 273.15;
  const index = (y: number) => airIndex(air + hotter * Math.exp(-Math.max(0, y) / HOT_LAYER));
  const limit = Math.sqrt(Math.max(0, 2 * (index(eye) / index(0) - 1))); // rad, steepest ray that still turns
  return { index, limit, start: limit > 0 ? eye / limit : Infinity };
}

/** Height of a ray that leaves the eye downwards at an angle in rad, every `step` metres; stops at the road. */
export function traceRay(index: (y: number) => number, eye: number, angle: number, length: number, count: number): [number, number][] {
  const points: [number, number][] = [[0, eye]];
  const fine = 40;
  const dx = length / count / fine;
  let y = eye;
  let slope = -angle;
  for (let i = 1; i <= count; i += 1) {
    for (let k = 0; k < fine; k += 1) {
      const bend = (at: number) => (index(at + 1e-4) - index(at - 1e-4)) / 2e-4;
      const half = slope + (bend(y) * dx) / 2;
      y += half * dx;
      slope = half + (bend(y) * dx) / 2;
      if (y <= 0) return [...points, [(i - 1) * dx * fine + (k + 1) * dx, 0]];
    }
    points.push([i * dx * fine, y]);
  }
  return points;
}
