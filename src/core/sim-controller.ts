// Connects the manifest, the active scene and the clock. No DOM access.
//
// Scene contract (see Scene in types.ts):
//   update(values): Readout   apply new slider values and restart the simulation state
//   tick(dt): Readout         advance by dt seconds while the clock runs
//   reset(): void             return to the start state with the current values
//   destroy(): void           remove everything the scene added
//   seek(fraction): Readout   optional: jump to a fraction (0..1) of the scene's timeline
//   startStory(): Readout     optional: start the guided story from the beginning
// A readout with done === true pauses the clock. `progress` (0..1) moves the time scrubber.
// For a level with `animated: false` the clock does not tick the scene: it moves one slider (core/sweep.ts) and calls update().
// A readout from startStory() with autoplay === false leaves the clock stopped.
import { isLevel } from './levels';
import { normalizeValue } from './normalize-value';
import type { Clock } from './sim-clock';
import { createSweep, playedSlider, type Sweep } from './sweep';
import type { Level, ModuleManifest, Readout, Scene, Slider, SliderValue, SliderValues } from './types';

export interface ControllerOptions {
  manifest: ModuleManifest;
  /** Creates the scene of a level (loads its module and calls createScene). */
  mountScene: (level: Level) => Promise<Scene>;
  clock: Clock;
  onReadout?: (readout: Readout) => void;
  /** Called when the playback itself moved a slider. */
  onValues?: (values: SliderValues) => void;
  onLevelChange?: (level: Level, sliders: Slider[], values: SliderValues) => void;
}

export interface Controller {
  setLevel(next: Level): Promise<void>;
  setValue(id: string, raw: string | number): void;
  tick(dt: number): void;
  run(): void;
  pause(): void;
  reset(): void;
  setSpeed(multiplier: number): void;
  seek(fraction: number): void;
  startStory(): void;
  /** Stops the clock and removes the scene. The controller must not be used afterwards. */
  destroy(): void;
  readonly speed: number;
  readonly values: SliderValues;
  readonly level: Level | null;
}

export function createController({ manifest, mountScene, clock, onReadout, onValues, onLevelChange }: ControllerOptions): Controller {
  let level: Level | null = null;
  let scene: Scene | null = null;
  let sliders: Slider[] = [];
  let values: SliderValues = {};
  let token = 0;
  let finished = false; // the scene's last readout said done
  let played: Slider | undefined; // the slider Mulai moves, for a level without a motion of its own
  let sweep: Sweep | null = null; // running or paused
  let speed = 1; // playback speed multiplier applied to every dt passed to the scene

  function emit(readout: Readout | undefined): void {
    if (!readout) return;
    if (played) readout = { ...readout, done: false }; // only the end of the sweep stops the clock
    finished = Boolean(readout.done);
    // Pause first so listeners already see the clock stopped when a scene finishes.
    if (readout.done) clock.pause();
    if (onReadout) onReadout(readout);
  }

  async function setLevel(next: Level): Promise<void> {
    if (!isLevel(next) || !manifest.levels[next]) throw new RangeError(`Unknown level: ${next}`);
    const mine = ++token;
    clock.pause();
    if (scene) scene.destroy();
    scene = null;

    const config = manifest.levels[next];
    level = next;
    speed = 1;
    played = playedSlider(config);
    sweep = null;
    sliders = config.sliders;
    values = Object.fromEntries(sliders.map((s) => [s.id, s.default]));
    if (onLevelChange) onLevelChange(next, sliders, { ...values });

    const mounted = await mountScene(next);
    if (mine !== token) {
      mounted.destroy();
      return;
    }
    scene = mounted;
    emit(scene.update({ ...values }));
  }

  function setValue(id: string, raw: string | number): void {
    const slider = sliders.find((s) => s.id === id);
    if (!slider) return;
    const previous = values[id];
    if (slider.kind === 'choice') {
      const option = slider.options.find((o) => String(o.value) === String(raw));
      values[id] = option ? option.value : (values[id] as string);
    } else {
      values[id] = normalizeValue(raw, slider, values[id] as number);
    }
    if (values[id] !== previous && sweep?.id === id) {
      // The learner takes over the slider that was moving.
      clock.pause();
      sweep = null;
    }
    if (scene && values[id] !== previous) emit(scene.update({ ...values }));
  }

  function showValue(id: string, value: SliderValue): void {
    if (!scene || values[id] === value) return;
    values = { ...values, [id]: value };
    onValues?.({ ...values });
    emit(scene.update({ ...values }));
  }

  function tick(dt: number): void {
    if (sweep) {
      const { id } = sweep;
      const { value, done } = sweep.step(dt * speed);
      if (done) {
        clock.pause();
        sweep = null;
      }
      showValue(id, value);
      // Tell the page that the clock stopped even when the last step did not change the value.
      if (done && scene) emit(scene.update({ ...values }));
      return;
    }
    if (scene) emit(scene.tick(dt * speed));
  }

  function setSpeed(multiplier: number): void {
    if (Number.isFinite(multiplier) && multiplier > 0) speed = multiplier;
  }

  /** Moves the scene to a fraction (0..1) of its timeline. Pauses first. Needs scene.seek. */
  function seek(fraction: number): void {
    if (!scene || typeof scene.seek !== 'function') return;
    clock.pause();
    const f = Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : 0;
    emit(scene.seek(f));
  }

  /** Starts the scene's guided story from the beginning. Needs scene.startStory. */
  function startStory(): void {
    if (!scene || typeof scene.startStory !== 'function') return;
    clock.pause();
    const readout = scene.startStory();
    emit(readout);
    // A scene can ask not to autoplay (for example with prefers-reduced-motion).
    if (readout && readout.autoplay === false) return;
    clock.start();
  }

  function run(): void {
    if (!scene) return;
    if (played) {
      sweep ??= createSweep(played, values[played.id]);
      clock.start();
      return;
    }
    // After a run has ended, Mulai plays it again from the start instead of doing nothing.
    if (finished) {
      scene.reset();
      emit(scene.update({ ...values }));
    }
    clock.start();
  }

  function pause(): void {
    clock.pause();
  }

  function reset(): void {
    clock.pause();
    if (!scene) return;
    if (sweep) {
      const { id, start } = sweep;
      sweep = null;
      showValue(id, start);
    }
    scene.reset();
    emit(scene.update({ ...values }));
  }

  function destroy(): void {
    token += 1; // any scene still loading is destroyed when it arrives
    clock.pause();
    if (scene) scene.destroy();
    scene = null;
  }

  return {
    setLevel,
    setValue,
    tick,
    run,
    pause,
    reset,
    setSpeed,
    seek,
    startStory,
    destroy,
    get speed() {
      return speed;
    },
    get values() {
      return { ...values };
    },
    get level() {
      return level;
    },
  };
}
