// Fission reactor: generations of a chain reaction, slowing neutrons down, and the power after a change of the control rods.
// See docs/specs/2026-12-23-fission-design.md for the sources.
export const NEUTRONS = 2.4; // per fission of U-235

/** Multiplication factor of the example reactor with the rods this far in (0 to 100 %). */
export const factorOf = (rods: number) => 1.3 - 0.006 * rods;

export const MODERATORS = {
  hydrogen: { name: 'Hidrogen (air)', mass: 1, color: '#38bdf8' },
  deuterium: { name: 'Deuterium (air berat)', mass: 2, color: '#818cf8' },
  carbon: { name: 'Karbon (grafit)', mass: 12, color: '#94a3b8' },
  uranium: { name: 'Uranium', mass: 238, color: '#4ade80' },
} as const;
export type ModeratorKey = keyof typeof MODERATORS;
/** Average fall of the logarithm of the energy in one collision. */
export const decrement = (mass: number) => (mass === 1 ? 1 : 1 - ((mass - 1) ** 2 / (2 * mass)) * Math.log((mass + 1) / (mass - 1)));
export const THERMAL_EV = 0.025;
export const collisions = (mass: number, fromEv: number) => Math.log(fromEv / THERMAL_EV) / decrement(mass);
/** Largest share of its energy that a neutron loses in one hit. */
export const largestLoss = (mass: number) => (4 * mass) / (mass + 1) ** 2;

/** Delayed neutrons of U-235: decay constant (1/s) and share of all neutrons. */
const GROUPS: [number, number][] = [[0.0124, 0.000215], [0.0305, 0.001424], [0.111, 0.001274], [0.301, 0.002568], [1.14, 0.000748], [3.01, 0.000273]];
export const DELAYED = GROUPS.reduce((sum, [, share]) => sum + share, 0);
const GENERATION = 1e-4; // s

/**
 * Relative power each 0.1 s after the rods move: point kinetics with six delayed groups. `rod` is the reactivity of the rods and
 * `feedback` the reactivity lost when the fuel heats up by one full power, both as plain numbers; the fuel follows in 5 s.
 */
export function transient(rod: number, feedback: number, seconds: number, limit = 1000): number[] {
  const dt = 0.005;
  let power = 1;
  let warm = 0;
  const stored = GROUPS.map(([decay, share]) => share / (GENERATION * decay));
  const out = [1];
  for (let step = 1; step <= Math.round(seconds / dt); step += 1) {
    const reactivity = rod - feedback * warm;
    let gain = 1 / dt - (reactivity - DELAYED) / GENERATION;
    let source = power / dt;
    GROUPS.forEach(([decay, share], i) => {
      source += (decay * stored[i]) / (1 + decay * dt);
      gain -= (decay * dt * share) / GENERATION / (1 + decay * dt);
    });
    power = Math.min(limit, source / gain);
    if (gain <= 0) power = limit;
    GROUPS.forEach(([decay, share], i) => {
      stored[i] = (stored[i] + (dt * share * power) / GENERATION) / (1 + decay * dt);
    });
    warm += ((power - 1 - warm) * dt) / 5;
    if (step % Math.round(0.1 / dt) === 0) out.push(power);
  }
  return out;
}
/** Speed of a neutron with this energy (eV), m/s; far below the speed of light. */
export const neutronSpeed = (ev: number) => Math.sqrt((2 * ev * 1.602177e-19) / 1.674927e-27);
