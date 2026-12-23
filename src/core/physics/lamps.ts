// Lamps: running costs, the filament of an incandescent bulb, and white light from a blue LED. SI units unless noted.
// See docs/specs/2026-12-23-lamps-design.md.
import { planck, shares } from './blackbody';

export interface Lamp {
  name: string;
  efficacy: number; // lm/W
  life: number; // h
}
export const LAMPS: Record<string, Lamp> = {
  bulb: { name: 'Lampu pijar', efficacy: 12, life: 1000 },
  halogen: { name: 'Lampu halogen', efficacy: 17, life: 2000 },
  cfl: { name: 'Lampu hemat energi', efficacy: 60, life: 8000 },
  led: { name: 'Lampu LED', efficacy: 100, life: 15000 },
};
export const LUMEN = 683; // lm/W at 555 nm

/** Two half Gaussians that meet at `mean`. */
const lobe = (x: number, mean: number, left: number, right: number) => Math.exp(-0.5 * ((x - mean) / (x < mean ? left : right)) ** 2);
/** CIE 1931 colour matching functions, analytic fit of Wyman, Sloan and Shirley; wavelength in nm. */
export const matching = (nm: number): [number, number, number] => [
  1.056 * lobe(nm, 599.8, 37.9, 31) + 0.362 * lobe(nm, 442, 16, 26.7) - 0.065 * lobe(nm, 501.1, 20.4, 26.2),
  0.821 * lobe(nm, 568.8, 46.9, 40.5) + 0.286 * lobe(nm, 530.9, 16.3, 31.1),
  1.217 * lobe(nm, 437, 11.8, 36) + 0.681 * lobe(nm, 459, 26, 13.8),
];
export interface Light {
  lumens: number; // per watt of radiation between 380 and 780 nm
  x: number;
  y: number;
  cct: number; // K, McCamy's formula
}
/** Properties of a spectrum given as power per nm. */
export function measure(spectrum: (nm: number) => number): Light {
  let [X, Y, Z, power] = [0, 0, 0, 0];
  for (let nm = 380; nm <= 780; nm += 2) {
    const p = spectrum(nm);
    const [a, b, c] = matching(nm);
    X += p * a;
    Y += p * b;
    Z += p * c;
    power += p;
  }
  const [x, y] = [X / (X + Y + Z), Y / (X + Y + Z)];
  const n = (x - 0.332) / (y - 0.1858);
  return { lumens: (LUMEN * Y) / power, x, y, cct: -449 * n ** 3 + 3525 * n ** 2 - 6823.3 * n + 5520.33 };
}
/** Screen colour of a light, brightest channel at 255. */
export function screenColor({ x, y }: Light): string {
  const [X, Z] = [x / y, (1 - x - y) / y];
  const rgb = [3.2406 * X - 1.5372 - 0.4986 * Z, -0.9689 * X + 1.8758 + 0.0415 * Z, 0.0557 * X - 0.204 + 1.057 * Z].map((c) => Math.max(0, c));
  const top = Math.max(...rgb);
  return `#${rgb.map((c) => Math.round(255 * (c / top) ** (1 / 2.2)).toString(16).padStart(2, '0')).join('')}`;
}

export const BULB = { volts: 220, watts: 60, kelvin: 2750, life: 1000 };
export const MELTING = 3695; // K, tungsten
/** Bulb of 220 V and 60 W at another voltage, with the usual rerating exponents. */
export function filament(volts: number) {
  const ratio = volts / BULB.volts;
  const kelvin = BULB.kelvin * ratio ** 0.42;
  const visible = shares(kelvin).visible;
  const light = measure((nm) => planck(nm * 1e-9, kelvin));
  // the gas and the leads carry some heat away, so a real bulb gives less than a black body
  return { kelvin, visible, watts: BULB.watts * ratio ** 1.6, lumens: BULB.watts * LAMPS.bulb.efficacy * ratio ** 3.4, life: BULB.life * ratio ** -16, light };
}

export const BLUE = { peak: 450, width: 9 }; // nm, sigma
const YELLOW = { peak: 555, left: 30, right: 50 }; // nm, example values
const RED = { peak: 620, left: 32, right: 38 };
const YIELD = 0.92; // photons out per photon in, example value
const area = (left: number, right = left) => (left + right) * Math.sqrt(Math.PI / 2);
/** Mean energy of a photon from a phosphor compared with a blue photon. */
const stokes = ({ peak, left, right }: typeof RED) => BLUE.peak / (peak + (right - left) * 0.8);
/**
 * White LED: `wall` of the electric power becomes blue light, `share` of the blue photons is absorbed by phosphor,
 * and `red` of those is turned into red instead of yellow light.
 */
export function whiteLed(share: number, red: number, wall: number) {
  const converted = wall * share * YIELD;
  const powers = [wall * (1 - share), converted * (1 - red) * stokes(YELLOW), converted * red * stokes(RED)];
  const spectrum = (nm: number) =>
    (powers[0] * lobe(nm, BLUE.peak, BLUE.width, BLUE.width)) / area(BLUE.width) +
    (powers[1] * lobe(nm, YELLOW.peak, YELLOW.left, YELLOW.right)) / area(YELLOW.left, YELLOW.right) +
    (powers[2] * lobe(nm, RED.peak, RED.left, RED.right)) / area(RED.left, RED.right);
  const light = measure(spectrum);
  const out = powers[0] + powers[1] + powers[2];
  return { spectrum, light, out, chip: 1 - wall, phosphor: wall - out, efficacy: light.lumens * out, tint: tint(light) };
}
/** Distance in the CIE 1960 diagram from a black body of the same colour temperature; positive is greenish. */
export function tint(light: Light): number {
  if (!(light.cct > 1700 && light.cct < 20000)) return light.y < 0.33 ? -1 : 1;
  const uv = ({ x, y }: { x: number; y: number }) => [(4 * x) / (12 * y - 2 * x + 3), (6 * y) / (12 * y - 2 * x + 3)];
  const [u, v] = uv(light);
  const [bu, bv] = uv(measure((nm) => planck(nm * 1e-9, light.cct)));
  return Math.sign(v - bv) * Math.hypot(u - bu, v - bv);
}
/** Photon energy in eV for a wavelength in nm. */
export const photon = (nm: number) => 1239.841984 / nm;
