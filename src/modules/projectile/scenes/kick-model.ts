// Types shared by the kick scene files (model data, playback plan and the view/readout inputs).
import type { impact } from '../../../core/physics/projectile';

/** Position (m) and velocity (m/s) of the ball at one instant (result of stateAt). */
export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Slider values of the kick scene. body and h0 are absent on the levels that do not show those sliders. */
export interface KickValues {
  body?: string;
  h0?: number;
  angle: number;
  speed: number;
}

/**
 * Everything the view and the readout need about one kick. The Lanjut-only fields (landing, thetaOpt, Ropt,
 * ghostPath) exist only when the level is 'lanjut'.
 */
export interface KickModel {
  v0: number;
  angle: number;
  g: number;
  h0: number;
  bodyName: string;
  vx: number;
  vy: number;
  /** Time of flight (s). */
  T: number;
  /** Maximum height above the ground (m). */
  H: number;
  /** Range (m). */
  R: number;
  /** The largest speed in the flight (at landing), m/s. */
  vMax: number;
  /** Interval (s) between stroboscopic marks. */
  interval: number;
  stateAt(t: number): BallState;
  showVectors: boolean;
  landing?: ReturnType<typeof impact>;
  thetaOpt?: number;
  Ropt?: number;
  /** Faint comparison path (meters) at the longest-range angle, as [x, y] points. */
  ghostPath?: [number, number][];
}

/** A KickModel that carries the Lanjut-only fields. */
export type LanjutKickModel = KickModel & {
  landing: ReturnType<typeof impact>;
  thetaOpt: number;
  Ropt: number;
};

/** Narrows a model to the Lanjut shape; throws if the Lanjut-only fields are missing. */
export function requireLanjut(model: KickModel): LanjutKickModel {
  if (model.landing === undefined || model.thetaOpt === undefined || model.Ropt === undefined) {
    throw new TypeError('The Lanjut readout needs landing, thetaOpt and Ropt in the model');
  }
  return model as LanjutKickModel; // the three fields were just checked
}

/** What the scene passes to the readout besides the model. */
export interface KickReadoutState {
  /** Physics time (s). */
  t: number;
  /** stateAt(t). */
  now: BallState;
  /** Short sentence for the note. */
  status: string;
  /** Position on the whole timeline, 0..1. */
  progress: number;
  done: boolean;
}
