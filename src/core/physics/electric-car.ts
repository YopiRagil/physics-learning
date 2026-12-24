// Electric car: energy of one start and stop with regenerative braking, energy use at a constant speed, and an acceleration run with
// a motor that is limited first by torque and then by power. Pure functions, SI units unless a name says otherwise.
// Sources: https://en.wikipedia.org/wiki/Rolling_resistance (F = C_rr N; ordinary car tires on concrete 0.010 to 0.015),
// https://en.wikipedia.org/wiki/Automobile_drag_coefficient (modern cars 0.25 to 0.3), https://en.wikipedia.org/wiki/Electric_car (over
// 77% of the electrical energy reaches the wheels), https://en.wikipedia.org/wiki/Regenerative_braking (around half of the braking energy).
// The car itself is an example, not a real model.
import { drag, SEA_LEVEL_DENSITY } from './aerodynamics';
import { STANDARD_GRAVITY } from './constants';

/** Example car. */
export const CAR = {
  mass: 1600, // kg
  dragCoefficient: 0.27,
  area: 2.2, // m², frontal
  rolling: 0.01,
  /** Share of the battery energy that reaches the wheels; the way back is taken as equally good. */
  efficiency: 0.85,
  wheelRadius: 0.33, // m
  /** Share of the weight on the driven axle. */
  drivenShare: 0.55,
  /** Highest speed of the motor, rad/s (16,000 rpm). */
  motorLimit: (16000 * 2 * Math.PI) / 60,
} as const;

export const JOULE_PER_KWH = 3.6e6;

/** Acceleration while starting and braking in the start-stop trip, m/s². */
export const TRIP_ACCELERATION = 2;
/** Time at constant speed in that trip, s. */
export const TRIP_CRUISE = 3;

export interface Stop {
  /** Kinetic energy at the top speed, J. */
  kinetic: number;
  /** Taken from the battery while speeding up, J. */
  taken: number;
  /** Back in the battery after braking, J. */
  returned: number;
  /** Heat in the drive while speeding up, J. */
  driveLoss: number;
  /** Heat while braking, J. */
  brakeLoss: number;
  net: number;
}

/** One start and stop; `share` (0 to 1) of the kinetic energy returns to the battery. Air and rolling resistance are left out. */
export function startStop(mass: number, speed: number, share: number): Stop {
  const kinetic = 0.5 * mass * speed * speed;
  const taken = kinetic / CAR.efficiency;
  const returned = share * kinetic;
  return { kinetic, taken, returned, driveLoss: taken - kinetic, brakeLoss: kinetic - returned, net: taken - returned };
}

export type Phase = 'start' | 'cruise' | 'brake' | 'stopped';

/** The trip at time t: speed (m/s), distance (m), kinetic energy and net battery energy used so far (J). */
export function tripAt(mass: number, topSpeed: number, share: number, t: number) {
  const ramp = topSpeed / TRIP_ACCELERATION;
  const total = 2 * ramp + TRIP_CRUISE;
  const all = startStop(mass, topSpeed, share);
  const left = Math.max(0, total - t);
  const phase: Phase = t < ramp ? 'start' : t < ramp + TRIP_CRUISE ? 'cruise' : left > 0 ? 'brake' : 'stopped';
  const speed = phase === 'start' ? TRIP_ACCELERATION * t : phase === 'cruise' ? topSpeed : TRIP_ACCELERATION * left;
  const rampWay = 0.5 * topSpeed * ramp;
  const distance = phase === 'start' ? 0.5 * speed * t : phase === 'cruise' ? rampWay + topSpeed * (t - ramp) : 2 * rampWay + topSpeed * TRIP_CRUISE - 0.5 * speed * left;
  const kinetic = 0.5 * mass * speed * speed;
  const used = phase === 'start' ? kinetic / CAR.efficiency : phase === 'cruise' ? all.taken : all.taken - share * (all.kinetic - kinetic);
  return { phase, speed, distance, kinetic, used, total };
}

/** Resisting forces at a constant speed on a slope (rise over run), N. A descent gives a negative slope force. */
export function resistance(mass: number, speed: number, slope: number) {
  const angle = Math.atan(slope);
  const air = drag(SEA_LEVEL_DENSITY, speed, CAR.dragCoefficient, CAR.area);
  const tyres = CAR.rolling * mass * STANDARD_GRAVITY * Math.cos(angle);
  const hill = mass * STANDARD_GRAVITY * Math.sin(angle);
  return { air, tyres, hill, total: air + tyres + hill };
}

/** Battery power for each use at a constant speed, W; negative means it charges the battery. */
export function batteryPower(speed: number, slope: number, cabin: number) {
  const force = resistance(CAR.mass, speed, slope);
  // energy flows out through the drive, or back in through it on a steep descent
  const factor = (force.total >= 0 ? 1 / CAR.efficiency : CAR.efficiency) * speed;
  const [air, tyres, hill] = [force.air * factor, force.tyres * factor, force.hill * factor];
  return { air, tyres, hill, cabin, total: air + tyres + hill + cabin };
}

/** Energy use in kWh per 100 km. */
export function usePer100Km(speed: number, slope: number, cabin: number): number {
  return (batteryPower(speed, slope, cabin).total / speed) * (1e5 / JOULE_PER_KWH);
}

/** Range in km for a battery in kWh; null when the battery does not empty. */
export function rangeKm(capacity: number, use: number): number | null {
  return use > 0 ? (100 * capacity) / use : null;
}

/** Speed (m/s, between 5 and 36) with the lowest use, by a fine search. */
export function thriftySpeed(slope: number, cabin: number): number {
  let best = 5;
  for (let v = 5; v <= 36; v += 0.05) if (usePer100Km(v, slope, cabin) < usePer100Km(best, slope, cabin)) best = v;
  return best;
}

export interface Drive {
  torque: number; // N m, largest of the motor
  power: number; // W, largest of the motor
  gear: number; // motor turns per wheel turn
  grip: number; // friction coefficient of the road
}

export type Limit = 'grip' | 'torque' | 'power' | 'revs';

/** Speed of the car where the motor changes from the torque limit to the power limit, m/s. */
export function baseSpeed(drive: Drive): number {
  return ((drive.power / drive.torque) * CAR.wheelRadius) / drive.gear;
}

/** Speed of the car at the highest motor speed, m/s. */
export function revSpeed(gear: number): number {
  return (CAR.motorLimit * CAR.wheelRadius) / gear;
}

/** Largest push of the driven wheels at a speed, N, and what limits it. Losses in the gears are left out. */
export function push(drive: Drive, speed: number): { force: number; motor: number; limit: Limit } {
  if (speed > revSpeed(drive.gear)) return { force: 0, motor: 0, limit: 'revs' };
  const base = baseSpeed(drive);
  const motor = speed <= base ? (drive.torque * drive.gear) / CAR.wheelRadius : drive.power / speed;
  const grip = drive.grip * CAR.drivenShare * CAR.mass * STANDARD_GRAVITY;
  if (motor > grip) return { force: grip, motor, limit: 'grip' };
  return { force: motor, motor, limit: speed <= base ? 'torque' : 'power' };
}

export interface RunPoint {
  t: number;
  v: number;
  x: number;
}

/** Full-power run from rest to `target` m/s on a flat road, small steps (midpoint method). Every point is one step. */
export function accelerate(drive: Drive, target: number, step = 0.01, longest = 120): RunPoint[] {
  const rate = (v: number) => (push(drive, v).force - resistance(CAR.mass, v, 0).total) / CAR.mass;
  const list: RunPoint[] = [{ t: 0, v: 0, x: 0 }];
  let [t, v, x] = [0, 0, 0];
  while (v < target && t < longest) {
    const middle = v + (rate(v) * step) / 2;
    v += rate(middle) * step;
    x += middle * step;
    t += step;
    list.push({ t, v, x });
  }
  return list;
}
