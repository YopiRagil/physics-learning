// Young universe: temperature against age, the background radiation, light nuclei and the first atoms. SI units unless noted.
// See docs/specs/2026-12-24-big-bang-design.md. Hubble's law, distances and the age itself belong to cosmology.ts.
const H = 6.62607015e-34;
const K = 1.380649e-23;
const C = 299792458;
const EV = 1.602176634e-19;
const ELECTRON_MASS = 9.1093837e-31;
const THOMSON = 6.6524587e-29; // m²
const WIEN = 2.897771955e-3; // m K
export const YEAR = 3.15576e7; // s
export const LIGHT_YEAR = 9.4607304725808e15; // m

/** Temperature of the background radiation today, K. */
export const T0 = 2.7255;
/** Temperature at which the sky became clear (rounded), K. */
export const CLEAR = 3000;

export const temperature = (z: number) => T0 * (1 + z);
export const redshift = (kelvin: number) => kelvin / T0 - 1;
export const peakWavelength = (kelvin: number) => WIEN / kelvin;
/** Photons per m³ in black-body radiation: 16 pi zeta(3) (kT / hc)³. */
export const photonDensity = (kelvin: number) => 16 * Math.PI * 1.2020569 * ((K * kelvin) / (H * C)) ** 3;
/** Radiation energy per m³. */
export const energyDensity = (kelvin: number) => 7.565733e-16 * kelvin ** 4;

// ---- age and temperature ----
const MATTER = 0.315;
const RADIATION = 9.2e-5; // photons and three light neutrinos
const HUBBLE = 67.4 / 3.0856775814913673e19; // 1/s
const rate = (a: number) => HUBBLE * Math.sqrt(RADIATION / a ** 4 + MATTER / a ** 3 + 1 - MATTER - RADIATION);

/** Table of (ln age, ln scale factor), from an integral of da / (a H) in steps of ln a. */
const TABLE = (() => {
  const from = Math.log(1e-10);
  const n = 2400;
  const step = -from / n;
  let age = Math.exp(2 * from) / (2 * HUBBLE * Math.sqrt(RADIATION));
  const rows: [number, number][] = [[Math.log(age), from]];
  for (let i = 1; i <= n; i += 1) {
    const x = from + step * i;
    age += (step / 6) * (1 / rate(Math.exp(x - step)) + 4 / rate(Math.exp(x - step / 2)) + 1 / rate(Math.exp(x)));
    rows.push([Math.log(age), x]);
  }
  return rows;
})();

function lookUp(value: number, from: 0 | 1, to: 0 | 1): number {
  let low = 0;
  let high = TABLE.length - 1;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (TABLE[mid][from] <= value) low = mid;
    else high = mid;
  }
  const [a, b] = [TABLE[low], TABLE[high]];
  return a[to] + ((b[to] - a[to]) * (value - a[from])) / (b[from] - a[from]);
}
/** Scale factor (1 today) at an age in seconds. */
export const scaleAt = (age: number) => Math.min(1, Math.exp(lookUp(Math.log(age), 0, 1)));
export const temperatureAt = (age: number) => T0 / scaleAt(age);
/** Age in seconds when the radiation had this temperature. */
export const ageAt = (kelvin: number) => Math.exp(lookUp(Math.log(T0 / kelvin), 1, 0));

// ---- spectrum ----
/** Brightness per wavelength divided by its own maximum. */
export function shape(wavelength: number, kelvin: number): number {
  const at = (u: number) => u ** 5 / Math.expm1(u);
  return at((H * C) / (wavelength * K * kelvin)) / at(4.965114);
}
/** Brightness per frequency, MJy/sr; frequency in GHz. */
export function brightness(ghz: number, kelvin: number): number {
  const f = ghz * 1e9;
  return ((2 * H * f ** 3) / C ** 2 / Math.expm1((H * f) / (K * kelvin))) * 1e20;
}
/** COBE/FIRAS monopole spectrum: wave number (1/cm) and brightness (MJy/sr), every second row of the published table. */
const FIRAS: [number, number][] = [
  [2.27, 200.723], [3.18, 293.024], [4.08, 354.081], [4.99, 381.493], [5.9, 378.901], [6.81, 354.063], [7.71, 316.076], [8.62, 271.432],
  [9.53, 225.94], [10.44, 183.262], [11.34, 145.75], [12.25, 113.568], [13.16, 87.036], [14.07, 65.766], [14.97, 49.223], [15.88, 36.352],
  [16.79, 26.58], [17.7, 19.255], [18.61, 13.811], [19.51, 9.921], [20.42, 7.087], [21.33, 4.523],
];
export const COBE = FIRAS.map(([k, value]) => ({ ghz: (k * 100 * C) / 1e9, value }));
/** Root-mean-square difference between a black body and the COBE points, MJy/sr. */
export const mismatch = (kelvin: number) => Math.sqrt(COBE.reduce((sum, p) => sum + (brightness(p.ghz, kelvin) - p.value) ** 2, 0) / COBE.length);

// ---- light nuclei ----
export const NEUTRON_LIFE = 878.4; // s
export const MASS_GAP = 1.293; // MeV
/** Neutrons per proton when their exchange stops at kT = `mev`. */
export const frozenRatio = (mev: number) => Math.exp(-MASS_GAP / mev);
/** Share of neutrons among all nucleons after `seconds` of free decay. */
export function neutronShare(mev: number, seconds: number): number {
  const r = frozenRatio(mev);
  return (r / (1 + r)) * Math.exp(-seconds / NEUTRON_LIFE);
}
/** Mass share of helium-4 when every neutron ends up in it. */
export const heliumShare = (neutrons: number) => 2 * neutrons;

// ---- first atoms ----
export const HYDROGEN = 13.6; // eV
/** Free electrons per proton in equilibrium (Saha), hydrogen only; `eta` is the number of nucleons per photon. */
export function freeShare(kelvin: number, eta: number): number {
  const baryons = eta * photonDensity(kelvin);
  const s = (((2 * Math.PI * ELECTRON_MASS * K * kelvin) / H ** 2) ** 1.5 * Math.exp((-HYDROGEN * EV) / (K * kelvin))) / baryons;
  return 2 / (1 + Math.sqrt(1 + 4 / s));
}
/** Mean distance light travels between two free electrons, m. */
export const freePath = (kelvin: number, eta: number) => 1 / (freeShare(kelvin, eta) * eta * photonDensity(kelvin) * THOMSON);
/** Temperature at which half of the electrons are bound. */
export function halfTemperature(eta: number): number {
  let [low, high] = [2000, 6000];
  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    if (freeShare(mid, eta) < 0.5) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
