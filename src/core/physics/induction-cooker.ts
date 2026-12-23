// Induction cooking and wireless charging. SI units unless noted.
// See docs/specs/2026-12-23-induction-cooker-design.md.

const MU0 = 4e-7 * Math.PI;
export interface Stove {
  name: string;
  share: number; // of the input energy that reaches the water
}
export const STOVES: Record<string, Stove> = {
  induction: { name: 'Kompor induksi', share: 0.74 },
  coil: { name: 'Kompor listrik', share: 0.7 },
  gas: { name: 'Kompor gas', share: 0.4 },
};
export const ROOM = 28; // C
/** Seconds to heat `litres` of water from ROOM to 100 C. */
export const boilTime = (stove: Stove, power: number, litres: number) => (4186 * litres * (100 - ROOM)) / (stove.share * power);

export interface Metal {
  name: string;
  resistivity: number; // ohm m
  permeability: number; // relative
  color: string;
}
export const METALS: Record<string, Metal> = {
  steel: { name: 'Baja karbon', resistivity: 0.23e-6, permeability: 200, color: '#64748b' },
  stainless: { name: 'Nirkarat 304', resistivity: 0.74e-6, permeability: 1, color: '#cbd5e1' },
  aluminium: { name: 'Aluminium', resistivity: 0.0285e-6, permeability: 1, color: '#e2e8f0' },
  copper: { name: 'Tembaga', resistivity: 0.0173e-6, permeability: 1, color: '#d97706' },
};
/** Skin depth in m. */
export const skinDepth = (metal: Metal, frequency: number) => Math.sqrt((2 * metal.resistivity) / (2 * Math.PI * frequency * MU0 * metal.permeability));
/** Surface resistance in ohm of a plate `thickness` m thick. */
export function surfaceResistance(metal: Metal, frequency: number, thickness: number): number {
  const depth = skinDepth(metal, frequency);
  return metal.resistivity / (depth * -Math.expm1(-thickness / depth));
}
/** Share of the heat that ends in the pan; the copper coil loses as much as a thick copper plate would. */
export function panShare(metal: Metal, frequency: number, thickness: number): number {
  const pan = surfaceResistance(metal, frequency, thickness);
  return pan / (pan + surfaceResistance(METALS.copper, frequency, 1));
}
/** Coil current needed for the same heat, compared with thick carbon steel. */
export const currentNeeded = (metal: Metal, frequency: number, thickness: number) =>
  Math.sqrt(surfaceResistance(METALS.steel, frequency, 0.005) / surfaceResistance(metal, frequency, thickness));

export const COIL = { radius: 0.021, half: 0.005 }; // m, mean radius and half the width of the winding, example values
const cache = new Map<string, number>();
/** Mutual inductance per squared turn of the mean turns, distances in m (Neumann's formula). */
function mutual(gap: number, offset: number): number {
  const n = 60;
  const step = (2 * Math.PI) / n;
  let sum = 0;
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
    const [p, q] = [i * step, (j + 0.5) * step];
    const x = COIL.radius * (Math.cos(p) - Math.cos(q)) - offset;
    const y = COIL.radius * (Math.sin(p) - Math.sin(q));
    sum += Math.cos(p - q) / Math.hypot(x, y, gap);
  }
  return (MU0 / (4 * Math.PI)) * COIL.radius ** 2 * step ** 2 * sum;
}
const OWN = mutual(COIL.half, 0); // the width of the winding acts like a small extra distance
/** Coupling between two equal flat coils, `gap` and `offset` in mm. */
export function coupling(gap: number, offset: number): number {
  const key = `${gap.toFixed(2)}/${offset}`;
  const known = cache.get(key);
  if (known !== undefined) return known;
  const k = Math.abs(mutual(Math.hypot(gap / 1000, COIL.half), offset / 1000) / OWN);
  if (cache.size > 4000) cache.clear();
  cache.set(key, k);
  return k;
}
/** Best efficiency of a resonant link with quality factor `quality` on both sides. */
export function linkEfficiency(k: number, quality: number): number {
  const u = (k * quality) ** 2;
  return u / (1 + Math.sqrt(1 + u)) ** 2;
}
