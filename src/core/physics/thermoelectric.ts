// Thermoelectric effects: thermocouple voltage, a Peltier module and the efficiency of a generator. SI units.
// See docs/specs/2026-12-23-thermoelectric-design.md for the sources.
export const PAIRS = {
  k: { name: 'Tipe K', metals: ['kromel', 'alumel'], volt: 41e-6 },
  j: { name: 'Tipe J', metals: ['besi', 'konstantan'], volt: 50e-6 },
  e: { name: 'Tipe E', metals: ['kromel', 'konstantan'], volt: 68e-6 },
} as const;
export type PairKey = keyof typeof PAIRS;

/** Example Peltier module: Seebeck coefficient (V/K), resistance (ohm), heat leak (W/K). */
export const MODULE = { seebeck: 0.05, resistance: 2, leak: 0.5 };

/** Heat taken from the cold side, heat given to the hot side and electrical power, W. */
export function peltier(current: number, cold: number, hot: number) {
  const { seebeck, resistance, leak } = MODULE;
  const joule = current ** 2 * resistance;
  const back = leak * (hot - cold);
  const lifted = seebeck * current * cold;
  const taken = lifted - joule / 2 - back;
  const power = seebeck * current * (hot - cold) + joule;
  return { taken, given: taken + power, power, lifted, joule, back };
}
export const bestCurrent = (cold: number) => (MODULE.seebeck * cold) / MODULE.resistance;
/** Coldest temperature reached without any load, with the hot side held, K. */
export function coldest(hot: number): number {
  const z = MODULE.seebeck ** 2 / (MODULE.resistance * MODULE.leak);
  return (Math.sqrt(1 + 2 * z * hot) - 1) / z;
}

/** Efficiency of a generator with figure of merit `zt` (at the mean temperature) and load / internal resistance `ratio`. */
export function generator(hot: number, cold: number, zt: number, ratio: number) {
  const carnot = (hot - cold) / hot;
  const z = zt / ((hot + cold) / 2);
  const efficiency = (carnot * ratio) / (1 + ratio - carnot / 2 + (1 + ratio) ** 2 / (z * hot));
  const root = Math.sqrt(1 + zt);
  return { carnot, efficiency, best: (carnot * (root - 1)) / (root + cold / hot), bestRatio: root };
}
