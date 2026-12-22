// Temperature scales and thermometers: Celsius, Reamur, Fahrenheit and Kelvin conversions, a thermometer with its own scale fixed by two
// reference points, and the constant-volume gas thermometer with its extrapolation to absolute zero. Temperatures are in the unit named
// by the function; pressures in the unit the caller uses. Pure functions.

/** Temperature of absolute zero on the Celsius scale, deg C (0 deg C = 273.15 K exactly). */
export const ABSOLUTE_ZERO_CELSIUS = -273.15;

/** Offset between the Kelvin and Celsius scales, K. */
export const KELVIN_OFFSET = 273.15;

/** The two textbook reference points of the Celsius scale: melting ice and boiling water at standard atmospheric pressure. */
export const ICE_POINT_CELSIUS = 0;
export const BOILING_POINT_CELSIUS = 100;

export interface AllScales {
  celsius: number;
  reamur: number;
  fahrenheit: number;
  kelvin: number;
}

/** Celsius to Reamur: the interval between the reference points is 80 Reamur degrees. */
export function celsiusToReamur(celsius: number): number {
  return (4 / 5) * celsius;
}

/** Celsius to Fahrenheit: the interval between the reference points is 180 Fahrenheit degrees, and ice melts at 32 deg F. */
export function celsiusToFahrenheit(celsius: number): number {
  return (9 / 5) * celsius + 32;
}

/** Celsius to Kelvin (a Kelvin step is as large as a Celsius step). */
export function celsiusToKelvin(celsius: number): number {
  return celsius + KELVIN_OFFSET;
}

export function reamurToCelsius(reamur: number): number {
  return (5 / 4) * reamur;
}

export function fahrenheitToCelsius(fahrenheit: number): number {
  return (5 / 9) * (fahrenheit - 32);
}

export function kelvinToCelsius(kelvin: number): number {
  return kelvin - KELVIN_OFFSET;
}

/** The temperature on all four scales. */
export function allScales(celsius: number): AllScales {
  return {
    celsius,
    reamur: celsiusToReamur(celsius),
    fahrenheit: celsiusToFahrenheit(celsius),
    kelvin: celsiusToKelvin(celsius),
  };
}

/**
 * Reading of a thermometer with its own scale X, calibrated so that it shows `low` at the ice point (0 deg C) and `high` at the boiling
 * point (100 deg C). The liquid column grows linearly with temperature, so the reading is linear in the Celsius temperature.
 */
export function customReading(low: number, high: number, celsius: number): number {
  return low + ((high - low) * (celsius - ICE_POINT_CELSIUS)) / (BOILING_POINT_CELSIUS - ICE_POINT_CELSIUS);
}

/** Celsius temperature for a reading on the custom scale. Inverse of customReading. */
export function customToCelsius(low: number, high: number, reading: number): number {
  return (
    ICE_POINT_CELSIUS + ((reading - low) * (BOILING_POINT_CELSIUS - ICE_POINT_CELSIUS)) / (high - low)
  );
}

/** Size of one degree of the custom scale in Celsius degrees (1 deg X = this many deg C). */
export function customDegreeInCelsius(low: number, high: number): number {
  return (BOILING_POINT_CELSIUS - ICE_POINT_CELSIUS) / (high - low);
}

/**
 * Constant-volume gas thermometer: for a fixed amount of an ideal gas in a fixed volume, p is proportional to the absolute temperature,
 * so p = p0 (T + 273.15) / 273.15 where p0 is the pressure at 0 deg C.
 */
export function gasPressure(p0: number, celsius: number): number {
  return (p0 * (celsius + KELVIN_OFFSET)) / KELVIN_OFFSET;
}

/** Celsius temperature read from the pressure of a constant-volume gas thermometer with pressure p0 at 0 deg C. */
export function gasThermometerCelsius(p0: number, pressure: number): number {
  return (KELVIN_OFFSET * pressure) / p0 - KELVIN_OFFSET;
}

/** Pressure rise per kelvin, in the unit of p0 per K (the slope of the p-T line). */
export function gasPressureSlope(p0: number): number {
  return p0 / KELVIN_OFFSET;
}
