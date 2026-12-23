// Friction in daily life: stopping a bicycle, the real contact between two surfaces, and a film of oil. SI units.
// See docs/specs/2026-12-23-friction-design.md for the sources.
export const GRAVITY = 9.81;

/** Sliding friction between rubber and the road, examples. */
export const ROADS = {
  dry: { name: 'Aspal kering', mu: 0.7, color: '#475569' },
  wet: { name: 'Aspal basah', mu: 0.45, color: '#334e68' },
  sand: { name: 'Jalan berpasir', mu: 0.3, color: '#a3865a' },
  ice: { name: 'Es', mu: 0.1, color: '#bae6fd' },
} as const;
export type RoadKey = keyof typeof ROADS;

export function stopping(speed: number, reaction: number, mu: number) {
  const slow = mu * GRAVITY;
  return { think: speed * reaction, brake: speed ** 2 / (2 * slow), time: reaction + speed / slow };
}
/** Distance covered and speed at a time after the danger is seen. */
export function ride(speed: number, reaction: number, mu: number, time: number) {
  if (time <= reaction) return { x: speed * time, v: speed };
  const slow = mu * GRAVITY;
  const t = Math.min(time - reaction, speed / slow);
  return { x: speed * reaction + speed * t - 0.5 * slow * t * t, v: speed - slow * t };
}

/** Pairs of surfaces: sliding friction and the pressure (Pa) at which the tiny peaks give way; examples. */
export const PAIRS = {
  wood: { name: 'Kayu di atas kayu', mu: 0.3, hardness: 30e6 },
  steel: { name: 'Baja di atas baja', mu: 0.5, hardness: 1500e6 },
  teflon: { name: 'Teflon di atas baja', mu: 0.05, hardness: 50e6 },
} as const;
export type PairKey = keyof typeof PAIRS;
export const contact = (pair: PairKey, mass: number) => ({ friction: PAIRS[pair].mu * mass * GRAVITY, real: (mass * GRAVITY) / PAIRS[pair].hardness });

const ROUGH = 1e-6; // m, height of the peaks
const LENGTH = 0.02; // m, length of the bearing
const DRY = 0.12; // friction of oiled metal that still touches
/** Oil film between two sliding plates; viscosity in Pa s, pressure in Pa. */
export function oilFilm(viscosity: number, speed: number, pressure: number) {
  const film = Math.sqrt((0.96 * viscosity * speed * LENGTH) / pressure);
  const touching = Math.exp(-((film / ROUGH / 3) ** 2));
  const flow = film > 0 ? (viscosity * speed) / (film * pressure) : 0;
  return { film, touching, friction: DRY * touching + flow * (1 - touching) };
}
