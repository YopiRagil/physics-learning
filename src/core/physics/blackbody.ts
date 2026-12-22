// Blackbody radiation: Planck's law, the Rayleigh-Jeans formula it replaced, Wien and Stefan-Boltzmann. Ideal emitter (emissivity 1). SI units.
import { BOLTZMANN_CONSTANT, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';
import { STEFAN_BOLTZMANN, WIEN_CONSTANT } from './stars';

/** Limits of visible light used here, m. */
export const VISIBLE = { from: 380e-9, to: 780e-9 };

export const totalPower = (temperature: number): number => STEFAN_BOLTZMANN * temperature ** 4;
export const peakWavelength = (temperature: number): number => WIEN_CONSTANT / temperature;

/** hc / (lambda k T): photon energy compared with the thermal energy kT. */
export const reducedEnergy = (wavelength: number, temperature: number): number =>
  (PLANCK_CONSTANT * SPEED_OF_LIGHT) / (wavelength * BOLTZMANN_CONSTANT * temperature);

/** Power per area and per metre of wavelength leaving the surface, W/m^3 (Planck). Its area under the curve is sigma T^4. */
export const planck = (wavelength: number, temperature: number): number =>
  (2 * Math.PI * PLANCK_CONSTANT * SPEED_OF_LIGHT ** 2) / wavelength ** 5 / Math.expm1(reducedEnergy(wavelength, temperature));

/** The same quantity from classical physics (Rayleigh-Jeans); grows without limit at short wavelengths. */
export const rayleighJeans = (wavelength: number, temperature: number): number =>
  (2 * Math.PI * SPEED_OF_LIGHT * BOLTZMANN_CONSTANT * temperature) / wavelength ** 4;

/** Fraction of the total power emitted at wavelengths shorter than the given one (standard series for the Planck integral). */
export function fractionBelow(wavelength: number, temperature: number): number {
  const x = reducedEnergy(wavelength, temperature);
  let sum = 0;
  for (let n = 1; n <= 200; n++) {
    const term = Math.exp(-n * x) * (x ** 3 / n + (3 * x * x) / n ** 2 + (6 * x) / n ** 3 + 6 / n ** 4);
    sum += term;
    if (term < 1e-14) break;
  }
  return (15 / Math.PI ** 4) * sum;
}

export function shares(temperature: number): { ultraviolet: number; visible: number; infrared: number } {
  const ultraviolet = fractionBelow(VISIBLE.from, temperature);
  const upToRed = fractionBelow(VISIBLE.to, temperature);
  return { ultraviolet, visible: upToRed - ultraviolet, infrared: 1 - upToRed };
}

const bell = (x: number, mean: number, below: number, above: number): number => Math.exp(-0.5 * ((x - mean) / (x < mean ? below : above)) ** 2);

/** Approximate screen colour of the glow, scaled to full brightness: CIE 1931 fits of Wyman, Sloan and Shirley (2013), then sRGB. */
export function glowRgb(temperature: number): [number, number, number] {
  let x = 0;
  let y = 0;
  let z = 0;
  for (let nm = 380; nm <= 780; nm += 5) {
    const power = planck(nm * 1e-9, temperature);
    x += power * (1.056 * bell(nm, 599.8, 37.9, 31) + 0.362 * bell(nm, 442, 16, 26.7) - 0.065 * bell(nm, 501.1, 20.4, 26.2));
    y += power * (0.821 * bell(nm, 568.8, 46.9, 40.5) + 0.286 * bell(nm, 530.9, 16.3, 31.1));
    z += power * (1.217 * bell(nm, 437, 11.8, 36) + 0.681 * bell(nm, 459, 26, 13.8));
  }
  const linear = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z].map((v) => Math.max(0, v));
  const top = Math.max(...linear);
  const [r, g, b] = linear.map((v) => {
    const c = v / top;
    return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
  });
  return [r, g, b];
}
