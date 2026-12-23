// Electric motors: a DC motor with back EMF (V = I R + k w, torque = k I) and the rotating field of a three-phase motor. SI units.
// The inductance of the coils and the friction in the motor are left out.
export const GRAVITY = 9.80665;

/** Example motor: constant k (N m/A, the same number as V s/rad), rotor inertia (kg m^2) and the hoist around it. */
export const MOTOR = { k: 0.6, inertia: 0.05 };
export const HOIST = { resistance: 3, drum: 0.05 };

export interface MotorState {
  current: number;
  /** rad/s; 0 when the load torque is too large. */
  speed: number;
  /** Voltage the turning rotor induces against the supply. */
  backEmf: number;
  stallCurrent: number;
  stallTorque: number;
  stalled: boolean;
  electricPower: number;
  heat: number;
  mechanicalPower: number;
  efficiency: number;
}

/** Steady state of the motor against a constant load torque. */
export function motorState(voltage: number, resistance: number, torque: number): MotorState {
  const stallCurrent = voltage / resistance;
  const stallTorque = MOTOR.k * stallCurrent;
  const stalled = torque >= stallTorque;
  const current = stalled ? stallCurrent : torque / MOTOR.k;
  const backEmf = stalled ? 0 : voltage - current * resistance;
  const speed = backEmf / MOTOR.k;
  const electricPower = voltage * current;
  const mechanicalPower = stalled ? 0 : torque * speed;
  return {
    current, speed, backEmf, stallCurrent, stallTorque, stalled, electricPower, mechanicalPower,
    heat: current * current * resistance,
    efficiency: electricPower > 0 ? mechanicalPower / electricPower : 0,
  };
}

/** Time constant of the spin-up, s. */
export const spinUpTime = (resistance: number, inertia: number): number => (inertia * resistance) / (MOTOR.k * MOTOR.k);

/** State t seconds after switching on from rest: speed (rad/s), turned angle (rad) and current (A). */
export function spinUp(voltage: number, resistance: number, torque: number, inertia: number, t: number): { speed: number; angle: number; current: number } {
  const final = motorState(voltage, resistance, torque).speed;
  const tau = spinUpTime(resistance, inertia);
  const speed = final * (1 - Math.exp(-t / tau));
  return { speed, angle: final * (t - tau * (1 - Math.exp(-t / tau))), current: (voltage - MOTOR.k * speed) / resistance };
}

export const hoistTorque = (mass: number): number => mass * GRAVITY * HOIST.drum;
export const hoistInertia = (mass: number): number => MOTOR.inertia + mass * HOIST.drum ** 2;

/** Currents of the three phases, as a fraction of the peak, at electrical angle `phase`; `single` leaves only the first one on. */
export const phaseCurrents = (phase: number, single: boolean): number[] =>
  [0, 1, 2].map((i) => (single && i > 0 ? 0 : Math.cos(phase - (2 * Math.PI * i) / 3)));

/** Field of three coils whose axes are 120 degrees apart, in units of the peak field of one coil. */
export const totalField = (currents: number[]): { x: number; y: number } =>
  currents.reduce((sum, value, i) => ({ x: sum.x + value * Math.cos((2 * Math.PI * i) / 3), y: sum.y + value * Math.sin((2 * Math.PI * i) / 3) }), { x: 0, y: 0 });

/** Turns per minute of the rotating field for `pairs` pole pairs. */
export const synchronousRpm = (frequency: number, pairs = 1): number => (60 * frequency) / pairs;
