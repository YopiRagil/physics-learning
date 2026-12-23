// Microwave oven: heating water, the pattern of a standing wave on the plate, and how deep the waves reach. SI units.
// See docs/specs/2026-12-23-microwave-design.md for the sources.
const LIGHT = 299792458;
export const HEAT_CAPACITY = 4186; // water, J/(kg K)
export const PLATE = 0.14; // m, radius

export const BANDS = {
  home: { name: '2,45 GHz', frequency: 2.45e9 },
  factory: { name: '915 MHz', frequency: 915e6 },
} as const;
export type BandKey = keyof typeof BANDS;

export const wavelength = (frequency: number) => LIGHT / frequency;
export const heatingTime = (mass: number, from: number, to: number, power: number) => (mass * HEAT_CAPACITY * (to - from)) / power;

const RINGS = 9;
const PARTS = 36;
export interface HeatMap {
  /** Heating compared with the average, by ring (from the middle) and by angle. */
  share: number[][];
  most: number;
  least: number;
}
/** Heating of the plate by a standing wave with hot spots half a wavelength apart; a turning plate averages every ring. */
export function heatMap(frequency: number, turning: boolean): HeatMap {
  const half = wavelength(frequency) / 2;
  const at = (x: number, z: number) => Math.cos((Math.PI * (x - 0.012)) / half) ** 2 * Math.cos((Math.PI * (z - 0.02)) / half) ** 2;
  const share: number[][] = [];
  let sum = 0;
  let area = 0;
  for (let i = 0; i < RINGS; i += 1) {
    const r = ((i + 0.5) / RINGS) * PLATE;
    let ring = Array.from({ length: PARTS }, (_, k) => at(r * Math.cos((2 * Math.PI * (k + 0.5)) / PARTS), r * Math.sin((2 * Math.PI * (k + 0.5)) / PARTS)));
    if (turning) {
      const mean = ring.reduce((a, b) => a + b, 0) / PARTS;
      ring = ring.map(() => mean);
    }
    share.push(ring);
    sum += ring.reduce((a, b) => a + b, 0) * r;
    area += r * PARTS;
  }
  const mean = sum / area;
  const scaled = share.map((ring) => ring.map((value) => value / mean));
  const all = scaled.flat();
  return { share: scaled, most: Math.max(...all), least: Math.min(...all) };
}

/** Relative permittivity at 2.45 GHz: real part and loss, typical values. */
export const FOODS = {
  water: { name: 'Air 25 °C', real: 77, loss: 10, color: '#38bdf8' },
  meat: { name: 'Daging', real: 50, loss: 16, color: '#f87171' },
  oil: { name: 'Minyak goreng', real: 2.5, loss: 0.15, color: '#facc15' },
  ice: { name: 'Es', real: 3.15, loss: 0.003, color: '#e0f2fe' },
} as const;
export type FoodKey = keyof typeof FOODS;
/** Depth at which 1/e of the power is left, m. */
export function penetration(food: FoodKey, frequency = BANDS.home.frequency): number {
  const { real, loss } = FOODS[food];
  const root = Math.sqrt(1 + (loss / real) ** 2);
  return wavelength(frequency) / (2 * Math.PI * Math.sqrt(2 * real) * Math.sqrt(root - 1));
}
/** Share of the power thrown back at a flat surface that is hit head-on. */
export function reflected(food: FoodKey): number {
  const { real, loss } = FOODS[food];
  const size = Math.hypot(real, loss);
  const n = Math.sqrt((size + real) / 2);
  const k = Math.sqrt((size - real) / 2);
  return ((n - 1) ** 2 + k * k) / ((n + 1) ** 2 + k * k);
}
