// Pressure between solids: shoes on soft ground, a nail in a board and tyres on the road. SI units.
// See docs/specs/2026-12-23-pressure-design.md for the sources.
export const GRAVITY = 9.81;

/** Contact area of one shoe, m2; examples chosen to match published ground pressures. */
export const SHOES = {
  heel: { name: 'Hak runcing', area: 1.2e-4 },
  flat: { name: 'Sepatu datar', area: 0.022 },
  snow: { name: 'Sepatu salju', area: 0.11 },
} as const;
export type ShoeKey = keyof typeof SHOES;

export const pressureOf = (force: number, area: number) => force / area;
export const disc = (diameter: number) => (Math.PI * diameter ** 2) / 4;

/** Pressure at which the material gives way, Pa; examples. */
export const BOARDS = {
  card: { name: 'Kardus tebal', strength: 3e6, color: '#c8a26b' },
  soft: { name: 'Kayu lunak', strength: 40e6, color: '#d6a45c' },
  hard: { name: 'Kayu keras', strength: 100e6, color: '#8b5a2b' },
} as const;
export type BoardKey = keyof typeof BOARDS;

/** Load that different ground can carry, Pa; examples. */
export const GROUNDS = {
  mud: { name: 'Lumpur', holds: 60e3, color: '#5b4632' },
  soil: { name: 'Tanah sawah kering', holds: 250e3, color: '#7a5c3a' },
  road: { name: 'Jalan aspal', holds: 1000e3, color: '#475569' },
} as const;
export type GroundKey = keyof typeof GROUNDS;
/** Area of road under one tyre, m2: the air pressure in the tyre carries the load. */
export const patch = (mass: number, tyres: number, air: number) => (mass * GRAVITY) / (tyres * air);
