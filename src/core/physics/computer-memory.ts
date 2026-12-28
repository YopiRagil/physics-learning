// Computer memory: waiting for data, the DRAM cell, the SRAM loop, the flash cell and the average access time. SI units.
// Sources and the list of example values: docs/specs/2026-12-28-computer-memory-design.md.

const CHARGE = 1.602176634e-19; // C, exact (SI 2019)
const PLANCK = 6.62607015e-34; // J s, exact (SI 2019)
const ELECTRON_MASS = 9.1093837e-31; // kg, CODATA 2018
const EPSILON_0 = 8.8541878e-12; // F/m, CODATA 2018

/** Waiting time of one fetch, s. Example orders of magnitude, not one product. */
export const WAIT = { cache: 1e-9, ram: 100e-9, ssd: 100e-6 } as const;
export type Place = keyof typeof WAIT;
/** The lesson stretches 1 ns to 1 s. */
export const STRETCH = 1e9;
/** Places on the example cache shelf. */
export const SHELF = 8;

/**
 * Costs in s of fetching a list of `items` different things in order, `rounds` times. The shelf is looked at first; a full shelf
 * drops the thing that was used longest ago, so a list that is one item too long never finds anything on it.
 */
export function fetchCosts(items: number, rounds: number): { item: number; hit: boolean; cost: number }[] {
  const shelf: number[] = [];
  return Array.from({ length: items * rounds }, (_, k) => {
    const item = k % items;
    const place = shelf.indexOf(item);
    if (place >= 0) shelf.splice(place, 1);
    else if (shelf.length === SHELF) shelf.shift();
    shelf.push(item);
    return { item, hit: place >= 0, cost: WAIT.cache + (place >= 0 ? 0 : WAIT.ram) };
  });
}

/** Example DRAM cell: supply V, storage capacitance F, smallest difference in V that the example sense amplifier can tell apart. */
export const DRAM = { supply: 1.1, cell: 25e-15, sense: 0.02 };
/** Refresh interval of the JEDEC standards at normal temperature, s. */
export const REFRESH = 0.064;

/** Voltage of a cell that was full `time` s ago and leaks through `leak` ohm. */
export const cellVoltage = (time: number, leak: number): number => DRAM.supply * Math.exp(-time / (leak * DRAM.cell));
/** Change of the bit line (precharged to half the supply) when the cell is connected to it, V. */
export const readSignal = (cell: number, line: number): number => ((cell - DRAM.supply / 2) * DRAM.cell) / (DRAM.cell + line);
/** Longest time after which a leaking "1" can still be read, s. */
export function holdTime(leak: number, line: number): number {
  const least = DRAM.supply / 2 + (DRAM.sense * (DRAM.cell + line)) / DRAM.cell;
  return least >= DRAM.supply ? 0 : leak * DRAM.cell * Math.log(DRAM.supply / least);
}
/** Number of electrons that a full cell holds more (or less) than an empty one. */
export const cellElectrons = (volts: number): number => (volts * DRAM.cell) / CHARGE;

/** Output of a smooth example inverter, V. */
const inverter = (input: number): number => (DRAM.supply / 2) * (1 - Math.tanh((3 * (input - DRAM.supply / 2)) / (DRAM.supply / 2)));
/** Both nodes of the SRAM loop, `time` in time constants after they were pushed toward each other by `kick` V. */
export function sramNodes(kick: number, time: number, powered = true): { a: number; b: number } {
  let [a, b] = [DRAM.supply - kick, kick];
  if (!powered) return { a: DRAM.supply * Math.exp(-time), b: 0 };
  const steps = Math.ceil(time / 0.02);
  const step = steps ? time / steps : 0;
  for (let i = 0; i < steps; i += 1) {
    const [da, db] = [inverter(b) - a, inverter(a) - b];
    a += da * step;
    b += db * step;
  }
  return { a, b };
}

/** Example flash cell. `coupling` is the part of the control gate voltage that reaches the floating gate. */
export const FLASH = { side: 40e-9, coupling: 0.6, barrier: 3.2, mass: 0.42, pulse: 10e-6, start: 1e-8, written: 2 };
const OXIDE = 3.9 * EPSILON_0; // permittivity of silicon dioxide
/** Fowler-Nordheim constants from the barrier and the effective mass: A in A/V², B in V/m. */
export const FN = {
  a: CHARGE ** 2 / (8 * Math.PI * PLANCK * FLASH.barrier * FLASH.mass),
  b: (8 * Math.PI * Math.sqrt(2 * FLASH.mass * ELECTRON_MASS) * (FLASH.barrier * CHARGE) ** 1.5) / (3 * PLANCK * CHARGE),
};
/** Tunnel current density through the oxide at field `field` V/m, A/m². */
export const tunnelCurrent = (field: number): number => FN.a * field ** 2 * Math.exp(-FN.b / field);

/** Field in the tunnel oxide after `time` s at the control gate voltage `gate`; exact solution, the arriving electrons weaken the field. */
export function oxideField(gate: number, oxide: number, time: number): number {
  const first = (FLASH.coupling * gate) / oxide;
  const rate = (FN.a * (1 - FLASH.coupling)) / OXIDE;
  return FN.b / Math.log(Math.exp(FN.b / first) + FN.b * rate * time);
}
/** Shift of the threshold voltage after `time` s, V. */
export const thresholdShift = (gate: number, oxide: number, time: number): number => gate - (oxideField(gate, oxide, time) * oxide) / FLASH.coupling;
/** Capacitance between control gate and floating gate, F. */
export const gateCapacitance = (oxide: number): number => ((FLASH.coupling / (1 - FLASH.coupling)) * OXIDE * FLASH.side ** 2) / oxide;
/** Electrons on the floating gate for a threshold shift, from ΔV = −Q/C. */
export const storedElectrons = (shift: number, oxide: number): number => (shift * gateCapacitance(oxide)) / CHARGE;

/** Example window between the emptiest and the fullest state, V, and the oxide of the cell used for counting electrons. */
export const WINDOW = { volts: 6, oxide: 8e-9 };

/** Complementary error function (Abramowitz and Stegun 7.1.26, error below 1.5e-7). */
function erfc(x: number): number {
  const t = 1 / (1 + 0.3275911 * x);
  return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
}
/** States for `bits` per cell: their number, the distance in V, electrons per step, and the share of cells read wrongly with spread `sigma` V. */
export function cellStates(bits: number, sigma: number) {
  const count = 2 ** bits;
  const gap = WINDOW.volts / (count - 1);
  return { count, gap, electrons: storedElectrons(gap, WINDOW.oxide), wrong: ((count - 1) / count) * erfc(gap / (2 * Math.SQRT2 * sigma)) };
}

/** Average access time, s, for the miss rate 0..1 and the extra wait of a miss. */
export const averageAccess = (miss: number, penalty: number): number => WAIT.cache + miss * penalty;
