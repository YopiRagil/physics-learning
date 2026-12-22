// Timing of an electron jump that emits or absorbs one photon, repeated for as long as the scene is played. Shared by the energy
// diagrams of the quantum and the atom modules. The electron is on one level or on the other, never in between.
const CYCLE = 4; // s
const EMIT_AT = 1;
const ABSORB_AT = 2;
const PHOTON_TIME = 1.6; // s the photon is on its way
const FLASH = 0.6; // s

export interface JumpMoment {
  /** The electron already sits on the final level. */
  jumped: boolean;
  /** Way of the photon, 0 (start) to 1 (gone), or null while there is none. */
  photon: number | null;
  /** 1 at the jump, fading to 0. */
  flash: number;
  /** Jumps finished since the start, the current one included. */
  jumps: number;
}

export function jumpMoment(time: number, emission: boolean): JumpMoment {
  const t = time % CYCLE;
  const jumpAt = emission ? EMIT_AT : ABSORB_AT;
  const way = (t - (emission ? EMIT_AT : ABSORB_AT - PHOTON_TIME)) / PHOTON_TIME;
  const jumped = t >= jumpAt;
  return {
    jumped,
    photon: way >= 0 && way <= 1 ? way : null,
    flash: jumped ? Math.max(0, 1 - (t - jumpAt) / FLASH) : 0,
    jumps: Math.floor(time / CYCLE) + (jumped ? 1 : 0),
  };
}

/** Shift (px, negative is toward the atom) and opacity of a photon drawn at the outer end of its way of `length` px. */
export function photonShift(way: number, emission: boolean, length: number): { dx: number; opacity: number } {
  const out = emission ? way : 1 - way; // 0 at the atom, 1 at the outer end
  return { dx: (out - 1) * length, opacity: Math.min(1, 6 * way, 6 * (1 - way)) };
}
