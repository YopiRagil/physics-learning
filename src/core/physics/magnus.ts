/** Magnus effect: spinning ball, curved free kick and Flettner rotor. */
import { STANDARD_GRAVITY as G } from './constants';

export const AIR = 1.225; // kg/m³
export const BALL = { radius: 0.11, mass: 0.43, drag: 0.25 }; // football; the drag coefficient is an example
const AREA = Math.PI * BALL.radius ** 2;

/** Lift coefficient from the ratio of surface speed to ball speed; a common fit for sports balls. */
export const liftCoefficient = (ratio: number) => ratio / (2 * ratio + 1);

/** Side force in N on the football; speed in m/s, spin in turns per second. */
export function magnusForce(speed: number, spin: number) {
  const ratio = (2 * Math.PI * Math.abs(spin) * BALL.radius) / speed;
  const coefficient = liftCoefficient(ratio);
  return { ratio, coefficient, force: Math.sign(spin) * 0.5 * AIR * speed ** 2 * AREA * coefficient };
}

export interface Shot { t: number; x: number; y: number; z: number }

/** Flight in steps of 0.01 s: x to the goal, y up, z to the right. Angles in degrees; positive spin bends to the right. */
export function flight(speed: number, spin: number, rise: number, aim: number, far: number): Shot[] {
  const [a, b] = [(rise * Math.PI) / 180, (aim * Math.PI) / 180];
  let [vx, vy, vz] = [speed * Math.cos(a) * Math.cos(b), speed * Math.sin(a), speed * Math.cos(a) * Math.sin(b)];
  let [x, y, z] = [0, BALL.radius, 0];
  const path: Shot[] = [{ t: 0, x, y, z }];
  const dt = 0.001;
  for (let i = 1; i < 4000; i += 1) {
    const v = Math.hypot(vx, vy, vz);
    const flat = Math.hypot(vx, vz);
    const d = (0.5 * AIR * v * AREA * BALL.drag) / BALL.mass;
    const m = magnusForce(v, spin).force / BALL.mass;
    vx += (-d * vx - (m * vz) / flat) * dt;
    vz += (-d * vz + (m * vx) / flat) * dt;
    vy += (-d * vy - G) * dt;
    x += vx * dt; y += vy * dt; z += vz * dt;
    if (i % 10 === 0) path.push({ t: i * dt, x, y, z });
    if (x >= far || y < BALL.radius * 0.9) { path.push({ t: i * dt, x, y, z }); break; }
  }
  return path;
}

export const ROTOR = { height: 15, radius: 1.5, share: 0.4, drag: 1 }; // Buckau size; share of the ideal lift and drag are examples

/** One rotor: wind in m/s as felt on board, turns per minute, angle between bow and wind in degrees. Forces in N. */
export function rotor(wind: number, rpm: number, angle: number) {
  const skin = ((2 * Math.PI * rpm) / 60) * ROTOR.radius;
  const swirl = 2 * Math.PI * ROTOR.radius * skin; // circulation, m²/s
  const lift = ROTOR.share * AIR * wind * swirl * ROTOR.height;
  const drag = 0.5 * AIR * wind ** 2 * 2 * ROTOR.radius * ROTOR.height * ROTOR.drag;
  const a = (angle * Math.PI) / 180;
  return { skin, ratio: skin / wind, swirl, lift, drag, thrust: lift * Math.sin(a) - drag * Math.cos(a), side: lift * Math.cos(a) + drag * Math.sin(a) };
}
