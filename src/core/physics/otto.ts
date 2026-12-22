// Ideal Otto cycle with a constant heat-capacity ratio.
export const GAMMA = 1.4;

export const ottoEfficiency = (compression: number): number => 1 - compression ** (1 - GAMMA);
/** Power of a four-stroke engine: each cylinder does one work stroke every two revolutions. */
export const enginePower = (workPerCycle: number, rpm: number, cylinders: number): number => (workPerCycle * rpm * cylinders) / 120;
