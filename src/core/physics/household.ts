// Household electricity: energy and cost of an appliance, parallel currents on a mains supply, and losses in the supply wire.
// Appliances are treated as resistive loads (power factor 1). SI units unless named otherwise.

/** Nominal mains voltage in Indonesia, V. */
export const MAINS_VOLTAGE = 220;
/** Resistivity of copper at 20 deg C, ohm m (Serway & Jewett, table of resistivities). */
export const COPPER_RESISTIVITY = 1.68e-8;

/** Energy in kWh of an appliance of `watts` used `hoursPerDay` for `days` days. */
export function energyKwh(watts: number, hoursPerDay: number, days: number): number {
  return (watts * hoursPerDay * days) / 1000;
}

/** Current drawn by a resistive load on the given voltage, A. */
export function loadCurrent(watts: number, volts = MAINS_VOLTAGE): number {
  return watts / volts;
}

export interface WireResult {
  wireResistance: number;
  current: number;
  voltageDrop: number;
  wireLoss: number;
}

/**
 * A load rated `watts` at mains voltage fed through a two-conductor copper cable: the load resistance is in series with
 * both conductors. `length` is one way in m, `areaMm2` the cross section of one conductor.
 */
export function wireLosses(watts: number, length: number, areaMm2: number): WireResult {
  const wireResistance = (COPPER_RESISTIVITY * 2 * length) / (areaMm2 * 1e-6);
  const loadResistance = (MAINS_VOLTAGE * MAINS_VOLTAGE) / watts;
  const current = MAINS_VOLTAGE / (loadResistance + wireResistance);
  return { wireResistance, current, voltageDrop: current * wireResistance, wireLoss: current * current * wireResistance };
}
