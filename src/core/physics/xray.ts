// X-rays: attenuation in matter, production in an X-ray tube, and Bragg diffraction from a crystal.
import { ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

/**
 * Narrow-beam mass attenuation coefficients mu/rho (cm^2/g) at 30, 60 and 100 keV and densities (g/cm^3), from the NIST X-ray mass
 * attenuation tables (Hubbell and Seltzer): soft tissue and cortical bone (both ICRU-44).
 */
export const MATERIALS = {
  tissue: { density: 1.06, massCoefficient: { 30: 0.379, 60: 0.2048, 100: 0.1693 } },
  bone: { density: 1.92, massCoefficient: { 30: 1.331, 60: 0.3148, 100: 0.1855 } },
} as const;
export type PhotonEnergy = 30 | 60 | 100;

/** Linear attenuation coefficient, 1/cm. */
export const attenuation = (material: keyof typeof MATERIALS, energy: PhotonEnergy): number =>
  MATERIALS[material].density * MATERIALS[material].massCoefficient[energy];

export const halfValueLayer = (mu: number): number => Math.LN2 / mu;
export const transmitted = (mu: number, thickness: number): number => Math.exp(-mu * thickness);

/** Tube targets: K absorption edge and the K-alpha1 and K-beta1 lines, keV (LBNL X-ray Data Booklet, tables 1-1 and 1-2). */
export const TARGETS = {
  cu: { name: 'tembaga (Cu)', edge: 8.979, alpha: 8.048, beta: 8.905 },
  mo: { name: 'molibdenum (Mo)', edge: 20.0, alpha: 17.479, beta: 19.608 },
  w: { name: 'tungsten (W)', edge: 69.525, alpha: 59.318, beta: 67.244 },
} as const;
export type Target = keyof typeof TARGETS;

/** Wavelength in nm of a photon of the given energy in keV. */
export const wavelengthNm = (keV: number): number => ((PLANCK_CONSTANT * SPEED_OF_LIGHT) / (keV * 1000 * ELEMENTARY_CHARGE)) * 1e9;

/** Path difference between rays reflected by neighbouring planes, in the unit of the spacing. Angle measured from the plane. */
export const pathDifference = (spacing: number, angle: number): number => 2 * spacing * Math.sin(angle);

/** Bragg angles (radians) of every possible order. */
export function braggAngles(spacing: number, wavelength: number): number[] {
  const orders = Math.floor((2 * spacing) / wavelength);
  return Array.from({ length: orders }, (_, i) => Math.asin(((i + 1) * wavelength) / (2 * spacing)));
}

/** Relative intensity (0 to 1) from `planes` equally reflecting planes. */
export function planesIntensity(spacing: number, wavelength: number, angle: number, planes: number): number {
  const half = (Math.PI * pathDifference(spacing, angle)) / wavelength;
  const bottom = Math.sin(half);
  if (Math.abs(bottom) < 1e-9) return 1;
  return (Math.sin(planes * half) / (planes * bottom)) ** 2;
}
