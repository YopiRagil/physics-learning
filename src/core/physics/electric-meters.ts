// Pointer meters: reading a scale, widening the range of a coil meter, and the Wheatstone bridge. SI units.
// Inner resistances and the fuse are example values; see docs/specs/2026-12-23-electric-meters-design.md.

export const BATTERY_INNER = 0.5; // ohm
export const AMMETER_INNER = 0.1; // ohm
export const FUSE = 2; // A
export const FULL_COIL = 0.001; // A that swings the bare coil to the end of its scale
export const DIVISIONS = 50;
export const ARM = 1000; // ohm, the two fixed arms of the bridge

/** Current when an ammeter is wrongly put across the battery. */
export const shortCurrent = (volts: number) => volts / (BATTERY_INNER + AMMETER_INNER);

/** Resistance beside the coil that lets a current `times` larger reach full scale. */
export const shunt = (coil: number, times: number) => coil / (times - 1);

/** Resistance in front of the coil that lets a voltage `times` larger reach full scale. */
export const multiplier = (coil: number, times: number) => coil * (times - 1);

const [A, B, C] = [3.9083e-3, -5.775e-7, -4.183e-12]; // Callendar-Van Dusen coefficients, IEC 60751

/** Resistance of a Pt100 sensor at a temperature in degrees Celsius. */
export const platinum = (t: number) => 100 * (1 + A * t + B * t * t + (t < 0 ? C * (t - 100) * t ** 3 : 0));

/** Voltage between the middles of both arms, each a fixed resistor followed by the sensor or by the knob. */
export const bridgeVolts = (supply: number, sensor: number, knob: number) => supply * (sensor / (ARM + sensor) - knob / (ARM + knob));
