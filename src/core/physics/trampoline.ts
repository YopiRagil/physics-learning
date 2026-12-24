// Trampoline bounces, a swing that is pushed, and a swing that the rider pumps. SI units, angles in radians.
import { STANDARD_GRAVITY as g } from './constants';

// ---------- trampoline: free flight, then a linear spring with a damper while the feet touch the mat

/** Effective stiffness of mat and springs together, N/m (example value). */
export const MAT_STIFFNESS = 5000;

export interface BounceState {
  /** Height of the feet above the flat mat; negative while the mat sags, m. */
  y: number;
  /** Upward velocity, m/s. */
  speed: number;
}

/** Deepest sag without losses: ½ k x² = m g (h + x). */
export function deepestSag(mass: number, height: number, stiffness = MAT_STIFFNESS): number {
  const rest = (mass * g) / stiffness;
  return rest + Math.sqrt(rest * rest + 2 * rest * height);
}

const CONTACT_STEP = 0.002; // s

/** One contact with the mat: states every CONTACT_STEP, from touching at `speed` downward until the feet leave. */
function contact(mass: number, speed: number, damping: number, stiffness: number): BounceState[] {
  const list: BounceState[] = [{ y: 0, speed: -speed }];
  const pull = (y: number, v: number) => -g - (stiffness * y + damping * v) / mass;
  let y = 0;
  let v = -speed;
  for (let i = 0; i < 2000; i += 1) {
    const dt = CONTACT_STEP;
    const a1 = pull(y, v);
    const a2 = pull(y + (v * dt) / 2, v + (a1 * dt) / 2);
    const a3 = pull(y + ((v + (a1 * dt) / 2) * dt) / 2, v + (a2 * dt) / 2);
    const a4 = pull(y + (v + (a2 * dt) / 2) * dt, v + a3 * dt);
    const nextY = y + v * dt + ((a1 + a2 + a3) * dt * dt) / 6;
    const nextV = v + ((a1 + 2 * a2 + 2 * a3 + a4) * dt) / 6;
    if (nextY >= 0 && nextV > 0) {
      const part = -y / (nextY - y);
      list.push({ y: 0, speed: v + (nextV - v) * part });
      break;
    }
    y = nextY;
    v = nextV;
    list.push({ y, speed: v });
  }
  return list;
}

/** Contact whose damper takes away exactly the fraction `loss` of the energy m g h. */
function lossyContact(mass: number, height: number, loss: number, stiffness: number): BounceState[] {
  const speed = Math.sqrt(2 * g * height);
  if (loss <= 0) return contact(mass, speed, 0, stiffness);
  const wanted = speed * Math.sqrt(1 - loss);
  let low = 0;
  let high = 2 * Math.sqrt(stiffness * mass);
  for (let i = 0; i < 24; i += 1) {
    const middle = (low + high) / 2;
    if (contact(mass, speed, middle, stiffness).at(-1)!.speed > wanted) low = middle;
    else high = middle;
  }
  return contact(mass, speed, (low + high) / 2, stiffness);
}

/** Bounces after a fall from rest at `height`, sampled every `step` seconds for `span` seconds. */
export function bounceTrack(mass: number, height: number, loss: number, span: number, step: number, stiffness = MAT_STIFFNESS): BounceState[] {
  const list: BounceState[] = [];
  let start = -Math.sqrt((2 * height) / g); // the first flight begins at its top
  let h = height;
  while (list.length * step <= span + 1e-9) {
    const rise = Math.sqrt(2 * g * h);
    const flight = (2 * rise) / g;
    const touch = lossyContact(mass, h, loss, stiffness);
    const contactTime = (touch.length - 1) * CONTACT_STEP;
    for (let t = list.length * step; t < start + flight + contactTime && t <= span + 1e-9; t = list.length * step) {
      const s = t - start;
      if (s < flight) list.push({ y: Math.max(0, rise * s - (g * s * s) / 2), speed: rise - g * s });
      else {
        const at = (s - flight) / CONTACT_STEP;
        const i = Math.min(touch.length - 2, Math.floor(at));
        const part = at - i;
        list.push({ y: touch[i].y + (touch[i + 1].y - touch[i].y) * part, speed: touch[i].speed + (touch[i + 1].speed - touch[i].speed) * part });
      }
    }
    start += flight + contactTime;
    h *= 1 - loss;
  }
  return list;
}

// ---------- swing

/** Period of a small swing, s. */
export const swingPeriod = (length: number) => 2 * Math.PI * Math.sqrt(length / g);

/** Speed at the lowest point after swinging down from `angle`, m/s. */
export const lowestSpeed = (length: number, angle: number) => Math.sqrt(2 * g * length * (1 - Math.cos(angle)));

/** Pull of the ropes at the lowest point as a multiple of the weight: 1 + v² / (g L). */
export const ropePull = (angle: number) => 3 - 2 * Math.cos(angle);

/** Rate at which the pushed swing loses speed, 1/s (example value). */
export const SWING_DAMPING = 0.04;

/** Angle of a swing that starts at rest and gets the speed `kick` forward every `interval` seconds, sampled every `step`. */
export function pushedSwing(length: number, interval: number, kick: number, span: number, step: number): number[] {
  const list: number[] = [0];
  const pull = (a: number, w: number) => -(g / length) * Math.sin(a) - 2 * SWING_DAMPING * w;
  let angle = 0;
  let rate = kick / length;
  let pushes = 1;
  for (let i = 1; i * step <= span + 1e-9; i += 1) {
    let left = step;
    while (left > 1e-12) {
      const dt = Math.min(left, Math.max(0, pushes * interval - (i * step - left)));
      if (dt > 0) {
        const a1 = pull(angle, rate);
        const a2 = pull(angle + (rate * dt) / 2, rate + (a1 * dt) / 2);
        const a3 = pull(angle + ((rate + (a1 * dt) / 2) * dt) / 2, rate + (a2 * dt) / 2);
        const a4 = pull(angle + (rate + (a2 * dt) / 2) * dt, rate + a3 * dt);
        angle += rate * dt + ((a1 + a2 + a3) * dt * dt) / 6;
        rate += ((a1 + 2 * a2 + 2 * a3 + a4) * dt) / 6;
        left -= dt;
      }
      if (i * step - left >= pushes * interval - 1e-12) {
        rate += kick / length;
        pushes += 1;
      }
    }
    list.push(angle);
  }
  return list;
}

// ---------- pumping: the centre of mass moves between `length` (squatting) and `length - rise` (standing)

export type Pumping = 'right' | 'wrong' | 'none';

/** Factor on 1 − cos(angle) per half swing from pumping alone. */
export function pumpFactor(length: number, rise: number, pumping: Pumping): number {
  const ratio = (length / (length - rise)) ** 3;
  return pumping === 'right' ? ratio : pumping === 'wrong' ? 1 / ratio : 1;
}

/** Smallest rise of the centre of mass that beats a loss of the fraction `loss` per half swing, m. */
export const leastRise = (length: number, loss: number) => length * (1 - Math.cbrt(1 - loss));

/** Largest angle that the riders in this model allow themselves. */
export const LARGEST_ANGLE = (70 * Math.PI) / 180;

/** Angles at the turning points, one per half swing. */
export function turningAngles(length: number, rise: number, pumping: Pumping, loss: number, first: number, count: number): number[] {
  const factor = pumpFactor(length, rise, pumping) * (1 - loss);
  const list = [first];
  for (let i = 0; i < count; i += 1) list.push(Math.min(LARGEST_ANGLE, Math.acos(1 - factor * (1 - Math.cos(list[i])))));
  return list;
}

/** Time to swing from rest at `angle` to the lowest point, s (arithmetic-geometric mean, any angle below 180°). */
export function quarterTime(length: number, angle: number): number {
  let a = 1;
  let b = Math.cos(angle / 2);
  for (let i = 0; i < 6; i += 1) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return swingPeriod(length) / 4 / a;
}

/** Angle after `time` when released at rest from `angle`, for a time up to the quarter period. */
export function fallingAngle(length: number, angle: number, time: number): number {
  const steps = 60;
  const dt = time / steps;
  let a = angle;
  let w = 0;
  for (let i = 0; i < steps; i += 1) {
    const half = w - ((g / length) * Math.sin(a) * dt) / 2;
    a += half * dt;
    w = half - ((g / length) * Math.sin(a) * dt) / 2;
  }
  return a;
}
