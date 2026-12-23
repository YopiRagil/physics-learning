// Moving-coil loudspeaker: force on the coil, resonance of the cone, sound level and beam of a round piston. SI units.
// See docs/specs/2026-12-23-loudspeaker-design.md for the sources.
export const SOUND_SPEED = 343;
export const AIR_DENSITY = 1.2;

/** Example driver: wire length in the gap (m), cone area (m^2), coil resistance (ohm), friction (kg/s), moving mass (kg). */
export const DRIVER = { wire: 6, area: 0.0133, resistance: 6, friction: 1, mass: 0.012 };
/** Voltage that gives 1 W in 8 ohm, V. */
export const VOLTAGE = 2.83;

export const resonance = (mass: number, stiffness: number) => Math.sqrt(stiffness / mass) / (2 * Math.PI);
/** Electrical and total quality factor: how little the magnet, and everything together, damps the cone. */
export function quality(mass: number, stiffness: number, factor: number) {
  const root = Math.sqrt(stiffness * mass);
  const electric = (root * DRIVER.resistance) / factor ** 2;
  const mechanic = root / DRIVER.friction;
  return { electric, total: (electric * mechanic) / (electric + mechanic) };
}

/** Largest displacement (m) and its delay (rad) for a steady voltage; `factor` is B l in T m, voltage as amplitude. */
export function response(frequency: number, mass: number, stiffness: number, factor: number, voltage: number) {
  const w = 2 * Math.PI * frequency;
  const spring = stiffness - mass * w * w;
  const drag = w * (DRIVER.friction + factor ** 2 / DRIVER.resistance); // includes the voltage that the moving coil makes itself
  return { size: (factor * voltage) / DRIVER.resistance / Math.hypot(spring, drag), lag: Math.atan2(drag, spring) };
}

/** Sound level at 1 m in front of a small cone in a wall, dB re 20 uPa; `size` is the largest displacement. */
export function level(frequency: number, size: number, distance = 1): number {
  const acceleration = (2 * Math.PI * frequency) ** 2 * size;
  const pressure = (AIR_DENSITY * DRIVER.area * acceleration) / (2 * Math.PI * distance) / Math.SQRT2;
  return 20 * Math.log10(pressure / 20e-6);
}

/** Bessel function J1 from its integral; the trapezoid rule is exact to rounding for x well below the number of steps. */
export function besselJ1(x: number): number {
  const steps = 120;
  let sum = 0;
  for (let i = 0; i < steps; i += 1) {
    const a = (2 * Math.PI * i) / steps;
    sum += Math.cos(a - x * Math.sin(a));
  }
  return sum / steps;
}

/** Pressure at `angle` from straight ahead compared with straight ahead: |2 J1(ka sin) / (ka sin)|. */
export function directivity(diameter: number, frequency: number, angle: number): number {
  const x = ((Math.PI * diameter * frequency) / SOUND_SPEED) * Math.sin(angle);
  return x < 1e-6 ? 1 : Math.abs((2 * besselJ1(x)) / x);
}

/** First silent direction, rad; null when the cone is too small for one. */
export function firstNull(diameter: number, frequency: number): number | null {
  const s = (1.21967 * SOUND_SPEED) / (frequency * diameter);
  return s < 1 ? Math.asin(s) : null;
}
/** Angle at which the level is 6 dB lower (half the pressure), rad; null when it never drops that far. */
export function halfAngle(diameter: number, frequency: number): number | null {
  for (let a = 0; a <= 900; a += 1) if (directivity(diameter, frequency, (a * Math.PI) / 1800) < 0.5012) return (a * Math.PI) / 1800;
  return null;
}
