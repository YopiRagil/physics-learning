// Rotorcraft in SI units (m, kg, s, N, W, rad). Hover power is the momentum (actuator disk) theory: P = sqrt(T^3 / (2 rho A)), air
// speed at the disk v = sqrt(T / (2 rho A)). Real rotors need more; the efficiencies below are example values. Pure functions, no DOM.

import { SEA_LEVEL_DENSITY } from './aerodynamics';
import { STANDARD_GRAVITY } from './constants';

// --- Dasar: a small quadcopter ---

/** Rotor speed at which four example rotors carry exactly 1 kg, rev/min. */
export const HOVER_RPM = 6000;
/** Tilt used for forward flight, rad. */
export const TILT = (20 * Math.PI) / 180;
/** In a yaw turn one pair of rotors gives this much more thrust and the other pair this much less (fraction). */
export const YAW_SPLIT = 0.1;
/** Quadratic air drag of the example quadcopter, N per (m/s)^2. */
const DRAG = 0.06;
/** Reaction torque per newton of thrust, m, and the moment of inertia about the vertical axis per kg, m^2, and yaw damping time, s. */
const REACTION_ARM = 0.015;
const YAW_INERTIA = 0.012;
const YAW_TIME = 1;

export type Move = 'level' | 'tilt' | 'yaw';

/** Total thrust of the four rotors: proportional to the square of the rotor speed. */
export const quadThrust = (rpm: number): number => STANDARD_GRAVITY * (rpm / HOVER_RPM) ** 2;
/** Upward part of the thrust. */
export const quadLift = (rpm: number, move: Move): number => quadThrust(rpm) * (move === 'tilt' ? Math.cos(TILT) : 1);
/** Rotor speed that carries the weight. */
export const hoverRpm = (mass: number, move: Move): number => HOVER_RPM * Math.sqrt(mass / (move === 'tilt' ? Math.cos(TILT) : 1));

export interface Flight { height: number; along: number; climb: number; ahead: number; heading: number }

export const START_HEIGHT = 5;
export const TOP = 10;

/** Flight from rest at START_HEIGHT after `time` s; the picture ends at the ground and at TOP. */
export function fly(mass: number, rpm: number, move: Move, time: number): Flight {
  const thrust = quadThrust(rpm);
  const push = move === 'tilt' ? thrust * Math.sin(TILT) : 0;
  const net = quadLift(rpm, move) - mass * STANDARD_GRAVITY;
  let [height, along, climb, ahead] = [START_HEIGHT, 0, 0, 0];
  const steps = Math.ceil(time / 0.005);
  for (let i = 0; i < steps; i += 1) {
    const dt = time / steps;
    const speed = Math.hypot(climb, ahead);
    climb += ((net - DRAG * speed * climb) / mass) * dt;
    ahead += ((push - DRAG * speed * ahead) / mass) * dt;
    height += climb * dt;
    along += ahead * dt;
    if (height <= 0) { height = 0; climb = 0; ahead = 0; break; }
    if (height >= TOP) { height = TOP; climb = 0; }
  }
  const turn = move === 'yaw' ? (REACTION_ARM * thrust * YAW_SPLIT) / (YAW_INERTIA * mass) : 0;
  return { height, along, climb, ahead, heading: turn * YAW_TIME * (time - YAW_TIME * (1 - Math.exp(-time / YAW_TIME))) };
}

// --- Menengah: hover power and flight time ---

/** Power in the air divided by electric power from the battery (rotor, motor and electronics together; example). */
export const HOVER_EFFICIENCY = 0.5;
/** Energy per kg of battery, Wh/kg (example), and the part that is used before landing. */
export const BATTERY_WH = 160;
export const USABLE = 0.8;

export const diskArea = (radius: number, count: number): number => count * Math.PI * radius * radius;
export const downwash = (thrust: number, area: number): number => Math.sqrt(thrust / (2 * SEA_LEVEL_DENSITY * area));
export const idealPower = (thrust: number, area: number): number => thrust * downwash(thrust, area);

export function hover(body: number, battery: number, radius: number) {
  const mass = body + battery;
  const thrust = mass * STANDARD_GRAVITY;
  const area = diskArea(radius, 4);
  const ideal = idealPower(thrust, area);
  const power = ideal / HOVER_EFFICIENCY;
  return { mass, thrust, area, ideal, power, air: downwash(thrust, area), minutes: ((battery * BATTERY_WH * USABLE) / power) * 60 };
}

/** Battery mass with the longest hover: m / (body + m)^1.5 is largest at m = 2 body. */
export const bestBattery = (body: number): number => 2 * body;

// --- Lanjut: main rotor torque and the tail rotor of a single-rotor helicopter ---

/** Ideal power divided by real power of a helicopter rotor, blade tip speed (m/s), tail rotor radius (m): example values. */
export const ROTOR_EFFICIENCY = 0.75;
export const TIP_SPEED = 210;
export const TAIL_RADIUS = 0.9;
/** The tail rotor sits this far beyond the main blade tips, m. */
export const TAIL_GAP = 1.2;
/** Radius of gyration about the mast, m, and yaw damping time, s (examples). */
const GYRATION = 1.7;
const TURN_TIME = 2.5;

export function helicopter(mass: number, radius: number, tail: number) {
  const thrust = mass * STANDARD_GRAVITY;
  const power = idealPower(thrust, diskArea(radius, 1)) / ROTOR_EFFICIENCY;
  const spin = TIP_SPEED / radius;
  const torque = power / spin;
  const arm = radius + TAIL_GAP;
  const net = torque - tail * arm; // positive: the body turns against the main rotor
  const tailPower = (force: number) => idealPower(force, diskArea(TAIL_RADIUS, 1)) / ROTOR_EFFICIENCY;
  const needed = torque / arm;
  return { thrust, power, spin, torque, arm, net, needed, tailPower: tailPower(tail), neededPower: tailPower(needed), turn: net / (mass * GYRATION * GYRATION) };
}

/** Angle turned from rest after `time` s with constant net torque and damping proportional to the turning rate. */
export const turned = (turn: number, time: number): number => turn * TURN_TIME * (time - TURN_TIME * (1 - Math.exp(-time / TURN_TIME)));
export const turnRate = (turn: number, time: number): number => turn * TURN_TIME * (1 - Math.exp(-time / TURN_TIME));
