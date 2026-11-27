// Time helpers for the kick scene: the stroboscopic interval and the playback plan.

function requirePositive(value: unknown, name: string): asserts value is number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

const MIN_MARKS = 6;
const MAX_MARKS = 15;

/**
 * Interval (s) between stroboscopic marks for a flight of T seconds: 1, 2 or 5 x 10^k s,
 * chosen so that about 6 to 15 marks appear (closest to 10 when several fit).
 */
export function niceInterval(T: number): number {
  requirePositive(T, 'T');
  const centre = Math.floor(Math.log10(T / 10));
  let best: { interval: number; score: number } | null = null;
  for (let k = centre - 1; k <= centre + 1; k += 1) {
    for (const mantissa of [1, 2, 5]) {
      const interval = Number((mantissa * 10 ** k).toPrecision(12));
      const marks = Math.floor(T / interval);
      if (marks >= MIN_MARKS && marks <= MAX_MARKS) {
        const score = Math.abs(Math.log(marks / 10));
        if (!best || score < best.score) best = { interval, score };
      }
    }
  }
  if (!best) throw new Error(`No 1/2/5 interval gives ${MIN_MARKS}-${MAX_MARKS} marks for T = ${T}`);
  return best.interval;
}

/** Playback plan returned by playbackPlan. */
export interface PlaybackPlan {
  duration: number;
  factor: number;
}

const MIN_DURATION = 2;
const MAX_DURATION = 8;

/**
 * Playback plan: the flight of T physics seconds is played in `duration` seconds of real time,
 * T clamped to 2..8. `factor` = T / duration: above 1 the playback is sped up, below 1 it is slowed down.
 */
export function playbackPlan(T: number): PlaybackPlan {
  requirePositive(T, 'T');
  const duration = Math.min(MAX_DURATION, Math.max(MIN_DURATION, T));
  return { duration, factor: T / duration };
}
