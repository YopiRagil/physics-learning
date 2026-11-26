// Connects the manifest, the active scene and the clock. No DOM access.
//
// Scene contract:
//   update(values): Readout   apply new slider values and restart the simulation state
//   tick(dt): Readout         advance by dt seconds while the clock runs
//   reset(): void             return to the start state with the current values
//   destroy(): void           remove everything the scene added
// Readout = { formulaHtml, items: {label, value, unit}[], note?, done? }
// A readout with done === true pauses the clock.
import { isLevel } from './levels.js';
import { normalizeValue } from './components/normalize-value.js';

export function createController({ manifest, mountScene, clock, onReadout, onLevelChange }) {
  let level = null;
  let scene = null;
  let sliders = [];
  let values = {};
  let token = 0;
  let finished = false; // the scene's last readout said done

  function emit(readout) {
    if (!readout) return;
    finished = Boolean(readout.done);
    // Pause first so listeners already see the clock stopped when a scene finishes.
    if (readout.done) clock.pause();
    if (onReadout) onReadout(readout);
  }

  async function setLevel(next) {
    if (!isLevel(next) || !manifest.levels[next]) throw new RangeError(`Unknown level: ${next}`);
    const mine = ++token;
    clock.pause();
    if (scene) scene.destroy();
    scene = null;

    const config = manifest.levels[next];
    level = next;
    sliders = config.sliders;
    values = Object.fromEntries(sliders.map((s) => [s.id, s.default]));
    if (onLevelChange) onLevelChange(level, sliders, { ...values });

    const mounted = await mountScene(next, config.scene);
    if (mine !== token) {
      mounted.destroy();
      return;
    }
    scene = mounted;
    emit(scene.update({ ...values }));
  }

  function setValue(id, raw) {
    const slider = sliders.find((s) => s.id === id);
    if (!slider) return;
    const previous = values[id];
    if (slider.kind === 'choice') {
      const option = slider.options.find((o) => String(o.value) === String(raw));
      values[id] = option ? option.value : values[id];
    } else {
      values[id] = normalizeValue(raw, slider, values[id]);
    }
    if (scene && values[id] !== previous) emit(scene.update({ ...values }));
  }

  function tick(dt) {
    if (scene) emit(scene.tick(dt));
  }

  function run() {
    if (!scene) return;
    // After a run has ended, Mulai plays it again from the start instead of doing nothing.
    if (finished) {
      scene.reset();
      emit(scene.update({ ...values }));
    }
    clock.start();
  }

  function pause() {
    clock.pause();
  }

  function reset() {
    clock.pause();
    if (!scene) return;
    scene.reset();
    emit(scene.update({ ...values }));
  }

  return {
    setLevel,
    setValue,
    tick,
    run,
    pause,
    reset,
    get values() {
      return { ...values };
    },
    get level() {
      return level;
    },
  };
}
