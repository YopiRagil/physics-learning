// Water vapour in air: saturation, dew point, and an air parcel that crosses a mountain. Temperatures in degrees Celsius, pressures in
// hPa, heights in m. Saturation pressure over liquid water: WMO-No. 8 (Guide to Instruments and Methods of Observation), Annex 4.B,
// valid from -45 to 60 degrees C. The parcel uses the usual textbook constants below.
export const KELVIN = 273.15;
const GRAVITY = 9.80665;
/** Gas constant of water vapour and of dry air, J/(kg K). */
const R_VAPOUR = 461.5;
const R_DRY = 287.05;
/** Specific heat of dry air at constant pressure, J/(kg K). */
const CP = 1005;
/** Latent heat of vaporisation, J/kg (value at 0 degrees C, kept constant). */
const LATENT = 2.501e6;
const EPSILON = R_DRY / R_VAPOUR;
const SEA_LEVEL_PRESSURE = 1013.25;

export const saturationPressure = (celsius: number): number => 6.112 * Math.exp((17.62 * celsius) / (243.12 + celsius));

/** Inverse of saturationPressure. */
export function dewPoint(vapourPressure: number): number {
  const x = Math.log(vapourPressure / 6.112);
  return (243.12 * x) / (17.62 - x);
}

/** Largest amount of vapour in the air, g/m^3 (vapour as an ideal gas). */
export const saturationDensity = (celsius: number): number => (saturationPressure(celsius) * 100 * 1000) / (R_VAPOUR * (celsius + KELVIN));

/** Cooling per metre of rising air that is not saturated, K/m. */
export const DRY_LAPSE = GRAVITY / CP;

const mixingRatio = (vapour: number, pressure: number): number => (EPSILON * vapour) / (pressure - vapour);

/** Cooling per metre of saturated rising air, K/m: condensation gives heat back, so it is less than DRY_LAPSE. */
export function moistLapse(celsius: number, pressure: number): number {
  const t = celsius + KELVIN;
  const r = mixingRatio(saturationPressure(celsius), pressure);
  return (GRAVITY * (1 + (LATENT * r) / (R_DRY * t))) / (CP + (LATENT * LATENT * r * EPSILON) / (R_DRY * t * t));
}

export interface AirSample {
  height: number;
  temperature: number;
  humidity: number;
}

export interface Crossing {
  /** From the windward foot to the top, then from the top to the lee foot; one sample every 10 m. */
  up: AirSample[];
  down: AirSample[];
  /** Height of the cloud base, or null when the air stays unsaturated up to the top. */
  cloudBase: number | null;
  /** Water that condensed, g per kg of dry air. */
  condensed: number;
}

const STEP = 10;

/**
 * Air forced over a mountain of height `top` from sea level. All condensed water is assumed to rain out on the way up, so the air
 * comes down without cloud and warms at the dry rate all the way (foehn).
 */
export function crossMountain(celsius: number, humidity: number, top: number): Crossing {
  let t = celsius;
  let p = SEA_LEVEL_PRESSURE;
  const start = mixingRatio((humidity / 100) * saturationPressure(celsius), p);
  let r = start;
  let cloudBase: number | null = null;
  const vapour = () => (r * p) / (EPSILON + r);
  const sample = (height: number): AirSample => ({ height, temperature: t, humidity: Math.min(100, (100 * vapour()) / saturationPressure(t)) });
  /** Hydrostatic pressure change over dz at the temperature of the parcel. */
  const move = (dz: number, lapse: number) => {
    const next = t - lapse * dz;
    p *= Math.exp((-GRAVITY * dz) / (R_DRY * ((t + next) / 2 + KELVIN)));
    t = next;
  };
  const up = [sample(0)];
  for (let height = STEP; height <= top; height += STEP) {
    move(STEP, cloudBase === null ? DRY_LAPSE : moistLapse(t, p));
    if (cloudBase === null && vapour() >= saturationPressure(t)) cloudBase = height;
    if (cloudBase !== null) r = Math.min(r, mixingRatio(saturationPressure(t), p));
    up.push(sample(height));
  }
  const down = [sample(top)];
  for (let height = top - STEP; height >= 0; height -= STEP) {
    move(-STEP, DRY_LAPSE);
    down.push(sample(height));
  }
  return { up, down, cloudBase, condensed: (start - r) * 1000 };
}
