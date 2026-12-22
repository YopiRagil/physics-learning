// Playback for levels without a motion of their own (`animated: false`): Mulai moves one slider by itself, so the picture and the
// numbers change exactly as they do when the learner drags it. A range goes from its current value up to the maximum, down to the
// minimum and back; a choice steps through its options once. Both end on the value they started from.
import { normalizeValue } from './normalize-value';
import type { LevelConfig, Slider, SliderValue } from './types';

const RANGE_SECONDS = 12;
const OPTION_SECONDS = 1.6;

export interface Sweep {
  readonly id: string;
  readonly start: SliderValue;
  /** Advances by dt seconds and returns the slider value to show. */
  step(dt: number): { value: SliderValue; done: boolean };
}

/** The slider that Mulai moves: the one named by `play`, else the first range slider, else the first slider. */
export function playedSlider(config: LevelConfig): Slider | undefined {
  if (config.animated !== false) return undefined;
  return config.sliders.find((s) => s.id === config.play) ?? config.sliders.find((s) => s.kind === 'range') ?? config.sliders[0];
}

export function createSweep(slider: Slider, start: SliderValue, seconds = RANGE_SECONDS): Sweep {
  let time = 0;
  if (slider.kind === 'choice') {
    const first = Math.max(0, slider.options.findIndex((option) => option.value === start));
    const count = slider.options.length;
    return {
      id: slider.id,
      start,
      step(dt) {
        time += dt;
        const moved = Math.floor(time / OPTION_SECONDS) + 1; // the first change comes at once, so Mulai visibly does something
        return moved >= count ? { value: start, done: time >= OPTION_SECONDS * (count - 1) } : { value: slider.options[(first + moved) % count].value, done: false };
      },
    };
  }
  const { min, max } = slider;
  const from = Number(start);
  const span = max - min;
  return {
    id: slider.id,
    start,
    step(dt) {
      time += dt;
      const travelled = (time / seconds) * 2 * span;
      if (travelled >= 2 * span) return { value: start, done: true };
      const up = max - from;
      const raw = travelled <= up ? from + travelled : travelled <= up + span ? max - (travelled - up) : min + (travelled - up - span);
      return { value: normalizeValue(raw, slider, from), done: false };
    },
  };
}
