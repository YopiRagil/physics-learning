// Gravitational waves of two bodies on a circular orbit (Newtonian orbit, quadrupole radiation), and the pull on a detector.
// See docs/specs/2026-12-23-gravitational-wave-design.md for the sources.
import { G } from './constants';

export const C = 299792458;
export const SUN = 1.98847e30;
export const MEGAPARSEC = 3.0856775814914e22;

/** Orbits per second of two masses (suns) at a separation in m. The wave frequency is twice this. */
export const orbitFrequency = (m1: number, m2: number, separation: number) => Math.sqrt((G * (m1 + m2) * SUN) / separation ** 3) / (2 * Math.PI);
export const separationAt = (m1: number, m2: number, waveFrequency: number) => ((G * (m1 + m2) * SUN) / (Math.PI * waveFrequency) ** 2) ** (1 / 3);

/** Largest stretch h = 4 G^2 m1 m2 / (c^4 r d), seen along the axis of the orbit; distance in Mpc. */
export const strain = (m1: number, m2: number, separation: number, distance: number) => (4 * G ** 2 * m1 * m2 * SUN ** 2) / (C ** 4 * separation * distance * MEGAPARSEC);

export const chirpMass = (m1: number, m2: number) => (m1 * m2) ** 0.6 / (m1 + m2) ** 0.2;
const chirpTime = (m1: number, m2: number) => (G * chirpMass(m1, m2) * SUN) / C ** 3;

/** Time until the bodies meet, s, counted from wave frequency f. Integral of df/dt = 96/5 pi^(8/3) (G M / c^3)^(5/3) f^(11/3). */
export const timeLeft = (m1: number, m2: number, f: number) => (5 / 256) * (Math.PI * f) ** (-8 / 3) * chirpTime(m1, m2) ** (-5 / 3);
export const frequencyBefore = (m1: number, m2: number, left: number) => ((5 / (256 * left)) ** (3 / 8) * chirpTime(m1, m2) ** (-5 / 8)) / Math.PI;
/** Orbit angle still to go until the bodies meet, rad. */
export const angleLeft = (m1: number, m2: number, left: number) => (left / (5 * chirpTime(m1, m2))) ** (5 / 8);

/** Wave frequency at the innermost stable circular orbit, 6 G M / c^2; the simple formulas end about here. */
export const lastFrequency = (m1: number, m2: number) => C ** 3 / (6 ** 1.5 * Math.PI * G * (m1 + m2) * SUN);
export const lastSeparation = (m1: number, m2: number) => (6 * G * (m1 + m2) * SUN) / C ** 2;

/** Share of the wave that a detector with arms along x and y feels; the source is `polar` rad from the zenith, `azimuth` from x. */
export const antenna = (polar: number, azimuth: number) => 0.5 * (1 + Math.cos(polar) ** 2) * Math.cos(2 * azimuth);
/** Diameter of a proton, m (charge radius 0.841 fm). */
export const PROTON = 1.682e-15;
