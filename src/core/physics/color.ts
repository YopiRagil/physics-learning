// Visible light: approximate screen colour of a wavelength (after Dan Bruton's piecewise fit), frequency and photon energy.
import { ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

export function wavelengthRgb(nm: number): [number, number, number] {
  let rgb: [number, number, number];
  if (nm < 440) rgb = [(440 - nm) / 60, 0, 1];
  else if (nm < 490) rgb = [0, (nm - 440) / 50, 1];
  else if (nm < 510) rgb = [0, 1, (510 - nm) / 20];
  else if (nm < 580) rgb = [(nm - 510) / 70, 1, 0];
  else if (nm < 645) rgb = [1, (645 - nm) / 65, 0];
  else rgb = [1, 0, 0];
  return rgb.map((v) => Math.round(255 * Math.min(1, Math.max(0, v)))) as [number, number, number];
}

export const frequencyHz = (nm: number): number => SPEED_OF_LIGHT / (nm * 1e-9);
export const photonEnergyEv = (nm: number): number => (PLANCK_CONSTANT * frequencyHz(nm)) / ELEMENTARY_CHARGE;
