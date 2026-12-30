// White dwarfs and supernovae: structure of a cold star held up by degenerate electrons (Chandrasekhar's equation of state,
// integrated numerically), simple Mestel cooling, a nickel-powered light curve (Arnett's one-zone model) and the energy budgets
// of the two kinds of explosion. SI units; masses in solar masses where said. See docs/specs/2026-12-30-white-dwarf-design.md.
import { ELECTRON_MASS, G, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';
import { STEFAN_BOLTZMANN, SUN_BOLOMETRIC_MAGNITUDE, SUN_LUMINOSITY } from './stars';

export const SUN_MASS = 1.98841e30; // kg, from GM of the Sun and G
export const EARTH_RADIUS = 6.371e6; // m
export const YEAR = 3.15576e7; // s
export const DAY = 86400; // s
const ATOMIC_MASS = 1.66053906892e-27; // kg
/** Nucleons per electron in carbon and oxygen. */
export const PER_ELECTRON = 2;

// ---- Degenerate electrons. x is the largest electron momentum in units of m_e c.
const COMPTON = PLANCK_CONSTANT / (ELECTRON_MASS * SPEED_OF_LIGHT);
/** Density at x = 1, kg/m^3. */
export const DENSITY_SCALE = (PER_ELECTRON * ATOMIC_MASS * 8 * Math.PI) / (3 * COMPTON ** 3);
const PRESSURE_SCALE = (Math.PI * ELECTRON_MASS * SPEED_OF_LIGHT ** 2) / (3 * COMPTON ** 3);
export const momentum = (density: number) => Math.cbrt(density / DENSITY_SCALE);
/** Pressure of cold electrons, Pa. The series avoids the loss of digits at small x. */
export function pressure(density: number): number {
  const x = momentum(density);
  if (x < 0.05) return PRESSURE_SCALE * (8 / 5) * x ** 5 * (1 - (5 / 14) * x * x);
  return PRESSURE_SCALE * (x * (2 * x * x - 3) * Math.hypot(1, x) + 3 * Math.asinh(x));
}
/** The two limits: slow electrons (density^5/3) and electrons at light speed (density^4/3). */
export const slowPressure = (density: number) => PRESSURE_SCALE * (8 / 5) * momentum(density) ** 5;
export const fastPressure = (density: number) => PRESSURE_SCALE * 2 * momentum(density) ** 4;
/** Speed of the fastest electrons as a share of light speed. */
export const topSpeed = (density: number) => { const x = momentum(density); return x / Math.hypot(1, x); };
/** Local power n in P ~ density^n. */
export const stiffness = (density: number) => { const step = 1.001; return Math.log(pressure(density * step) / pressure(density / step)) / (2 * Math.log(step)); };

// ---- Structure. With y = sqrt(1 + x^2) the balance of pressure and gravity becomes y' = -m/s^2, m' = s^2 (y^2 - 1)^1.5 in
// the length and mass units below.
const LENGTH = Math.sqrt((ELECTRON_MASS * SPEED_OF_LIGHT ** 2) / (4 * Math.PI * G * PER_ELECTRON * ATOMIC_MASS * DENSITY_SCALE));
const MASS = 4 * Math.PI * DENSITY_SCALE * LENGTH ** 3;

export interface Dwarf { mass: number; radius: number; central: number } // solar masses, m, kg/m^3

export function structure(x: number): Dwarf {
  const centre = Math.hypot(1, x);
  // First step size: a small part of the star; steps grow with the distance from the centre.
  const inner = Math.sqrt(6 * (centre - 1) / x ** 3);
  const slope = (s: number, y: number, m: number): [number, number] => [-m / (s * s), s * s * Math.max(0, y * y - 1) ** 1.5];
  let s = inner * 1e-3;
  let y = centre - (x ** 3 * s * s) / 6;
  let m = (x ** 3 * s ** 3) / 3;
  for (let i = 0; i < 20000; i += 1) {
    const h = Math.min(inner * 0.02, 0.2 * s + inner * 0.002);
    const [a, b] = slope(s, y, m);
    const [c, d] = slope(s + h / 2, y + (h / 2) * a, m + (h / 2) * b);
    const [e, f] = slope(s + h / 2, y + (h / 2) * c, m + (h / 2) * d);
    const [g, k] = slope(s + h, y + h * e, m + h * f);
    const next = y + (h / 6) * (a + 2 * c + 2 * e + g);
    if (next <= 1) { s += (h * (y - 1)) / (y - next); break; }
    m += (h / 6) * (b + 2 * d + 2 * f + k);
    y = next;
    s += h;
  }
  return { mass: (m * MASS) / SUN_MASS, radius: s * LENGTH, central: DENSITY_SCALE * x ** 3 };
}

let limit = 0;
/** Largest mass of this model, solar masses (central density without bound). */
export const limitMass = () => (limit ||= structure(2000).mass);

const known = new Map<number, Dwarf | null>();
/** The star of the given mass, or null when no balance exists. */
export function dwarf(mass: number): Dwarf | null {
  const found = known.get(mass);
  if (found !== undefined) return found;
  let star: Dwarf | null = null;
  if (mass < limitMass() - 1e-4) {
    let [low, high] = [Math.log(0.02), Math.log(2000)];
    for (let i = 0; i < 40; i += 1) { const mid = (low + high) / 2; if (structure(Math.exp(mid)).mass < mass) low = mid; else high = mid; }
    star = structure(Math.exp((low + high) / 2));
  }
  if (known.size > 600) known.clear();
  known.set(mass, star);
  return star;
}

let line: Dwarf[] | null = null;
/** Stars from light to heavy, for drawing and for fast lookup. */
export const sequence = () => (line ??= Array.from({ length: 90 }, (_, i) => structure(Math.exp(Math.log(0.25) + (i / 89) * Math.log(400 / 0.25)))));
/** Radius by interpolation in the sequence, m; good enough for moving pictures. */
export function quickDwarf(mass: number): Dwarf {
  const all = sequence();
  const i = Math.max(1, all.findIndex((d) => d.mass >= mass));
  const [a, b] = [all[i - 1], all[i]];
  const u = (mass - a.mass) / (b.mass - a.mass);
  return { mass, radius: a.radius + u * (b.radius - a.radius), central: Math.exp(Math.log(a.central) + u * Math.log(b.central / a.central)) };
}
/** Radius if the electrons stayed slow: R ~ M^(-1/3), fixed at the light end of the real curve. */
export function slowRadius(mass: number): number {
  const tiny = structure(0.02);
  return tiny.radius * Math.cbrt(tiny.mass / mass);
}

export const meanDensity = (d: { mass: number; radius: number }) => (d.mass * SUN_MASS) / ((4 / 3) * Math.PI * d.radius ** 3);
export const surfaceGravity = (d: { mass: number; radius: number }) => (G * d.mass * SUN_MASS) / d.radius ** 2;

// ---- Cooling: t = (1e8 yr / A) (M / L)^(5/7), Mestel's simple law with a carbon core.
export const CORE_NUCLEONS = 12;
export const coolingLuminosity = (mass: number, years: number) => mass * ((1e8 / CORE_NUCLEONS) / years) ** 1.4; // solar luminosities
export function coolingTemperature(mass: number, years: number): number {
  const radius = dwarf(mass)!.radius;
  return ((coolingLuminosity(mass, years) * SUN_LUMINOSITY) / (4 * Math.PI * radius ** 2 * STEFAN_BOLTZMANN)) ** 0.25;
}

// ---- Type Ia: growth to ignition and the light of radioactive nickel.
/** Example central density at which carbon starts to burn out of control, kg/m^3. */
export const IGNITION_DENSITY = 2e12;
export const ignitionMass = () => structure(momentum(IGNITION_DENSITY)).mass;

export const NICKEL_LIFE = (6.075 / Math.LN2) * DAY; // mean lifetimes, s
export const COBALT_LIFE = (77.24 / Math.LN2) * DAY;
export const NICKEL_ENERGY = 2.96e12; // J per kg of nickel-56, neutrinos left out
export const COBALT_ENERGY = 6.4e12;
/** Shares of nickel, cobalt and iron after t seconds. */
export function chain(t: number): { nickel: number; cobalt: number; iron: number } {
  const nickel = Math.exp(-t / NICKEL_LIFE);
  const cobalt = (COBALT_LIFE / (COBALT_LIFE - NICKEL_LIFE)) * (Math.exp(-t / COBALT_LIFE) - nickel);
  return { nickel, cobalt, iron: Math.max(0, 1 - nickel - cobalt) };
}
/** Power released by the decays, W per solar mass of nickel at the start. */
export function decayPower(t: number): number {
  const { nickel, cobalt } = chain(t);
  return SUN_MASS * ((NICKEL_ENERGY * nickel) / NICKEL_LIFE + (COBALT_ENERGY * cobalt) / COBALT_LIFE);
}
/** Share of the gamma rays still caught by the thinning cloud; 40 days is an example value. */
const LEAK = 40 * DAY;
export const caught = (t: number) => (t <= 0 ? 1 : 1 - Math.exp(-((LEAK / t) ** 2)));
const LAST = 120;
const STEP = 0.25; // days
const curves = new Map<number, number[]>();
/** Light output, W per solar mass of nickel, every quarter day (Arnett). `trap` is the diffusion time in days. */
export function lightCurve(trap: number): number[] {
  let found = curves.get(trap);
  if (!found) {
    const tm = trap * DAY;
    const h = (STEP * DAY) / 10;
    found = [0];
    let light = 0;
    // L' = (2 t / tm^2) (heating - L), solved with an exact exponential step
    for (let i = 0; i < (LAST / STEP) * 10; i += 1) {
      const t = (i + 0.5) * h;
      const keep = Math.exp((-2 * t * h) / tm ** 2);
      light = light * keep + decayPower(t) * caught(t) * (1 - keep);
      if (i % 10 === 9) found.push(light);
    }
    curves.set(trap, found);
  }
  return found;
}
export function lightAt(trap: number, days: number): number {
  const all = lightCurve(trap);
  const u = Math.min(all.length - 1.001, Math.max(0, days / STEP));
  const i = Math.floor(u);
  return all[i] + (u - i) * (all[i + 1] - all[i]);
}
export function brightest(trap: number): { days: number; power: number } {
  const all = lightCurve(trap);
  const i = all.indexOf(Math.max(...all));
  return { days: i * STEP, power: all[i] };
}
/** Absolute bolometric magnitude of a power in watts. */
export const magnitude = (power: number) => SUN_BOLOMETRIC_MAGNITUDE - 2.5 * Math.log10(power / SUN_LUMINOSITY);

// ---- Distance.
export const STANDARD_MAGNITUDE = -19.3; // usual peak of a type Ia supernova in blue light
export const distanceParsec = (seen: number, real = STANDARD_MAGNITUDE) => 10 ** ((seen - real) / 5 + 1);

// ---- Energy budgets, J.
const MASS_LOSS = (0.5 * 12 + 0.5 * 15.99491 * (12 / 16)) / 12 - 55.94213 / 56; // share of mass lost, half carbon half oxygen to nickel-56
export const burnEnergy = (nickel: number) => MASS_LOSS * nickel * SUN_MASS * SPEED_OF_LIGHT ** 2;
/** Energy set free when a core shrinks to a neutron star, uniform ball. */
export const collapseEnergy = (mass: number, radius: number) => (0.6 * G * (mass * SUN_MASS) ** 2) / radius;
export const COLLAPSE_SHARES = { neutrinos: 0.99, motion: 0.01, light: 1e-4 };
