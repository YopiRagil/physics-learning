// Solar cell physics: sunlight on a tilted panel, photons and the band gap, and the current-voltage curve of a silicon panel.
// See docs/specs/2026-12-23-solar-cell-design.md for the sources.
import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

/** Direct sunlight on a surface facing the sun, W/m^2, for a clear sky at sea level: 1.353 kW/m^2 x 0.7^(AM^0.678), AM = 1 / sin(altitude). */
export function directIntensity(sinAltitude: number): number {
  return sinAltitude <= 0 ? 0 : 1353 * 0.7 ** ((1 / sinAltitude) ** 0.678);
}

/** Sun at the equator on an equinox: it rises at 6 in the east and passes overhead at 12. Angle from the vertical, positive in the west, rad. */
export const sunAngle = (hour: number) => ((hour - 12) * Math.PI) / 12;

/** Light on 1 m^2 of panel tilted by `tilt` rad (positive to the west); 'track' keeps the panel facing the sun. */
export function panelLight(hour: number, tilt: number | 'track'): number {
  const sun = sunAngle(hour);
  const facing = tilt === 'track' ? 1 : Math.max(0, Math.cos(sun - tilt));
  return directIntensity(Math.cos(sun)) * facing;
}

/** Light energy per m^2 up to `hour`, Wh. */
export function panelEnergy(hour: number, tilt: number | 'track'): number {
  const n = 240;
  const step = (Math.max(6, Math.min(18, hour)) - 6) / n;
  let sum = 0;
  for (let i = 0; i < n; i += 1) sum += panelLight(6 + (i + 0.5) * step, tilt) * step;
  return sum;
}

/** Photon energy, eV, of light with a wavelength in nm. */
export const photonEnergy = (nm: number) => (PLANCK_CONSTANT * SPEED_OF_LIGHT) / (nm * 1e-9 * ELEMENTARY_CHARGE);

/** Longest usable wavelength, nm, for a band gap in eV. */
export const gapWavelength = (gap: number) => photonEnergy(1) / gap;

/** Largest current density, mA/cm^2, of an ideal cell in light of one colour: every photon above the gap frees one electron. */
export function photoCurrent(nm: number, intensity: number, gap: number): number {
  const energy = photonEnergy(nm);
  return energy < gap ? 0 : intensity / energy / 10; // (W/m^2) / (eV) = A/m^2; 10 A/m^2 = 1 mA/cm^2
}

/** Example panel: 60 cells in series, 15.6 cm square, 35 mA/cm^2 and 0.62 V per cell at 1000 W/m^2 and 25 degrees C. */
export const PANEL = { cells: 60, cellArea: 0.156 ** 2, shortCurrent: 350 * 0.156 ** 2, openVoltage: 0.62, gap: 1.12 };
const REFERENCE = 298.15;

const thermalVoltage = (kelvin: number) => (BOLTZMANN_CONSTANT * kelvin) / ELEMENTARY_CHARGE;

function saturation(kelvin: number): number {
  const base = PANEL.shortCurrent / (Math.exp(PANEL.openVoltage / thermalVoltage(REFERENCE)) - 1);
  return base * (kelvin / REFERENCE) ** 3 * Math.exp(PANEL.gap / thermalVoltage(REFERENCE) - PANEL.gap / thermalVoltage(kelvin));
}

/** Panel current, A, at a panel voltage: I = I_L - I_0 (exp(V / (N V_T)) - 1). */
export function panelCurrent(voltage: number, light: number, celsius: number): number {
  const kelvin = celsius + 273.15;
  return PANEL.shortCurrent * (light / 1000) - saturation(kelvin) * (Math.exp(voltage / PANEL.cells / thermalVoltage(kelvin)) - 1);
}

export function openVoltage(light: number, celsius: number): number {
  const kelvin = celsius + 273.15;
  return PANEL.cells * thermalVoltage(kelvin) * Math.log(1 + (PANEL.shortCurrent * light) / 1000 / saturation(kelvin));
}

/** Voltage at which the panel feeds a load resistance. */
export function loadVoltage(resistance: number, light: number, celsius: number): number {
  let low = 0;
  let high = openVoltage(light, celsius);
  for (let i = 0; i < 60; i += 1) {
    const mid = (low + high) / 2;
    if (panelCurrent(mid, light, celsius) > mid / resistance) low = mid;
    else high = mid;
  }
  return low;
}

export interface PowerPoint {
  voltage: number;
  current: number;
  power: number;
}

/** Point of largest power (ternary search: P(V) has one peak). */
export function bestPoint(light: number, celsius: number): PowerPoint {
  let low = 0;
  let high = openVoltage(light, celsius);
  const power = (v: number) => v * panelCurrent(v, light, celsius);
  for (let i = 0; i < 100; i += 1) {
    const [a, b] = [low + (high - low) / 3, high - (high - low) / 3];
    if (power(a) < power(b)) low = a;
    else high = b;
  }
  const voltage = (low + high) / 2;
  return { voltage, current: panelCurrent(voltage, light, celsius), power: power(voltage) };
}
