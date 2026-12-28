// Colloids: settling and light in a glass, sedimentation equilibrium, and the DLVO energy between two spheres. SI units.
// Sources: Stokes drag and Einstein relation; Perrin's gravitational length kT/(Δm g) (arXiv cond-mat/0411222); DLVO with the
// Derjaguin approximation; Smoluchowski and Fuchs for clumping. See docs/specs/2026-12-28-colloid-design.md.

export const KT = 1.380649e-23 * 298.15; // J at 25 °C
export const G = 9.81; // m/s^2
export const WATER = 997; // kg/m^3 at 25 °C
export const ETA = 0.89e-3; // Pa s at 25 °C

/** Mass that gravity still feels in water, kg. Negative: the particle rises. */
export const buoyantMass = (diameter: number, density: number) => ((Math.PI * diameter ** 3) / 6) * (density - WATER);
/** Stokes drag coefficient, N s/m. */
export const drag = (diameter: number) => 3 * Math.PI * ETA * diameter;
/** Stokes settling speed, m/s, for a pull of `pull` times gravity. */
export const settleSpeed = (diameter: number, density: number, pull = 1) => (buoyantMass(diameter, density) * G * pull) / drag(diameter);
/** Einstein diffusion coefficient, m^2/s. */
export const diffusion = (diameter: number) => KT / drag(diameter);

// --- Dasar: three glasses (example contents) ---
export const SOIL = { density: 2650, grams: 0.05, litres: 0.2 };
export const MILK = { density: 915, diameter: 0.5e-6, perDrop: 0.25 }; // fat globules; perDrop: optical depth of one drop for 10 cm of water

/** Share of a beam scattered or absorbed by soil grains: extinction efficiency 2 for grains much larger than the wavelength. */
export function soilShare(diameter: number, depth: number): number {
  const filled = SOIL.grams / 1000 / SOIL.density / (SOIL.litres / 1000);
  return 1 - Math.exp((-2 * filled * 1.5 * depth) / diameter);
}
export const milkShare = (drops: number, depth: number) => 1 - Math.exp((-MILK.perDrop * drops * depth) / 0.1);

// --- Menengah: sedimentation equilibrium ---
export const MATERIALS = {
  plastic: { name: 'polistirena', density: 1050 },
  silica: { name: 'silika', density: 2000 },
  gold: { name: 'emas', density: 19300 },
};
export type Material = keyof typeof MATERIALS;
export const TUBE = 0.01; // m, height of the liquid

/** Height over which the number of particles falls to 1/e, m. */
export const scaleHeight = (diameter: number, density: number, pull: number) => KT / (buoyantMass(diameter, density) * G * pull);
/** Share of the particles in the upper half of the tube at equilibrium. */
export const upperShare = (length: number) => 1 / (1 + Math.exp(TUBE / length / 2));

const CELLS = 60;
export interface Settling {
  /** Seconds covered by the frames. */
  total: number;
  /** Cumulative share of the particles below each cell edge, for each frame. */
  frames: number[][];
}
/** Drift and diffusion from an even start, solved implicitly with exponentially fitted fluxes (stable for every setting). */
export function settling(diameter: number, density: number, pull: number, frames = 60): Settling {
  const v = settleSpeed(diameter, density, pull);
  const D = diffusion(diameter);
  const dx = TUBE / CELLS;
  const total = Math.min((1.2 * TUBE + (4 * D) / v) / v, (4 * TUBE ** 2) / (Math.PI ** 2 * D));
  const steps = 5;
  const dt = total / frames / steps;
  const peclet = (v * dx) / D;
  const bern = (x: number) => (Math.abs(x) < 1e-6 ? 1 - x / 2 : x / Math.expm1(x));
  // flux down through an edge = (D/dx) [B(-Pe) upper − B(Pe) lower]
  const down = (bern(-peclet) * D * dt) / dx ** 2;
  const up = (bern(peclet) * D * dt) / dx ** 2;
  let n = new Array<number>(CELLS).fill(1 / CELLS);
  const sums = () => n.reduce<number[]>((list, value) => [...list, list[list.length - 1] + value], [0]);
  const out = [sums()];
  for (let f = 0; f < frames; f += 1) {
    for (let s = 0; s < steps; s += 1) {
      // tridiagonal system: b n_i − down n_{i+1} − up n_{i−1} = old
      const c = new Array<number>(CELLS);
      const r = new Array<number>(CELLS);
      for (let i = 0; i < CELLS; i += 1) {
        const diag = 1 + (i > 0 ? down : 0) + (i < CELLS - 1 ? up : 0);
        const low = i > 0 ? -up : 0;
        const m = diag - low * (i > 0 ? c[i - 1] : 0);
        c[i] = (i < CELLS - 1 ? -down : 0) / m;
        r[i] = (n[i] - low * (i > 0 ? r[i - 1] : 0)) / m;
      }
      for (let i = CELLS - 2; i >= 0; i -= 1) r[i] -= c[i] * r[i + 1];
      n = r;
    }
    out.push(sums());
  }
  return { total, frames: out };
}
/** Height (0..1 of the tube) below which the share `u` of the particles sits. */
export function heightOf(sums: number[], u: number): number {
  let i = 0;
  while (i < CELLS - 1 && sums[i + 1] < u) i += 1;
  const step = sums[i + 1] - sums[i];
  return (i + (step > 0 ? Math.min(1, Math.max(0, (u - sums[i]) / step)) : 0)) / CELLS;
}

// --- Lanjut: DLVO ---
const EPS = 78.4 * 8.8541878128e-12; // F/m, water at 25 °C
const THERMAL = KT / 1.602176634e-19; // V
export const HAMAKER = 1.3e-20; // J, polystyrene across water (example)
export const FILLED = 1e-4; // volume share of the particles (example)

/** Debye length, m, for a 1:1 salt of `molar` mol/L at 25 °C. */
export const debye = (molar: number) => 0.304e-9 / Math.sqrt(molar);
/**
 * Repulsion prefactor Z, J: energy = Z exp(-κh). Weak overlap plus Derjaguin for equal spheres of radius a:
 * Z = 64π kT a n∞ tanh²/κ² = 32π ε a (kT/e)² tanh²(eψ/4kT); for small ψ this is the familiar 2π ε a ψ².
 */
export const repulsion = (radius: number, volts: number) => 32 * Math.PI * EPS * radius * THERMAL ** 2 * Math.tanh(volts / (4 * THERMAL)) ** 2;

export interface Pair { radius: number; volts: number; molar: number }
/** Energies at a gap h, in kT. */
export function energy({ radius, volts, molar }: Pair, h: number) {
  const push = (repulsion(radius, volts) * Math.exp(-h / debye(molar))) / KT;
  const pull = -(HAMAKER * radius) / (12 * h) / KT;
  return { push, pull, total: push + pull };
}
/** Top of the energy hill in kT and its gap in m; null when the hill does not rise above zero. */
export function hill(p: Pair): { height: number; gap: number } | null {
  let best = { height: -Infinity, gap: 0 };
  for (let i = 0; i <= 1500; i += 1) {
    const gap = 0.05e-9 * 400 ** (i / 1500);
    const { total } = energy(p, gap);
    if (total > best.height) best = { height: total, gap };
  }
  return best.gap < 19e-9 && best.height > 0 ? best : null;
}
/** Salt, mol/L, at which the hill just disappears (top at zero, reached at a gap of one Debye length). */
export function criticalSalt(volts: number): number {
  const kappa = (12 * repulsion(1, volts)) / (Math.E * HAMAKER);
  return (0.304e-9 * kappa) ** 2;
}
/** Fuchs stability ratio: meetings needed for one to stick, against the case with attraction only. As log10. */
export function stability(p: Pair): number {
  const N = 1500;
  let [slow, fast, top] = [0, 0, -Infinity];
  const nodes = Array.from({ length: N + 1 }, (_, i) => 0.02e-9 * 5e5 ** (i / N));
  const totals = nodes.map((h) => energy(p, h));
  for (const e of totals) top = Math.max(top, e.total);
  nodes.forEach((h, i) => {
    const weight = h / (h + 2 * p.radius) ** 2;
    slow += weight * Math.exp(totals[i].total - top);
    fast += weight * Math.exp(totals[i].pull);
  });
  return Math.max(0, Math.log10(slow / fast) + top / Math.LN10);
}
/** Time, s, in which the number of separate pieces halves when every meeting sticks. */
export function fastHalfTime(radius: number): number {
  const count = FILLED / ((4 / 3) * Math.PI * radius ** 3);
  return (3 * ETA) / (4 * KT * count);
}
