// Ferromagnets: hysteresis from many small friction-like elements, energy lost per cycle, and the mean-field Curie curve. SI units.
// See docs/specs/2026-12-23-ferromagnet-design.md for the sources and the limits of the model.

/** Coercivity (A/m), width of the rise as a multiple of it, polarisation when all domains agree (T), density (kg/m^3). */
export const MATERIALS = {
  iron: { name: 'Besi lunak', coercivity: 160, width: 3.75, full: 2.1, density: 7870 },
  steel: { name: 'Baja keras', coercivity: 4000, width: 1, full: 1.8, density: 7800 },
  silicon: { name: 'Baja silikon', coercivity: 50, width: 1.2, full: 2, density: 7650 },
  alnico: { name: 'Alnico', coercivity: 100e3, width: 0.7, full: 1.2, density: 7300 },
  neodymium: { name: 'Neodimium', coercivity: 900e3, width: 0.25, full: 1.3, density: 7500 },
} as const;
export type MaterialKey = keyof typeof MATERIALS;

const ELEMENTS = 40;

/**
 * Follows the magnetisation (-1 to 1) through a list of field values (A/m), starting unmagnetised. Each element lets the field
 * move by its own threshold before it follows; thresholds spread evenly from 0 to twice the coercivity, so a large loop
 * crosses zero exactly at the coercivity.
 */
export function follow(material: MaterialKey, fields: number[]): number[] {
  const { coercivity, width } = MATERIALS[material];
  const state = new Array<number>(ELEMENTS).fill(0);
  return fields.map((h) => {
    let sum = 0;
    for (let i = 0; i < ELEMENTS; i += 1) {
      const threshold = (2 * coercivity * (i + 0.5)) / ELEMENTS;
      state[i] = Math.max(h - threshold, Math.min(h + threshold, state[i]));
      sum += state[i];
    }
    return Math.tanh(sum / ELEMENTS / (width * coercivity));
  });
}

/** Steady loop between -peak and +peak: field and magnetisation, `steps` points, starting at field 0 on the way up. */
export function loop(material: MaterialKey, peak: number, steps = 240): { h: number; m: number }[] {
  const wave = Array.from({ length: 2 * steps + 1 }, (_, i) => peak * Math.sin((2 * Math.PI * i) / steps));
  const m = follow(material, wave);
  return wave.slice(steps).map((h, i) => ({ h, m: m[steps + i] }));
}

/** Energy turned into heat in one cycle, J/m^3: the area inside the loop of polarisation against field. */
export function loopEnergy(material: MaterialKey, peak: number): number {
  const points = loop(material, peak);
  let area = 0;
  for (let i = 1; i < points.length; i += 1) area += ((points[i].h + points[i - 1].h) / 2) * (points[i].m - points[i - 1].m);
  return Math.abs(area) * MATERIALS[material].full;
}

/** Curie temperature, K. */
export const METALS = {
  iron: { name: 'Besi', curie: 1043 },
  nickel: { name: 'Nikel', curie: 627 },
  cobalt: { name: 'Kobalt', curie: 1400 },
  gadolinium: { name: 'Gadolinium', curie: 293.2 },
} as const;
export type MetalKey = keyof typeof METALS;

/** Mean field: the magnetisation that keeps itself up, m = tanh(m Tc / T). */
export function ownMagnetisation(temperature: number, curie: number): number {
  if (temperature >= curie) return 0;
  let [low, high] = [1e-9, 1];
  for (let i = 0; i < 60; i += 1) {
    const mid = (low + high) / 2;
    if (Math.tanh((mid * curie) / temperature) > mid) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
