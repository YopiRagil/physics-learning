// Planets side by side, what keeps an atmosphere, and the gaps Jupiter leaves in the asteroid belt.
// Planet figures: see docs/specs/2026-12-23-planets-design.md.

const GRAVITATION = 6.6743e-11;
const BOLTZMANN = 1.380649e-23;
const DALTON = 1.66053907e-27;

export interface World {
  name: string;
  radius: number; // km, at the equator
  gravity: number; // m/s^2
  density: number; // g/cm^3
  escape: number; // km/s
  temperature: number; // K
  day: number; // hours for one turn
  color: string;
}
export const WORLDS: Record<string, World> = {
  mercury: { name: 'Merkurius', radius: 2440.5, gravity: 3.7, density: 5.43, escape: 4.25, temperature: 440, day: 1407.5, color: '#a8a29e' },
  venus: { name: 'Venus', radius: 6051.8, gravity: 8.87, density: 5.24, escape: 10.36, temperature: 730, day: 5832.4, color: '#fde68a' },
  earth: { name: 'Bumi', radius: 6378.1, gravity: 9.81, density: 5.52, escape: 11.18, temperature: 287, day: 23.93, color: '#38bdf8' },
  moon: { name: 'Bulan', radius: 1737.4, gravity: 1.62, density: 3.34, escape: 2.38, temperature: 220, day: 655.7, color: '#d6d3d1' },
  mars: { name: 'Mars', radius: 3396.2, gravity: 3.71, density: 3.94, escape: 5.02, temperature: 227, day: 24.62, color: '#f87171' },
  jupiter: { name: 'Jupiter', radius: 71492, gravity: 24.79, density: 1.33, escape: 59.54, temperature: 152, day: 9.92, color: '#d6a77a' },
  saturn: { name: 'Saturnus', radius: 60268, gravity: 10.44, density: 0.7, escape: 35.49, temperature: 134, day: 10.66, color: '#fcd34d' },
  uranus: { name: 'Uranus', radius: 25559, gravity: 8.87, density: 1.3, escape: 21.29, temperature: 76, day: 17.24, color: '#67e8f9' },
  neptune: { name: 'Neptunus', radius: 24764, gravity: 11.15, density: 1.76, escape: 23.71, temperature: 73, day: 16.11, color: '#818cf8' },
};
export const GIANTS = ['jupiter', 'saturn', 'uranus', 'neptune'];
export const LEAP = 2.8; // m/s at take-off, 0.4 m high on Earth
export const leap = (gravity: number) => ({ height: LEAP ** 2 / (2 * gravity), time: (2 * LEAP) / gravity });

/** Uniform ball: radius in Earth radii, density in g/cm^3. Gravity in m/s^2, escape speed in km/s, mass in Earths. */
export function build(radius: number, density: number) {
  const r = radius * 6.371e6;
  const mass = (4 / 3) * Math.PI * r ** 3 * density * 1000;
  return { gravity: (GRAVITATION * mass) / r ** 2, escape: Math.sqrt((2 * GRAVITATION * mass) / r) / 1000, mass: mass / 5.972e24 };
}
export const GASES = [
  { name: 'H₂', mass: 2.016, color: '#f472b6' },
  { name: 'He', mass: 4.003, color: '#facc15' },
  { name: 'H₂O', mass: 18.015, color: '#38bdf8' },
  { name: 'N₂', mass: 28.014, color: '#4ade80' },
  { name: 'CO₂', mass: 44.01, color: '#fb923c' },
];
/** Root-mean-square speed in km/s, molar mass in g/mol. */
export const thermalSpeed = (mass: number, temperature: number) => Math.sqrt((3 * BOLTZMANN * temperature) / (mass * DALTON)) / 1000;
export const HOLD = 6; // rule of thumb: escape speed at least six times the thermal speed

export const JUPITER = 5.20336; // au
export const RESONANCES = [
  [4, 1],
  [3, 1],
  [5, 2],
  [7, 3],
  [2, 1],
].map(([p, q]) => ({ name: `${p}:${q}`, p, q, a: JUPITER * (q / p) ** (2 / 3) }));
/** Resonance closest to the slider value, when it is within its step. */
export const resonanceAt = (a: number) => RESONANCES.find((gap) => Math.abs(gap.a - a) < 0.0051);
/** Turns of the asteroid during one turn of Jupiter. */
export const pace = (a: number) => (JUPITER / a) ** 1.5;
/** Directions (share of a turn, 0..1) of the next passes between the asteroid and Jupiter. */
export const meetings = (a: number, count: number) => Array.from({ length: count }, (_, k) => (((k + 1) / (pace(a) - 1)) % 1 + 1) % 1);
/** Jupiter years between two passes. */
export const between = (a: number) => 1 / (pace(a) - 1);
