// Power on its way to the wheels: a pair of gears, a friction clutch and a bevel differential. SI units.
// The toy car, the car and the clutch are labelled example data, not a real vehicle. See docs/specs/2026-12-28-drivetrain-design.md.

export const GRAVITY = 9.81; // m/s²
const TURN = 2 * Math.PI;
export const toRpm = (omega: number): number => (omega * 60) / TURN;
export const fromRpm = (rpm: number): number => (rpm * TURN) / 60;

/** Force along a road of the given grade (rise / run) that keeps a car at steady speed: weight component plus rolling resistance, N. */
export function roadForce(mass: number, grade: number, rolling: number): number {
  const angle = Math.atan(grade);
  return mass * GRAVITY * (Math.sin(angle) + rolling * Math.cos(angle));
}

// ---------------------------------------------------------------- Dasar: motor gear and wheel gear of a toy car (example data)
/** The motor keeps `turns` per second as long as it does not need more than `torque`. */
export const TOY = { mass: 2, wheel: 0.05, rolling: 0.02, torque: 0.1, turns: 5 };

export function gearPair(motorTeeth: number, wheelTeeth: number, grade: number) {
  const ratio = wheelTeeth / motorTeeth;
  const available = (TOY.torque * ratio) / TOY.wheel; // N at the road, lossless gears
  const needed = roadForce(TOY.mass, grade, TOY.rolling);
  const moves = available >= needed;
  const turns = moves ? TOY.turns / ratio : 0; // wheel, turns per second
  const speed = turns * TURN * TOY.wheel;
  return { ratio, available, needed, moves, turns, speed, power: needed * speed };
}

// ---------------------------------------------------------------- Menengah: friction clutch between an engine and a standing car
/** `gear` is the total ratio from clutch to wheels in first gear. */
export const CAR = { mass: 1000, wheel: 0.3, gear: 8, engineInertia: 0.2, start: fromRpm(2000), stall: fromRpm(600) };
export const CLUTCH = { friction: 0.3, radius: 0.1, faces: 2 };
/** The car as seen by the clutch shaft: m (r / i)², kg m². */
export const CAR_INERTIA = CAR.mass * (CAR.wheel / CAR.gear) ** 2;

/** T = mu N R n for a clutch with a uniform mean radius. */
export const clutchTorque = (force: number): number => CLUTCH.friction * force * CLUTCH.radius * CLUTCH.faces;

export interface ClutchState { engine: number; car: number; heat: number; carEnergy: number }

/**
 * The clutch slips with constant torque until both sides turn equally fast (`join`, Infinity if never). `held`: the driver keeps the
 * engine at its starting speed. Otherwise the engine gives the constant torque `gas`; it stalls when it falls below CAR.stall.
 * Road and rolling resistance are left out.
 */
export function clutch(force: number, gas: number, held: boolean) {
  const torque = clutchTorque(force);
  const carGain = torque / CAR_INERTIA;
  const engineGain = held ? 0 : (gas - torque) / CAR.engineInertia;
  const closing = carGain - engineGain;
  const join = closing > 0 ? CAR.start / closing : Infinity;
  const stall = engineGain < 0 ? (CAR.stall - CAR.start) / engineGain : Infinity;
  const stalls = stall < join;
  const together = held ? 0 : gas / (CAR.engineInertia + CAR_INERTIA);
  const at = (time: number): ClutchState => {
    const slip = Math.min(time, join, stall);
    const after = stalls ? 0 : Math.max(0, time - join);
    const car = carGain * slip + together * after;
    const engine = stalls && time >= stall ? 0 : CAR.start + engineGain * slip + together * after;
    return { engine, car, heat: torque * (CAR.start * slip - (closing * slip * slip) / 2), carEnergy: 0.5 * CAR_INERTIA * car * car };
  };
  /** Angles turned since the start, rad. */
  const angles = (time: number) => {
    const slip = Math.min(time, join, stall);
    const after = stalls ? 0 : Math.max(0, time - join);
    const v = carGain * slip;
    const shared = v * after + (together * after * after) / 2;
    return { engine: CAR.start * slip + (engineGain * slip * slip) / 2 + shared, car: (v * slip) / 2 + shared };
  };
  return { torque, join, stall, stalls, at, angles };
}

/** Road speed for a clutch-shaft speed, m/s. */
export const carSpeed = (omega: number): number => (omega / CAR.gear) * CAR.wheel;

// ---------------------------------------------------------------- Lanjut: bevel differential of the driven axle
export const AXLE = { track: 1.5, wheel: 0.3, speed: 3, load: 2500, dry: 0.8, mass: 1000, rolling: 0.015 };

/** Wheel speeds (rad/s) in a bend; `radius` is that of the middle of the axle. A locked axle turns both wheels at the mean speed. */
export function bend(radius: number, locked: boolean) {
  const ring = AXLE.speed / AXLE.wheel;
  const part = AXLE.track / 2 / radius;
  const paths = { inner: TURN * (radius - AXLE.track / 2), outer: TURN * (radius + AXLE.track / 2) };
  return { ring, inner: locked ? ring : ring * (1 - part), outer: locked ? ring : ring * (1 + part), paths, scrub: locked ? TURN * (AXLE.track / 2) : 0 };
}

/** One driven wheel on a slippery patch with friction `slippery`, the other on dry road. */
export function traction(slippery: number, grade: number, locked: boolean) {
  const weak = slippery * AXLE.load;
  const strong = AXLE.dry * AXLE.load;
  const needed = roadForce(AXLE.mass, grade, AXLE.rolling);
  const available = locked ? weak + strong : 2 * Math.min(weak, strong); // an open differential gives both wheels the same torque
  const moves = available >= needed;
  const ring = AXLE.speed / AXLE.wheel;
  const half = needed / 2;
  // force and speed of each wheel
  const force = moves
    ? { weak: Math.min(weak, half), strong: needed - Math.min(weak, half) }
    : { weak, strong: locked ? strong : Math.min(weak, strong) };
  const turn = moves || locked ? { weak: ring, strong: ring } : { weak: 2 * ring, strong: 0 };
  return { needed, available, moves, ring, force, turn };
}
