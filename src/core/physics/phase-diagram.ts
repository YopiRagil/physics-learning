// Pressure cooker and phase diagrams of water and carbon dioxide. SI units; temperatures in C where named so.
// See docs/specs/2026-12-23-phase-diagram-design.md.

export const ATM = 101325; // Pa
/** Air pressure in Pa at an altitude in m (standard atmosphere, troposphere). */
export const airPressure = (altitude: number) => ATM * (1 - (0.0065 * altitude) / 288.15) ** 5.25588;

const MMHG = 101325 / 760;
const [LOW, HIGH] = [
  { a: 8.07131, b: 1730.63, c: 233.426 },
  { a: 8.14019, b: 1810.94, c: 244.485 },
];
/** Vapour pressure of water in Pa (Antoine equation, two ranges). */
export function vapour(celsius: number): number {
  const { a, b, c } = celsius < 101 ? LOW : HIGH;
  return MMHG * 10 ** (a - b / (c + celsius));
}
/** Boiling point of water in C at an absolute pressure in Pa. */
export function boiling(pressure: number): number {
  const { a, b, c } = pressure < 1.03 * ATM ? LOW : HIGH;
  return b / (a - Math.log10(pressure / MMHG)) - c;
}
/** Cooking time compared with cooking at 100 C: halves for every 10 C. */
export const cookFactor = (celsius: number) => 2 ** ((100 - celsius) / 10);

export const POT = { room: 28, loss: 2.5, heat: 1350, latent: 2.2e6 }; // C, W/K, J/K, J/kg; loss and heat are example values
export interface CookerState {
  temperature: number; // C
  steam: number; // kg/s through the valve
  lost: number; // kg of water that has left
  hiss: number; // s at which the valve opens
}
/** Closed cooker after `time` s: `strong` W until the valve opens at `limit` C, then `weak` W. */
export function cooker(time: number, water: number, strong: number, weak: number, limit: number): CookerState {
  const capacity = 4186 * water + POT.heat;
  const top = POT.room + strong / POT.loss;
  const hiss = top > limit ? (-capacity / POT.loss) * Math.log((top - limit) / (top - POT.room)) : Infinity;
  if (time < hiss) return { temperature: top + (POT.room - top) * Math.exp((-POT.loss * time) / capacity), steam: 0, lost: 0, hiss };
  const spare = weak - POT.loss * (limit - POT.room);
  if (spare >= 0) return { temperature: limit, steam: spare / POT.latent, lost: Math.min(water, (spare / POT.latent) * (time - hiss)), hiss };
  const settle = POT.room + weak / POT.loss;
  return { temperature: settle + (limit - settle) * Math.exp((-POT.loss * (time - hiss)) / capacity), steam: 0, lost: 0, hiss };
}

const R = 8.314462618;
export interface Substance {
  name: string;
  triple: [number, number]; // K, Pa
  critical: [number, number]; // K, Pa
  sublimation: number; // J/mol
  melting: number; // Pa/K, slope of the melting line
  range: [number, number]; // C, shown in the diagram
}
export const SUBSTANCES: Record<string, Substance> = {
  water: { name: 'Air', triple: [273.16, 611.657], critical: [647.096, 22.064e6], sublimation: 51100, melting: -13.5e6, range: [-160, 420] },
  co2: { name: 'Karbon dioksida', triple: [216.55, 517e3], critical: [304.19, 7.38e6], sublimation: 25000, melting: 5e6, range: [-120, 60] },
};
/** Pressure in Pa at which solid and gas balance, kelvin below the triple point. */
export const sublimation = (s: Substance, kelvin: number) => s.triple[1] * Math.exp((s.sublimation / R) * (1 / s.triple[0] - 1 / kelvin));
/** Pressure in Pa at which liquid and gas balance, between the triple and the critical point. */
export function evaporation(s: Substance, kelvin: number): number {
  if (s === SUBSTANCES.water) return vapour(kelvin - 273.15);
  const slope = Math.log(s.critical[1] / s.triple[1]) / (1 / s.triple[0] - 1 / s.critical[0]);
  return s.triple[1] * Math.exp(slope * (1 / s.triple[0] - 1 / kelvin));
}
export const meltingPoint = (s: Substance, pressure: number) => s.triple[0] + (pressure - s.triple[1]) / s.melting;
export type Phase = 'solid' | 'liquid' | 'gas' | 'super';
export function phaseOf(s: Substance, kelvin: number, pressure: number): Phase {
  if (kelvin >= s.critical[0]) return pressure >= s.critical[1] ? 'super' : 'gas';
  if (pressure < s.triple[1]) return kelvin < s.triple[0] && pressure > sublimation(s, kelvin) ? 'solid' : 'gas';
  if (kelvin < meltingPoint(s, pressure)) return 'solid';
  return kelvin < s.triple[0] || pressure > evaporation(s, kelvin) ? 'liquid' : 'gas';
}
/** Temperatures in K at which the phase changes while heating at a fixed pressure. */
export function changes(s: Substance, pressure: number): { at: number; to: Phase }[] {
  const list: { at: number; to: Phase }[] = [];
  let before = phaseOf(s, s.range[0] + 273.15, pressure);
  for (let t = s.range[0] + 273.15; t <= s.range[1] + 273.15; t += 0.1) {
    const phase = phaseOf(s, t, pressure);
    if (phase !== before) list.push({ at: t, to: phase });
    before = phase;
  }
  return list;
}
