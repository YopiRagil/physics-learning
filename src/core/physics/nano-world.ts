// Physics of the "Dunia Nano" module: sizes, cutting a cube, atoms at the surface, surface per gram, melting point and
// Ostwald ripening. Sources and unverified values: docs/specs/2026-12-28-nano-world-design.md.

/** Typical sizes, nm. Hair, virus and bacterium vary a lot; one round value each. */
export const THINGS = [
  { id: 'hair', name: 'Rambut', size: 80000 },
  { id: 'cell', name: 'Bakteri', size: 1000 },
  { id: 'virus', name: 'Virus', size: 100 },
  { id: 'nano', name: 'Nanopartikel', size: 10 },
  { id: 'atom', name: 'Atom emas', size: 0.288 },
] as const;

/** Gold: distance between neighbouring atoms (m), density of the solid (kg/m³), melting point of a large piece (K). */
export const GOLD = { atom: 0.288e-9, density: 19300, melt: 1337.33, fusion: 6.37e4, tension: 0.27 };
export const KELVIN = 273.15;

/** A 1 cm cube after `cuts` rounds in which every edge is halved: pieces, edge (m) and total surface (m²). */
export function cutCube(cuts: number) {
  const n = 2 ** cuts;
  return { pieces: n ** 3, edge: 0.01 / n, area: 6e-4 * n };
}

/** Cuboctahedral cluster with `shells` closed shells around one atom ("magic number" clusters). */
export function cluster(shells: number) {
  const n = shells;
  const atoms = (10 * n ** 3 + 15 * n ** 2 + 11 * n + 3) / 3;
  const outer = n === 0 ? 1 : 10 * n ** 2 + 2;
  return { atoms, outer, share: outer / atoms, size: (2 * n + 1) * GOLD.atom };
}

/** Share of atoms in an outer skin one atom thick, for a ball of diameter `d` (m). */
export const skinShare = (d: number) => (d <= 2 * GOLD.atom ? 1 : 1 - (1 - (2 * GOLD.atom) / d) ** 3);

/** Surface per kilogram of balls with diameter `d`, m²/kg; m²/g is a thousandth of it. */
export const areaPerKg = (d: number, density = GOLD.density) => 6 / (density * d);

/** Melting point (K) of a gold ball with diameter `d` (m), Gibbs–Thomson form. */
export const meltingPoint = (d: number) => GOLD.melt * (1 - (4 * GOLD.tension) / (GOLD.fusion * GOLD.density * d));

/** Example solid in a liquid: length 4 σ V_m / (R T) in the solubility exp(length / d), m. */
export const SOLUTE = { tension: 0.1, molar: 1.45e-5, kelvin: 300 };
export const kelvinLength = () => (4 * SOLUTE.tension * SOLUTE.molar) / (8.314462618 * SOLUTE.kelvin);
export const solubility = (d: number) => Math.exp(kelvinLength() / d);

/** Example ripening rate constant K, nm³ per hour, in dr/dt = (K/r)(1/r_c − 1/r). */
export const RIPEN = { rate: 5, hours: 24, count: 49 };

/** Starting diameters (nm): evenly spread normal quantiles, so the picture is the same every time. */
export function startSizes(mean: number, spread: number): number[] {
  const raw = Array.from({ length: RIPEN.count }, (_, i) => {
    const p = (i + 0.5) / RIPEN.count;
    // logistic approximation of the normal quantile
    return (Math.log(p / (1 - p)) * Math.sqrt(3)) / Math.PI;
  });
  return raw.map((z) => mean * (1 + spread * Math.max(-2.2, Math.min(2.2, z))));
}

/**
 * Diffusion-limited ripening with the critical radius equal to the mean radius. Integrated in r³, where the shrinking of a
 * vanishing particle stays finite; the lost remainder is given back so that the total volume is constant.
 * Returns diameters (nm) per frame, `frames` + 1 rows.
 */
export function ripen(mean: number, spread: number, frames = 240, sub = 40): number[][] {
  let cubes = startSizes(mean, spread).map((d) => (d / 2) ** 3);
  const total = cubes.reduce((a, b) => a + b, 0);
  const dt = RIPEN.hours / frames / sub;
  const out = [cubes.map((c) => 2 * Math.cbrt(c))];
  for (let f = 0; f < frames; f += 1) {
    for (let s = 0; s < sub; s += 1) {
      const radii = cubes.map(Math.cbrt);
      const alive = radii.filter((r) => r > 0);
      const critical = alive.reduce((a, b) => a + b, 0) / alive.length;
      cubes = cubes.map((c, i) => (c > 0 ? Math.max(0, c + 3 * RIPEN.rate * (radii[i] / critical - 1) * dt) : 0));
      const now = cubes.reduce((a, b) => a + b, 0);
      cubes = cubes.map((c) => (c * total) / now);
    }
    out.push(cubes.map((c) => 2 * Math.cbrt(c)));
  }
  return out;
}

export function summary(sizes: number[]) {
  const alive = sizes.filter((d) => d > 0);
  const mean = alive.reduce((a, b) => a + b, 0) / alive.length;
  return { count: alive.length, mean, area: alive.reduce((a, d) => a + Math.PI * d * d, 0) };
}
