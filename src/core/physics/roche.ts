// Roche limit and planetary rings: Kepler motion of ring pieces, tidal pull on a moon, and what a small moon does to ring edges.
// Sources and open points: docs/specs/2026-12-28-roche-design.md. SI units unless a name says otherwise.
import { G } from './constants';

export interface Planet {
  name: string;
  mass: number; // kg
  radius: number; // m, volumetric mean, so that mass, radius and mean density agree
  color: string;
}
export const PLANETS: Record<string, Planet> = {
  saturn: { name: 'Saturnus', mass: 5.683e26, radius: 5.8232e7, color: '#e9c46a' },
  earth: { name: 'Bumi', mass: 5.9724e24, radius: 6.371e6, color: '#3b82f6' },
  mars: { name: 'Mars', mass: 6.417e23, radius: 3.3895e6, color: '#f87171' },
};
export const density = (p: Planet) => p.mass / ((4 / 3) * Math.PI * p.radius ** 3);
export const SATURN = PLANETS.saturn;

/** Main rings of Saturn, inner and outer edge in thousands of km. */
export const RINGS = [
  { name: 'C', from: 74.5, to: 92, color: '#8a7a5f' },
  { name: 'B', from: 92, to: 117.57, color: '#e2cda3' },
  { name: 'A', from: 122.05, to: 136.77, color: '#c3ae88' },
];

export const orbitRate = (planet: Planet, a: number) => Math.sqrt((G * planet.mass) / a ** 3); // rad/s
export const orbitPeriod = (planet: Planet, a: number) => (2 * Math.PI) / orbitRate(planet, a);
export const orbitSpeed = (planet: Planet, a: number) => Math.sqrt((G * planet.mass) / a);

/** Coefficients of d = k R (rho_planet / rho_moon)^(1/3). */
export const RIGID = 2 ** (1 / 3); // rigid sphere that does not turn: 1.26
export const LOCKED = 3 ** (1 / 3); // rigid sphere that keeps one face to the planet: 1.44
export const FLUID = 2.44; // body that takes the shape the tide gives it (Roche; other sources give 2.42 to 2.46)
export const rocheLimit = (planet: Planet, moonDensity: number, k: number) => k * planet.radius * (density(planet) / moonDensity) ** (1 / 3);

/** Pull that tries to lift a stone from the planet side of a moon, over the moon's own gravity there; `share` is 2 or 3. */
export const liftRatio = (planet: Planet, moonDensity: number, d: number, share: number) => (share * density(planet) * planet.radius ** 3) / (moonDensity * d ** 3);
/** The two accelerations at the surface of a moon of radius r, m/s^2. */
export const surfacePulls = (planet: Planet, moonDensity: number, d: number, share: number, r: number) => ({
  own: (4 / 3) * Math.PI * G * moonDensity * r,
  tide: (share * G * planet.mass * r) / d ** 3,
});

/** Tension in the middle of a narrow column through a ball of radius r, Pa; negative means it is pressed together. */
export const coreTension = (planet: Planet, moonDensity: number, d: number, share: number, r: number) => {
  const { own, tide } = surfacePulls(planet, moonDensity, d, share, r);
  return (moonDensity * (tide - own) * r) / 2;
};

/** How stretched a loose moon is at distance d (long over short side): grows as 1/d^3 to about 2 at the limit. Sketch only. */
export const stretch = (d: number, limit: number) => 1 + 0.96 * Math.min(1, (limit / d) ** 3);

/** Two pieces at a and a + gap (m): sideways speed between them and the time until the inner one laps the outer one. */
export function shear(a: number, gap: number) {
  const [inner, outer] = [orbitRate(SATURN, a), orbitRate(SATURN, a + gap)];
  return { drift: (inner - outer) * a, lap: (2 * Math.PI) / (inner - outer) };
}

export const MIMAS = 1.8554e8; // m, orbit radius
export const pace = (a: number) => (MIMAS / a) ** 1.5; // turns of a ring piece during one turn of Mimas
export const RESONANCE = MIMAS / 2 ** (2 / 3);
/** Angle (rad) by which the meeting place with Mimas moves from one meeting to the next, between -pi and pi. */
export const meetingShift = (a: number) => {
  const turn = (2 * Math.PI) / (pace(a) - 1);
  return turn - 2 * Math.PI * Math.round(turn / (2 * Math.PI));
};
/** Time between meetings, s. */
export const meetingTime = (a: number) => orbitPeriod(SATURN, MIMAS) / (pace(a) - 1);
/** Length of the sum of `count` equal kicks, each turned by `shift` from the one before. */
export const kickSum = (shift: number, count: number) => (Math.abs(shift) < 1e-9 ? count : Math.abs(Math.sin((count * shift) / 2) / Math.sin(shift / 2)));

export interface Moonlet {
  name: string;
  orbit: number; // m
  mass: number; // kg
  half: number; // m, half the width of its gap
  gapName: string;
}
export const MOONLETS: Record<string, Moonlet> = {
  pan: { name: 'Pan', orbit: 1.33584e8, mass: 4.95e15, half: 1.625e5, gapName: 'Celah Encke' },
  daphnis: { name: 'Daphnis', orbit: 1.36505e8, mass: 6.8e13, half: 2.1e4, gapName: 'Celah Keeler' },
};
export const hillRadius = (m: Moonlet) => m.orbit * (m.mass / (3 * SATURN.mass)) ** (1 / 3);
export const CLEAR = 2 * Math.sqrt(3); // Hill radii: closer circular orbits do not stay apart
/** Waves on a stream that passes a small moon at distance x (m): wavelength 3 pi x, and how far the pieces swing. */
export const wake = (m: Moonlet, x: number) => ({ length: 3 * Math.PI * x, swing: 2.24 * (m.mass / SATURN.mass) * (m.orbit / x) ** 2 * m.orbit });
