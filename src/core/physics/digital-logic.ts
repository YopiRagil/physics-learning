// Digital logic: Boolean gates, the ripple-carry adder built from full adders, and an idealized CMOS inverter (square-law
// transistors of equal strength, no channel-length modulation, no leakage) with its voltage transfer curve, noise margins and
// dynamic power. Voltages in V, capacitance in F, frequency in Hz, power in W. Pure functions, no DOM access.

export type Bit = 0 | 1;

export type GateId = 'and' | 'or' | 'not' | 'nand' | 'nor' | 'xor' | 'xnor';

export const GATE_IDS: readonly GateId[] = ['and', 'or', 'not', 'nand', 'nor', 'xor', 'xnor'];

/** Number of inputs of each gate (NOT uses only input A). */
export const GATE_INPUTS: Record<GateId, 1 | 2> = { and: 2, or: 2, not: 1, nand: 2, nor: 2, xor: 2, xnor: 2 };

function requireBit(value: number, name: string): void {
  if (value !== 0 && value !== 1) throw new RangeError(`${name} must be 0 or 1, got ${value}`);
}

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Output of gate `gate` for inputs `a` and `b` (b is ignored by NOT). */
export function gateOutput(gate: GateId, a: Bit, b: Bit): Bit {
  requireBit(a, 'a');
  requireBit(b, 'b');
  switch (gate) {
    case 'and': return (a & b) as Bit;
    case 'or': return (a | b) as Bit;
    case 'not': return (a ^ 1) as Bit;
    case 'nand': return ((a & b) ^ 1) as Bit;
    case 'nor': return ((a | b) ^ 1) as Bit;
    case 'xor': return (a ^ b) as Bit;
    case 'xnor': return ((a ^ b) ^ 1) as Bit;
    default: throw new RangeError(`unknown gate ${String(gate)}`);
  }
}

export interface TruthRow {
  a: Bit;
  b: Bit;
  out: Bit;
}

/** Truth table of `gate`: four rows (A, B) = 00, 01, 10, 11 for two-input gates, two rows (A) = 0, 1 for NOT (b is 0 and unused). */
export function truthTable(gate: GateId): TruthRow[] {
  const rows: TruthRow[] = [];
  if (GATE_INPUTS[gate] === 1) {
    for (const a of [0, 1] as Bit[]) rows.push({ a, b: 0, out: gateOutput(gate, a, 0) });
    return rows;
  }
  for (const a of [0, 1] as Bit[]) for (const b of [0, 1] as Bit[]) rows.push({ a, b, out: gateOutput(gate, a, b) });
  return rows;
}

export interface AdderStage {
  /** Bit position, 0 is the least significant bit. */
  position: number;
  a: Bit;
  b: Bit;
  carryIn: Bit;
  sum: Bit;
  carryOut: Bit;
}

/** Full adder: sum = A xor B xor Cin, carry = AB + Cin (A xor B). */
export function fullAdder(a: Bit, b: Bit, carryIn: Bit): { sum: Bit; carryOut: Bit } {
  requireBit(a, 'a');
  requireBit(b, 'b');
  requireBit(carryIn, 'carryIn');
  const x = (a ^ b) as Bit;
  return { sum: (x ^ carryIn) as Bit, carryOut: ((a & b) | (carryIn & x)) as Bit };
}

/** Bits of the non-negative integer `value` below 2^width, least significant bit first. */
export function toBits(value: number, width: number): Bit[] {
  if (!Number.isInteger(width) || width < 1 || width > 16) throw new RangeError(`width must be an integer from 1 to 16, got ${width}`);
  if (!Number.isInteger(value) || value < 0 || value >= 2 ** width) throw new RangeError(`value must be an integer from 0 to ${2 ** width - 1}, got ${value}`);
  const bits: Bit[] = [];
  for (let i = 0; i < width; i++) bits.push(((value >> i) & 1) as Bit);
  return bits;
}

export interface RippleResult {
  stages: AdderStage[];
  /** Sum bits, least significant bit first (same width as the inputs). */
  sumBits: Bit[];
  carryOut: Bit;
  /** Sum of the `width`-bit result, 0 to 2^width - 1. */
  value: number;
  /** Full sum including the carry-out, a + b + carryIn. */
  total: number;
  /** True when the carry-out is 1, so the result no longer fits in `width` bits. */
  overflow: boolean;
}

/** Ripple-carry adder of two `width`-bit non-negative integers with carry-in `carryIn`. */
export function rippleAdd(a: number, b: number, width: number, carryIn: Bit = 0): RippleResult {
  const aBits = toBits(a, width);
  const bBits = toBits(b, width);
  const stages: AdderStage[] = [];
  const sumBits: Bit[] = [];
  let carry: Bit = carryIn;
  for (let i = 0; i < width; i++) {
    const r = fullAdder(aBits[i], bBits[i], carry);
    stages.push({ position: i, a: aBits[i], b: bBits[i], carryIn: carry, sum: r.sum, carryOut: r.carryOut });
    sumBits.push(r.sum);
    carry = r.carryOut;
  }
  let value = 0;
  for (let i = 0; i < width; i++) value += sumBits[i] * 2 ** i;
  return { stages, sumBits, carryOut: carry, value, total: a + b + carryIn, overflow: carry === 1 };
}

export type MosRegion = 'cutoff' | 'linear' | 'saturation';

/** Conditions on the supply `vdd` and the threshold magnitude `vt` of the inverter model: 0 < vt < vdd / 2. */
function requireInverter(vdd: number, vt: number): void {
  requirePositive(vdd, 'vdd');
  requirePositive(vt, 'vt');
  if (!(vt < vdd / 2)) throw new RangeError(`vt must be below vdd / 2, got vt ${vt}, vdd ${vdd}`);
}

/** Output voltage of the lower half of the curve (Vin from 0 to VDD/2); the upper half follows from symmetry. */
function lowerHalf(vin: number, vdd: number, vt: number): number {
  if (vin <= vt) return vdd;
  const a = vdd - vt - vin;
  const b = vin - vt;
  const disc = Math.max(a * a - b * b, 0);
  return vdd - (a - Math.sqrt(disc));
}

/**
 * Output voltage of the idealized CMOS inverter for input `vin` (0 to vdd), V. NMOS and PMOS have equal strength and threshold
 * magnitude `vt`. At the switching threshold vdd / 2 the ideal curve is vertical; the function returns vdd / 2 there.
 */
export function inverterOutput(vin: number, vdd: number, vt: number): number {
  requireInverter(vdd, vt);
  if (typeof vin !== 'number' || !Number.isFinite(vin) || vin < 0 || vin > vdd) throw new RangeError(`vin must be between 0 and ${vdd}, got ${vin}`);
  if (vin < vdd / 2) return lowerHalf(vin, vdd, vt);
  if (vin > vdd / 2) return vdd - lowerHalf(vdd - vin, vdd, vt);
  return vdd / 2;
}

export interface InverterState {
  vout: number;
  nmos: MosRegion;
  pmos: MosRegion;
  /**
   * Logic level read from the input using the unity-gain points of noiseMargins(): 0 when vin <= VIL, 1 when vin >= VIH, and
   * null (undefined level) in between. A tolerance of 1e-9 vdd absorbs rounding when vin is computed from a percentage.
   */
  logicIn: Bit | null;
}

/** Operating regions of the two transistors and the logic level read from input `vin`. At exactly vdd / 2 both are saturated. */
export function inverterState(vin: number, vdd: number, vt: number): InverterState {
  const vout = inverterOutput(vin, vdd, vt);
  const nmos: MosRegion = vin <= vt ? 'cutoff' : vout >= vin - vt ? 'saturation' : 'linear';
  const pmos: MosRegion = vdd - vin <= vt ? 'cutoff' : vdd - vout >= vdd - vin - vt ? 'saturation' : 'linear';
  const { vil, vih } = noiseMargins(vdd, vt);
  const tolerance = 1e-9 * vdd;
  const logicIn: Bit | null = vin <= vil + tolerance ? 0 : vin >= vih - tolerance ? 1 : null;
  return { vout, nmos, pmos, logicIn };
}

export interface NoiseMargins {
  /** Highest input still read as a low, V (unity-gain point). */
  vil: number;
  /** Lowest input still read as a high, V (unity-gain point). */
  vih: number;
  /** Output of a low and of a high, V (0 and vdd in this model). */
  vol: number;
  voh: number;
  /** Noise margins NM_L = VIL - VOL and NM_H = VOH - VIH, V (equal in the symmetric model). */
  nml: number;
  nmh: number;
}

/** Noise margins from the unity-gain points: VIL = (3 vdd + 2 vt) / 8, VIH = vdd - VIL. */
export function noiseMargins(vdd: number, vt: number): NoiseMargins {
  requireInverter(vdd, vt);
  const vil = (3 * vdd + 2 * vt) / 8;
  const vih = vdd - vil;
  return { vil, vih, vol: 0, voh: vdd, nml: vil, nmh: vdd - vih };
}

/** Dynamic power of a gate that charges and discharges load `capacitance` (F) with activity `activity` (0 to 1), W: P = a C V^2 f. */
export function dynamicPower(capacitance: number, vdd: number, frequency: number, activity = 1): number {
  requirePositive(capacitance, 'capacitance');
  requirePositive(vdd, 'vdd');
  requirePositive(frequency, 'frequency');
  if (!(activity > 0 && activity <= 1)) throw new RangeError(`activity must be in (0, 1], got ${activity}`);
  return activity * capacitance * vdd * vdd * frequency;
}

/** Energy drawn from the supply in one charge of the load, J: C V^2 (half is stored on C, half is lost in the PMOS). */
export function energyPerCharge(capacitance: number, vdd: number): number {
  requirePositive(capacitance, 'capacitance');
  requirePositive(vdd, 'vdd');
  return capacitance * vdd * vdd;
}
