// Quantum dots: colour from size, confinement (Brus formula), density of states and size spread.
// Units are in the names or comments (nm, eV). Sources and example values: docs/specs/2026-12-28-quantum-dots-design.md.
import { AVOGADRO_CONSTANT, ELECTRON_MASS, ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT, VACUUM_PERMITTIVITY } from './constants';

/** Photon energy (eV) times wavelength (nm). */
const HC = ((PLANCK_CONSTANT * SPEED_OF_LIGHT) / ELEMENTARY_CHARGE) * 1e9;
/** The conversion works both ways: nm to eV and eV to nm. */
export const swapNmEv = (value: number): number => HC / value;

// ---- Measured size and colour of CdSe dots ----
/** Diameters (nm) for which the fit was checked against published size and wavelength pairs. */
export const MEASURED = { min: 2.2, max: 6.5 };
/** Fit of Yu, Qu, Guo and Peng (2003): diameter in nm from the first absorption peak in nm. */
export const sizeFromPeak = (nm: number): number => 1.6122e-9 * nm ** 4 - 2.6575e-6 * nm ** 3 + 1.6242e-3 * nm ** 2 - 0.4277 * nm + 41.57;
/** The same fit read the other way round, by halving the interval. */
export function peakFromSize(diameter: number): number {
  let [low, high] = [440, 680];
  for (let i = 0; i < 40; i += 1) {
    const middle = (low + high) / 2;
    if (sizeFromPeak(middle) < diameter) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** Atoms in a round CdSe dot (Cd and Se together), from the density of the bulk crystal. */
const [CDSE_DENSITY, CDSE_MOLAR_MASS] = [5.82e3, 0.1914]; // kg/m3, kg/mol
export const atomCount = (diameter: number): number => (((Math.PI / 6) * (diameter * 1e-9) ** 3 * CDSE_DENSITY) / CDSE_MOLAR_MASS) * AVOGADRO_CONSTANT * 2;

// ---- Dasar: lamps ----
export type LampId = 'uv' | 'blue' | 'green' | 'red';
/** Example lamp wavelengths, nm. */
export const LAMPS: Record<LampId, number> = { uv: 365, blue: 450, green: 530, red: 630 };
/** A lamp can only excite dots whose own photon does not need more energy than a lamp photon brings. */
export const excites = (lamp: LampId, diameter: number): boolean => LAMPS[lamp] <= peakFromSize(diameter);

// ---- Menengah: Brus formula ----
export type MaterialId = 'cdse' | 'inp';
export interface Material {
  name: string;
  gap: number; // eV, bulk
  electron: number; // effective mass over the electron mass
  hole: number;
  epsilon: number; // relative permittivity
}
export const MATERIALS: Record<MaterialId, Material> = {
  cdse: { name: 'CdSe', gap: 1.74, electron: 0.13, hole: 0.45, epsilon: 10.6 },
  inp: { name: 'InP', gap: 1.34, electron: 0.08, hole: 0.6, epsilon: 12.5 },
};
/** h^2/(8 m_e L^2) for L = 1 nm, eV: ground state of a free electron in a 1 nm box. */
export const BOX = PLANCK_CONSTANT ** 2 / (8 * ELECTRON_MASS * 1e-18) / ELEMENTARY_CHARGE;
/** e^2/(4 pi eps0) for 1 nm, eV. */
const COULOMB = ELEMENTARY_CHARGE / (4 * Math.PI * VACUUM_PERMITTIVITY * 1e-9);

export interface DotEnergy {
  confinement: number; // eV
  attraction: number; // eV, subtracted
  total: number; // eV
  wavelength: number; // nm
}
export function brus(material: Material, diameter: number): DotEnergy {
  const radius = diameter / 2;
  const confinement = (BOX / radius ** 2) * (1 / material.electron + 1 / material.hole);
  const attraction = (1.786 * COULOMB) / (material.epsilon * radius);
  const total = material.gap + confinement - attraction;
  return { confinement, attraction, total, wavelength: swapNmEv(total) };
}
const BOHR_RADIUS = (VACUUM_PERMITTIVITY * PLANCK_CONSTANT ** 2) / (Math.PI * ELECTRON_MASS * ELEMENTARY_CHARGE ** 2) * 1e9; // nm
/** Natural distance between electron and hole in the bulk crystal, nm. */
export const excitonRadius = ({ electron, hole, epsilon }: Material): number => epsilon * (1 / electron + 1 / hole) * BOHR_RADIUS;
/** Chance (0..1) to find the particle within the share x of the radius, ground state of a sphere with hard walls. */
export const chanceInside = (x: number): number => x - Math.sin(2 * Math.PI * x) / (2 * Math.PI);

// ---- Lanjut: density of states of the electron in CdSe ----
export type Shape = 'bulk' | 'well' | 'wire' | 'dot';
const MASS = MATERIALS.cdse.electron;
/** Ground energy for one confined direction of thickness L (nm), eV. */
export const stepEnergy = (thickness: number): number => BOX / (MASS * thickness ** 2);
/** k^2 = SCALE * E, with k in 1/nm and E in eV. */
const SCALE = (Math.PI ** 2 * MASS) / BOX;
/** Number of directions in which the electron is confined. */
export const CONFINED: Record<Shape, number> = { bulk: 0, well: 1, wire: 2, dot: 3 };

/** States (both spins) per nm^3 with an energy up to E (eV above the conduction band edge). */
function statesBelow(shape: Shape, energy: number, thickness: number): number {
  if (energy <= 0) return 0;
  const first = stepEnergy(thickness);
  if (shape === 'bulk') return (SCALE * energy) ** 1.5 / (3 * Math.PI ** 2);
  let sum = 0;
  const top = Math.floor(Math.sqrt(energy / first));
  for (let n = 1; n <= top; n += 1) {
    if (shape === 'well') sum += (SCALE * (energy - n * n * first)) / (2 * Math.PI * thickness);
    else for (let m = 1; m <= top; m += 1) sum += ((2 / Math.PI) * Math.sqrt(SCALE * Math.max(0, energy - (n * n + m * m) * first))) / thickness ** 2;
  }
  return sum;
}
/** Density of states per eV and nm^3, averaged over a window of 0.02 eV so that the peaks of a wire stay finite. Not for dots. */
export const stateDensity = (shape: Shape, energy: number, thickness: number): number => (statesBelow(shape, energy + 0.01, thickness) - statesBelow(shape, energy - 0.01, thickness)) / 0.02;

/** Levels of a cubic dot up to `most` eV with their number of states (both spins). */
export function dotLevels(thickness: number, most: number): { energy: number; states: number }[] {
  const found = new Map<number, number>();
  const top = Math.floor(Math.sqrt(most / stepEnergy(thickness)));
  for (let a = 1; a <= top; a += 1) for (let b = 1; b <= top; b += 1) for (let c = 1; c <= top; c += 1) {
    const sum = a * a + b * b + c * c;
    found.set(sum, (found.get(sum) ?? 0) + 2);
  }
  return [...found].map(([sum, states]) => ({ energy: sum * stepEnergy(thickness), states })).filter(({ energy }) => energy <= most).sort((p, q) => p.energy - q.energy);
}

// ---- Lanjut: many dots with slightly different sizes ----
/** Width (full width at half maximum) of the light of a single dot at room temperature, eV (example). */
export const SINGLE_WIDTH = 0.06;
const TO_SIGMA = 1 / (2 * Math.sqrt(2 * Math.log(2)));
/** Sizes at equal shares of a normal distribution; `spread` is the standard deviation over the mean. */
export function sampleSizes(mean: number, spread: number, count: number): number[] {
  const inverse = (share: number): number => {
    let [low, high] = [-4, 4];
    for (let i = 0; i < 30; i += 1) {
      const z = (low + high) / 2;
      // share below z: Abramowitz and Stegun 26.2.17
      const t = 1 / (1 + 0.2316419 * Math.abs(z));
      const tail = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
      if ((z > 0 ? 1 - tail : tail) < share) low = z;
      else high = z;
    }
    return (low + high) / 2;
  };
  return Array.from({ length: count }, (_, i) => mean * (1 + spread * inverse((i + 0.5) / count)));
}
/** Light of the whole crowd at this wavelength, highest possible value 1 when all dots are equal. */
export function crowdLight(nm: number, peaks: number[]): number {
  const sigma = SINGLE_WIDTH * TO_SIGMA;
  return peaks.reduce((sum, peak) => sum + Math.exp(-(((swapNmEv(nm) - swapNmEv(peak)) / sigma) ** 2) / 2), 0) / peaks.length;
}
export interface Crowd {
  /** Curve in steps of 1 nm from `from`, scaled so that the top is 1. */
  light: number[];
  from: number;
  peak: number; // nm
  width: number; // nm, full width at half maximum
}
export function crowd(mean: number, spread: number): Crowd {
  const peaks = sampleSizes(mean, spread, 200).map(peakFromSize);
  const from = 420;
  const raw = Array.from({ length: 301 }, (_, i) => crowdLight(from + i, peaks));
  const top = Math.max(...raw);
  const light = raw.map((value) => value / top);
  const first = light.findIndex((value) => value >= 0.5);
  const last = light.length - 1 - [...light].reverse().findIndex((value) => value >= 0.5);
  const left = first - (light[first] - 0.5) / (light[first] - light[first - 1]);
  const right = last + (light[last] - 0.5) / (light[last] - light[last + 1]);
  return { light, from, peak: from + light.indexOf(1), width: right - left };
}
