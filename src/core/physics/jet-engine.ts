// Jet engines in SI units (kg/s, m/s, N, W, K, J/kg). The mass of the fuel (about 2% of the core air) is neglected. Pure functions, no DOM.
// Formulas: NASA Glenn "Turbofan Thrust"; Wikipedia "Propulsive efficiency" and "Brayton cycle".

/** Dasar: thrust = momentum out - momentum in, per second. */
export const thrust = (flow: number, exit: number, flight: number): number => flow * (exit - flight);

// --- Menengah: the same thrust with more or less air ---

/** Air through the core of the example engine at cruise, kg/s. */
export const CORE_FLOW = 40;
/** Part of the fuel energy that becomes kinetic energy of the air (example value). */
export const THERMAL = 0.45;
/** Heating value of jet fuel, J/kg. */
export const FUEL_ENERGY = 43e6;

export const propulsiveEfficiency = (exit: number, flight: number): number => 2 / (1 + exit / flight);

export interface Cruise { flow: number; exit: number; efficiency: number; jetPower: number; fuel: number }

/** Engine with bypass ratio `bypass` that gives `force` N at `flight` m/s; all air leaves at one speed. Fuel in kg/s. */
export function cruise(bypass: number, force: number, flight: number): Cruise {
  const flow = CORE_FLOW * (1 + bypass);
  const exit = flight + force / flow;
  const efficiency = propulsiveEfficiency(exit, flight);
  const jetPower = (flow * (exit ** 2 - flight ** 2)) / 2;
  return { flow, exit, efficiency, jetPower, fuel: jetPower / (THERMAL * FUEL_ENERGY) };
}

// --- Lanjut: the Brayton cycle, engine standing still, constant specific heat ---

export const CP = 1005; // J/(kg K), air
export const GAMMA = 1.4;
export const K = (GAMMA - 1) / GAMMA;
export const R = CP * K; // J/(kg K)
export const AIR = 288; // K, outside

export interface Cycle {
  /** 'runs'; 'hot': the compressed air is already as hot as the limit; 'weak': the turbine cannot drive the compressor. */
  state: 'runs' | 'hot' | 'weak';
  /** Temperatures at intake, after compressor, burner, turbine and nozzle, K. */
  t: [number, number, number, number, number];
  /** Pressures relative to the outside air. */
  p: [number, number, number, number, number];
  /** Entropy above the outside air, J/(kg K). */
  s: number[];
  compressor: number; // J/kg
  heat: number; // J/kg
  jet: number; // J/kg
  efficiency: number;
  exit: number; // m/s
}

export const idealEfficiency = (ratio: number): number => 1 - ratio ** -K;
export const entropy = (t: number, p: number): number => CP * Math.log(t / AIR) - R * Math.log(p);

/** Pressure ratio `ratio`, turbine inlet temperature `hot` K, efficiency `eta` of compressor and turbine; the nozzle is ideal. */
export function brayton(ratio: number, hot: number, eta: number): Cycle {
  const t2 = AIR * (1 + (ratio ** K - 1) / eta);
  const compressor = CP * (t2 - AIR);
  const heat = CP * (hot - t2);
  const t4 = hot - (t2 - AIR);
  const ideal = hot - (t2 - AIR) / eta;
  const p4 = ideal > 0 ? ratio * (ideal / hot) ** (1 / K) : 0;
  const state = heat <= 0 ? 'hot' : p4 <= 1 ? 'weak' : 'runs';
  const t5 = state === 'runs' ? t4 * p4 ** -K : t4;
  const jet = state === 'runs' ? CP * (t4 - t5) : 0;
  const t: Cycle['t'] = [AIR, t2, hot, t4, t5];
  const p: Cycle['p'] = [1, ratio, ratio, p4, 1];
  return { state, t, p, s: t.map((x, i) => (p[i] > 0 && x > 0 ? entropy(x, p[i]) : 0)), compressor, heat, jet, efficiency: state === 'runs' ? jet / heat : 0, exit: Math.sqrt(2 * jet) };
}
