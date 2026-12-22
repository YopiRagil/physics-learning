// Shared types for the simulation framework, the manifests and the scenes.

export type Level = 'dasar' | 'menengah' | 'lanjut';

export interface RangeSlider {
  id: string;
  label: string;
  kind: 'range';
  unit: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface ChoiceSlider {
  id: string;
  label: string;
  kind: 'choice';
  options: { value: string; label: string }[];
  default: string;
}

export type Slider = RangeSlider | ChoiceSlider;
export type SliderValue = number | string;
/** Current value of every slider of the active level, keyed by slider id. */
export type SliderValues = Record<string, SliderValue>;

/** One line of the readout under the stage. */
export interface ReadoutItem {
  label: string;
  value: string | number;
  unit?: string;
}

/**
 * What a scene returns from update(), tick() and seek(). formulaHtml is trusted HTML from our own scene code.
 * done pauses the clock; progress (0..1) moves the time scrubber; autoplay === false (from startStory) leaves the clock stopped.
 */
export interface Readout {
  formulaHtml: string;
  items: ReadoutItem[];
  note?: string;
  done?: boolean;
  progress?: number;
  autoplay?: boolean;
}

export interface SceneContext {
  reduceMotion: boolean;
  level: Level;
}

/**
 * Scene contract (see core/sim-controller.ts):
 *   update(values)  apply new slider values and restart the simulation state
 *   tick(dt)        advance by dt seconds while the clock runs
 *   reset()         return to the start state with the current values
 *   destroy()       remove everything the scene added
 *   seek(fraction)  optional: jump to a fraction (0..1) of the scene's timeline
 *   startStory()    optional: start the guided story from the beginning
 */
export interface Scene<V = any> {
  update(values: V): Readout;
  tick(dt: number): Readout;
  reset(): void;
  destroy(): void;
  seek?(fraction: number): Readout;
  startStory?(): Readout;
}

/** A scene file: exports createScene, which may be async (the projectile scene loads GSAP first). */
export interface SceneModule {
  createScene(host: HTMLElement, context: SceneContext): Scene | Promise<Scene>;
}

export interface LessonStep {
  text: string;
  /** Trusted HTML from our own manifests. */
  formula?: string;
}

export interface LessonSection {
  heading: string;
  body?: string[];
  /** Trusted HTML from our own manifests. */
  formulas?: string[];
  steps?: LessonStep[];
}

export interface LevelConfig {
  /** true only after a human physics reviewer checked the physics and the text. */
  reviewed: boolean;
  /** Loads the scene module of this level. */
  scene: () => Promise<SceneModule>;
  sliders: Slider[];
  explanation?: string[];
  lesson?: LessonSection[];
  tryThis: string[];
  /** false: the scene has no motion of its own, so Mulai moves a slider instead (see core/sweep.ts). */
  animated?: boolean;
  /** Only with animated: false. Id of the slider that Mulai moves; default: the first range slider. */
  play?: string;
  /** true shows the time scrubber, the speed choices and the story button. */
  timeline?: boolean;
}

export interface ModuleManifest {
  id: string;
  title: string;
  summary: string;
  levels: Record<Level, LevelConfig>;
}

/** Context announced to the assistant: which module, level and slider values are on screen. */
export interface PhysContext {
  moduleId: string;
  title: string;
  level: Level | null;
  values: { label: string; value: string | number; unit?: string }[];
}
