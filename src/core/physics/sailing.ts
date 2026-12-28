// Sailing: forces on a sail, steady speed of an example keelboat, apparent wind, and the drag-angle ("beta") theorem.
// Angles in degrees on the outside, measured from the bow or from the direction the wind comes from. SI units.
// Sources and what is only an example: docs/specs/2026-12-28-sailing-design.md.
const RAD = Math.PI / 180;
const sin = (deg: number) => Math.sin(deg * RAD);
const cos = (deg: number) => Math.cos(deg * RAD);

export const AIR = 1.225; // kg/m^3
export const SEA = 1025; // kg/m^3
const G = 9.81; // m/s^2

/** Example keelboat, about 6.5 m long. Every number is an example, not data of one boat. */
export const BOAT = {
  mass: 1000, // kg
  sail: 15, // m^2
  water: 40, // N/(m/s)^2, water drag at low speed
  wave: 3.1, // m/s, speed around which wave drag grows steeply
  keel: 1, // m^2
  keelSlope: 4, // lift coefficient per rad
  windage: 0.15, // drag coefficient of hull and rig, based on the sail area
  arm: 3.5, // m, height of the sail force above the keel force
  metacentre: 1.1, // m, righting lever is this times sin(heel)
  boomIn: 12, // deg, closest the sail can be pulled in
  boomOut: 85, // deg
};
export const FILL = 5; // deg, below this the sail flaps
export const STALL = 20; // deg, angle of the largest lift

/** Example lift and drag coefficients of the sail for an angle between wind and sail, deg. */
export function sailCoefficients(attack: number): { lift: number; drag: number } {
  if (attack > 90) {
    // Wind from behind the sail's edge: the mirror image, with the lift pointing the other way.
    const mirrored = sailCoefficients(180 - attack);
    return { lift: -mirrored.lift, drag: mirrored.drag };
  }
  if (attack <= FILL) return { lift: 0, drag: 0.1 };
  if (attack <= STALL) {
    const lift = 1.5 * sin((90 * (attack - FILL)) / (STALL - FILL));
    return { lift, drag: 0.1 + 0.07 * lift * lift };
  }
  const past = Math.min(90, (90 * (attack - STALL)) / (90 - STALL));
  const lift = 1.5 * cos(past);
  return { lift, drag: 0.1 + 0.07 * lift * lift + 1.1 * sin(past) ** 2 };
}

/** Wind felt on board: speed and angle from the bow, for a true wind `wind` that comes from `course` deg off the bow. */
export function apparentWind(wind: number, course: number, speed: number): { speed: number; angle: number } {
  const ahead = wind * cos(course) + speed;
  const across = wind * sin(course);
  return { speed: Math.hypot(ahead, across), angle: Math.atan2(across, ahead) / RAD };
}

export interface Forces {
  apparent: { speed: number; angle: number };
  attack: number; // deg
  lift: number; // N
  drag: number; // N, sail, hull and rig in air
  thrust: number; // N, along the boat
  side: number; // N, to leeward
}

export function sailForces(wind: number, course: number, boom: number, speed: number, area = BOAT.sail): Forces {
  const apparent = apparentWind(wind, course, speed);
  const attack = apparent.angle - boom;
  const c = sailCoefficients(attack);
  const q = 0.5 * AIR * apparent.speed ** 2;
  const lift = q * area * c.lift;
  const drag = q * (area * c.drag + BOAT.sail * BOAT.windage);
  const [s, k] = [sin(apparent.angle), cos(apparent.angle)];
  return { apparent, attack, lift, drag, thrust: lift * s - drag * k, side: lift * k + drag * s };
}

export const waterDrag = (speed: number) => BOAT.water * speed * Math.abs(speed) * (1 + (speed / BOAT.wave) ** 4);

/** Speed at which the push of the wind equals the drag of the water, m/s; 0 when the boat makes no headway from rest. */
export function steadySpeed(wind: number, course: number, boom: number, area = BOAT.sail): number {
  const net = (v: number) => sailForces(wind, course, boom, v, area).thrust - waterDrag(v);
  if (net(0) <= 0) return 0;
  let low = 0;
  let high = 0.05;
  while (net(high) > 0 && high < 20) {
    low = high;
    high += 0.05;
  }
  for (let i = 0; i < 30; i += 1) {
    const mid = (low + high) / 2;
    if (net(mid) > 0) low = mid;
    else high = mid;
  }
  return low;
}

const trims = new Map<string, { boom: number; speed: number }>();
/** Best sail angle in whole degrees and the speed it gives. */
export function bestTrim(wind: number, course: number, area = BOAT.sail): { boom: number; speed: number } {
  const key = `${wind}/${course}/${area}`;
  let best = trims.get(key);
  if (!best) {
    best = { boom: BOAT.boomIn, speed: 0 };
    for (let boom = BOAT.boomIn; boom <= BOAT.boomOut; boom += 1) {
      const speed = steadySpeed(wind, course, boom, area);
      if (speed > best.speed + 1e-6) best = { boom, speed };
    }
    trims.set(key, best);
  }
  return best;
}

/** Heel in degrees where the righting moment m g GM sin(heel) equals the heeling moment F h cos(heel). */
export const heel = (side: number) => Math.atan((Math.abs(side) * BOAT.arm) / (BOAT.mass * G * BOAT.metacentre)) / RAD;

/** Leeway: small angle at which the keel must move through the water to carry the side force, deg. */
export const leeway = (side: number, speed: number) => (speed > 0.05 ? side / (0.5 * SEA * BOAT.keel * BOAT.keelSlope * speed ** 2) / RAD : NaN);

/** Speeds every `step` seconds from rest, m/s. */
export function startUp(wind: number, course: number, boom: number, area: number, seconds: number, step: number): number[] {
  const speeds = [0];
  for (let i = 0; i * step < seconds; i += 1) {
    const v = speeds[i];
    speeds.push(Math.max(0, v + ((sailForces(wind, course, boom, v, area).thrust - waterDrag(v)) / BOAT.mass) * step));
  }
  return speeds;
}

/** Zigzag to a mark straight upwind: time with `turns` tacks that each cost `loss` seconds. */
export const beatTime = (distance: number, course: number, speed: number, turns: number, loss: number) => (speed > 0 ? distance / (speed * cos(course)) + turns * loss : Infinity);

// --- Drag-angle theorem: apparent wind angle = sail drag angle + hull drag angle = beta, taken as constant. ---

/** Boat speed divided by wind speed on a course `course` deg from the wind; 0 closer to the wind than beta. */
export const speedRatio = (course: number, beta: number) => Math.max(0, sin(course - beta) / sin(beta));
export const upwindRatio = (course: number, beta: number) => speedRatio(course, beta) * cos(course);
export const bestUpwind = (beta: number) => ({ course: 45 + beta / 2, ratio: (1 - sin(beta)) / (2 * sin(beta)) });
export const bestDownwind = (beta: number) => ({ course: 135 + beta / 2, ratio: (1 + sin(beta)) / (2 * sin(beta)) });
export const topSpeed = (beta: number) => ({ course: 90 + beta, ratio: 1 / sin(beta) });
