// Heat and thermodynamics in SI units (temperatures in degrees Celsius for heat problems, kelvin for gases): the heating curve of
// water at 1 atm, calorimetry (Black's principle) with a simple lumped exchange model, and quasi-static processes of an ideal gas.
// Pure functions, no DOM access. The specific heats and latent heats are rounded textbook values and differ slightly between
// sources; see docs/specs/2026-12-10-thermo-design.md (they must be confirmed by the physics reviewer before a public release).

/** Molar gas constant, J/(mol K). Source: CODATA 2018 (exact since the 2019 SI redefinition). */
export const GAS_CONSTANT = 8.314462618;

/** Specific heats of water in its three phases, J/(kg K), taken constant. Rounded textbook values. */
export const SPECIFIC_HEAT = { ice: 2100, water: 4186, steam: 2010 };
/** Latent heat of fusion of ice, J/kg (at 0 C). Rounded textbook value. */
export const LATENT_FUSION = 334000;
/** Latent heat of vaporization of water, J/kg (at 100 C). Rounded textbook value. */
export const LATENT_VAPORIZATION = 2260000;
export const MELTING_POINT = 0;
export const BOILING_POINT = 100;

/** A metal with its specific heat in J/(kg K) near room temperature. Rounded textbook values. */
export interface Metal {
  id: string;
  name: string;
  specificHeat: number;
}

export const METALS: Record<string, Metal> = {
  aluminium: { id: 'aluminium', name: 'Aluminium', specificHeat: 900 },
  besi: { id: 'besi', name: 'Besi', specificHeat: 450 },
  tembaga: { id: 'tembaga', name: 'Tembaga', specificHeat: 385 },
};

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number, got ${value}`);
  }
}

/** Heat (J) to change the temperature of a mass (kg) with specific heat c by deltaT (K): Q = m c dT. */
export function sensibleHeat(mass: number, specificHeat: number, deltaT: number): number {
  requirePositive(mass, 'mass');
  requirePositive(specificHeat, 'specificHeat');
  requireFinite(deltaT, 'deltaT');
  return mass * specificHeat * deltaT;
}

// ---------------------------------------------------------------------------------------------------------------------
// Heating curve of water at 1 atm

export type HeatingStageId = 'ice' | 'melt' | 'water' | 'boil' | 'steam';

export interface HeatingStage {
  id: HeatingStageId;
  /** true for melting and boiling: heat goes in while the temperature stays constant. */
  phaseChange: boolean;
  tempFrom: number;
  tempTo: number;
  /** Heat needed for this stage, J. */
  heat: number;
  /** Total heat added when the stage starts and ends, J. */
  heatStart: number;
  heatEnd: number;
}

export interface HeatingCurve {
  mass: number;
  startTemp: number;
  endTemp: number;
  stages: HeatingStage[];
  totalHeat: number;
}

export interface HeatingParams {
  mass: number;
  /** Starting temperature of the ice, C, at most 0. */
  startTemp: number;
  /** Final temperature, C, above the starting temperature. */
  endTemp: number;
}

/**
 * Stages of heating `mass` kg of ice from startTemp (at most 0 C) to endTemp at 1 atm. Melting is included when endTemp > 0 and
 * boiling when endTemp > 100. At endTemp = 100 the heating stops when the water reaches 100 C, before it boils; at endTemp = 0
 * it stops when the ice reaches 0 C, before it melts.
 */
export function heatingCurve({ mass, startTemp, endTemp }: HeatingParams): HeatingCurve {
  requirePositive(mass, 'mass');
  requireFinite(startTemp, 'startTemp');
  requireFinite(endTemp, 'endTemp');
  if (startTemp > MELTING_POINT) throw new RangeError(`startTemp must be at most ${MELTING_POINT} C (ice), got ${startTemp}`);
  if (!(endTemp > startTemp)) throw new RangeError(`endTemp must be above startTemp, got ${endTemp} <= ${startTemp}`);
  const raw: Omit<HeatingStage, 'heatStart' | 'heatEnd'>[] = [];
  const iceTop = Math.min(endTemp, MELTING_POINT);
  if (iceTop > startTemp) {
    raw.push({ id: 'ice', phaseChange: false, tempFrom: startTemp, tempTo: iceTop, heat: sensibleHeat(mass, SPECIFIC_HEAT.ice, iceTop - startTemp) });
  }
  if (endTemp > MELTING_POINT) {
    raw.push({ id: 'melt', phaseChange: true, tempFrom: MELTING_POINT, tempTo: MELTING_POINT, heat: mass * LATENT_FUSION });
    const waterTop = Math.min(endTemp, BOILING_POINT);
    raw.push({ id: 'water', phaseChange: false, tempFrom: MELTING_POINT, tempTo: waterTop, heat: sensibleHeat(mass, SPECIFIC_HEAT.water, waterTop - MELTING_POINT) });
  }
  if (endTemp > BOILING_POINT) {
    raw.push({ id: 'boil', phaseChange: true, tempFrom: BOILING_POINT, tempTo: BOILING_POINT, heat: mass * LATENT_VAPORIZATION });
    raw.push({ id: 'steam', phaseChange: false, tempFrom: BOILING_POINT, tempTo: endTemp, heat: sensibleHeat(mass, SPECIFIC_HEAT.steam, endTemp - BOILING_POINT) });
  }
  let total = 0;
  const stages = raw.map((stage) => {
    const heatStart = total;
    total += stage.heat;
    return { ...stage, heatStart, heatEnd: total };
  });
  return { mass, startTemp, endTemp, stages, totalHeat: total };
}

export interface HeatingState {
  /** Temperature (C) after `heat` joules have been added. */
  temp: number;
  /** Index into curve.stages of the stage in progress (the last one when the heat is at or past the end). */
  stageIndex: number;
  /** Progress 0..1 through the stage in progress. */
  stageProgress: number;
  /** Fraction (0..1) of the mass that has melted / boiled; 0 and 1 outside the phase changes. */
  melted: number;
  boiled: number;
}

/** State of the heating curve after `heat` joules (clamped to 0..totalHeat). */
export function heatingState(curve: HeatingCurve, heat: number): HeatingState {
  requireFinite(heat, 'heat');
  const q = Math.min(curve.totalHeat, Math.max(0, heat));
  let index = curve.stages.findIndex((s) => q < s.heatEnd);
  if (index < 0) index = curve.stages.length - 1;
  const stage = curve.stages[index];
  const progress = stage.heat > 0 ? Math.min(1, Math.max(0, (q - stage.heatStart) / stage.heat)) : 1;
  const temp = stage.tempFrom + (stage.tempTo - stage.tempFrom) * progress;
  const ids = curve.stages.map((s) => s.id);
  const meltIndex = ids.indexOf('melt');
  const boilIndex = ids.indexOf('boil');
  const fraction = (at: number): number => (at < 0 ? 0 : index > at ? 1 : index === at ? progress : 0);
  return { temp, stageIndex: index, stageProgress: progress, melted: fraction(meltIndex), boiled: fraction(boilIndex) };
}

// ---------------------------------------------------------------------------------------------------------------------
// Calorimetry (Black's principle)

export interface CalorimetryParams {
  /** Body 1 (the hot metal): mass kg, specific heat J/(kg K), temperature C. */
  m1: number;
  c1: number;
  T1: number;
  /** Body 2 (the water): same units. */
  m2: number;
  c2: number;
  T2: number;
  /** Heat conductance between the bodies in W/K, used only for the shape of the temperature curves over time. */
  conductance: number;
}

export interface Calorimetry {
  heatCapacity1: number;
  heatCapacity2: number;
  finalTemp: number;
  /** Heat that leaves body 1 and enters body 2, J (negative when body 1 is the colder one). */
  heat: number;
  /** Time constant of the exponential approach, s (a property of the model, not of Black's principle). */
  tau: number;
  temp1(t: number): number;
  temp2(t: number): number;
}

/**
 * Two bodies in an isolated container exchange heat until they share one temperature:
 * T_f = (C1 T1 + C2 T2) / (C1 + C2) with C = m c, and the heat lost by one equals the heat gained by the other.
 * Over time T_i(t) = T_f + (T_i(0) - T_f) exp(-t / tau) with tau = 1 / (k (1/C1 + 1/C2)).
 */
export function calorimetry({ m1, c1, T1, m2, c2, T2, conductance }: CalorimetryParams): Calorimetry {
  requirePositive(m1, 'm1');
  requirePositive(c1, 'c1');
  requirePositive(m2, 'm2');
  requirePositive(c2, 'c2');
  requirePositive(conductance, 'conductance');
  requireFinite(T1, 'T1');
  requireFinite(T2, 'T2');
  const C1 = m1 * c1;
  const C2 = m2 * c2;
  const finalTemp = (C1 * T1 + C2 * T2) / (C1 + C2);
  const tau = 1 / (conductance * (1 / C1 + 1 / C2));
  const decay = (t: number): number => Math.exp(-Math.max(0, t) / tau);
  return {
    heatCapacity1: C1,
    heatCapacity2: C2,
    finalTemp,
    heat: C1 * (T1 - finalTemp),
    tau,
    temp1: (t) => finalTemp + (T1 - finalTemp) * decay(t),
    temp2: (t) => finalTemp + (T2 - finalTemp) * decay(t),
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Ideal gas processes

export type GasKind = 'monatomic' | 'diatomic';
export type GasProcessKind = 'isothermal' | 'isobaric' | 'isochoric' | 'adiabatic';

export interface GasProcessParams {
  process: GasProcessKind;
  gas: GasKind;
  /** Amount of gas, mol. */
  n: number;
  /** Starting temperature, K. */
  T1: number;
  /** Starting volume, m^3. */
  V1: number;
  /** Isothermal, isobaric, adiabatic: V2 = ratio V1. Isochoric: P2 = ratio P1. */
  ratio: number;
}

export interface GasState {
  P: number;
  V: number;
  T: number;
  /** Work done by the gas since the start, J (positive when it expands). */
  work: number;
  /** Change in internal energy since the start, J. */
  deltaU: number;
  /** Heat added to the gas since the start, J. */
  heat: number;
}

export interface GasProcess {
  process: GasProcessKind;
  Cv: number;
  Cp: number;
  gamma: number;
  start: GasState;
  end: GasState;
  /** State after fraction s (0..1) of the process: V (or P for isochoric) changes linearly with s. */
  stateAt(s: number): GasState;
}

/** Molar heat capacity at constant volume, J/(mol K): 3R/2 (monatomic) or 5R/2 (diatomic, rotation but no vibration). */
export function molarCv(gas: GasKind): number {
  if (gas === 'monatomic') return 1.5 * GAS_CONSTANT;
  if (gas === 'diatomic') return 2.5 * GAS_CONSTANT;
  throw new RangeError(`unknown gas: ${String(gas)}`);
}

/**
 * Quasi-static process of an ideal gas with P V = n R T, U = n Cv T and the first law dU = Q - W (W = work done by the gas).
 * Isothermal: W = n R T ln(V2/V1). Isobaric: W = P dV, Q = n Cp dT. Isochoric: W = 0. Adiabatic: Q = 0, P V^gamma constant.
 */
export function gasProcess({ process, gas, n, T1, V1, ratio }: GasProcessParams): GasProcess {
  requirePositive(n, 'n');
  requirePositive(T1, 'T1');
  requirePositive(V1, 'V1');
  requirePositive(ratio, 'ratio');
  if (!['isothermal', 'isobaric', 'isochoric', 'adiabatic'].includes(process)) throw new RangeError(`unknown process: ${String(process)}`);
  const Cv = molarCv(gas);
  const Cp = Cv + GAS_CONSTANT;
  const gamma = Cp / Cv;
  const P1 = (n * GAS_CONSTANT * T1) / V1;

  function stateAt(s: number): GasState {
    const f = Math.min(1, Math.max(0, s));
    let P: number;
    let V: number;
    let work: number;
    if (process === 'isochoric') {
      V = V1;
      P = P1 * (1 + f * (ratio - 1));
      work = 0;
    } else {
      V = V1 * (1 + f * (ratio - 1));
      if (process === 'isothermal') {
        P = (n * GAS_CONSTANT * T1) / V;
        work = n * GAS_CONSTANT * T1 * Math.log(V / V1);
      } else if (process === 'isobaric') {
        P = P1;
        work = P1 * (V - V1);
      } else {
        P = P1 * (V1 / V) ** gamma;
        work = (P1 * V1 - P * V) / (gamma - 1);
      }
    }
    const T = (P * V) / (n * GAS_CONSTANT);
    const deltaU = n * Cv * (T - T1);
    return { P, V, T, work, deltaU, heat: deltaU + work };
  }

  return { process, Cv, Cp, gamma, start: stateAt(0), end: stateAt(1), stateAt };
}
