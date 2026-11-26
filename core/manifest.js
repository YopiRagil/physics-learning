// Module manifest validation.
//
// Manifest shape:
// {
//   id, title, summary,
//   levels: {
//     dasar | menengah | lanjut: {
//       reviewed: boolean,          // true only after a human checked the physics and text
//       scene: string,              // scene module path, relative to the manifest file
//       sliders: Slider[],
//       explanation: string[],      // short paragraphs; optional when `lesson` is present
//       lesson?: { heading: string, body?: string[], formulas?: string[], steps?: { text: string, formula?: string }[] }[],
//                                   // detailed lesson sections; body, then formulas, then steps (text followed by its formula)
//       tryThis: string[],
//       animated?: boolean,         // false hides the Mulai/Ulang buttons (static scene)
//       timeline?: boolean,         // true shows the time scrubber, speed choices and story button
//     }
//   }
// }
// Slider = { id, label, kind: 'range', unit, min, max, step, default }
//        | { id, label, kind: 'choice', options: { value, label }[], default }
import { LEVELS, isLevel } from './levels.js';

function fail(path, message) {
  throw new Error(`Invalid manifest at ${path}: ${message}`);
}

function requireText(value, path) {
  if (typeof value !== 'string' || value.trim() === '') fail(path, 'must be a non-empty string');
}

function requireFiniteNumber(value, path) {
  if (typeof value !== 'number' || !Number.isFinite(value)) fail(path, 'must be a finite number');
}

function requireTextList(value, path) {
  if (!Array.isArray(value)) fail(path, 'must be an array of strings');
  value.forEach((item, i) => requireText(item, `${path}[${i}]`));
}

function validateSlider(slider, path) {
  if (!slider || typeof slider !== 'object') fail(path, 'must be an object');
  requireText(slider.id, `${path}.id`);
  requireText(slider.label, `${path}.label`);

  if (slider.kind === 'range') {
    if (typeof slider.unit !== 'string') fail(`${path}.unit`, 'must be a string');
    for (const key of ['min', 'max', 'step', 'default']) requireFiniteNumber(slider[key], `${path}.${key}`);
    if (slider.min >= slider.max) fail(`${path}.min`, 'must be smaller than max');
    if (slider.step <= 0) fail(`${path}.step`, 'must be greater than 0');
    if (slider.default < slider.min || slider.default > slider.max) {
      fail(`${path}.default`, `must be within [${slider.min}, ${slider.max}]`);
    }
  } else if (slider.kind === 'choice') {
    if (!Array.isArray(slider.options) || slider.options.length === 0) {
      fail(`${path}.options`, 'must be a non-empty array');
    }
    slider.options.forEach((option, i) => {
      requireText(option?.value, `${path}.options[${i}].value`);
      requireText(option?.label, `${path}.options[${i}].label`);
    });
    if (!slider.options.some((option) => option.value === slider.default)) {
      fail(`${path}.default`, 'must be one of the option values');
    }
  } else {
    fail(`${path}.kind`, "must be 'range' or 'choice'");
  }
}

function validateLesson(lesson, path) {
  if (!Array.isArray(lesson) || lesson.length === 0) fail(path, 'must be a non-empty array of sections');
  lesson.forEach((section, i) => {
    const where = `${path}[${i}]`;
    if (!section || typeof section !== 'object') fail(where, 'must be an object');
    requireText(section.heading, `${where}.heading`);
    if (section.body === undefined && section.steps === undefined) fail(where, 'needs body or steps');
    if (section.body !== undefined) requireTextList(section.body, `${where}.body`);
    if (section.formulas !== undefined) requireTextList(section.formulas, `${where}.formulas`);
    if (section.steps !== undefined) {
      if (!Array.isArray(section.steps) || section.steps.length === 0) fail(`${where}.steps`, 'must be a non-empty array');
      section.steps.forEach((step, j) => {
        requireText(step?.text, `${where}.steps[${j}].text`);
        if (step.formula !== undefined) requireText(step.formula, `${where}.steps[${j}].formula`);
      });
    }
  });
}

function validateLevel(config, path) {
  if (!config || typeof config !== 'object') fail(path, 'must be an object');
  if (typeof config.reviewed !== 'boolean') fail(`${path}.reviewed`, 'must be a boolean');
  requireText(config.scene, `${path}.scene`);
  if (config.animated !== undefined && typeof config.animated !== 'boolean') {
    fail(`${path}.animated`, 'must be a boolean when present (false hides the Mulai/Ulang buttons)');
  }
  if (config.timeline !== undefined && typeof config.timeline !== 'boolean') {
    fail(`${path}.timeline`, 'must be a boolean when present (true shows the time scrubber, speeds and story button)');
  }
  if (config.lesson !== undefined) validateLesson(config.lesson, `${path}.lesson`);
  if (config.explanation !== undefined) requireTextList(config.explanation, `${path}.explanation`);
  else if (config.lesson === undefined) fail(`${path}.explanation`, 'is required unless lesson is present');
  requireTextList(config.tryThis, `${path}.tryThis`);
  if (!Array.isArray(config.sliders)) fail(`${path}.sliders`, 'must be an array');
  const seen = new Set();
  config.sliders.forEach((slider, i) => {
    validateSlider(slider, `${path}.sliders[${i}]`);
    if (seen.has(slider.id)) fail(`${path}.sliders[${i}].id`, `duplicate slider id "${slider.id}"`);
    seen.add(slider.id);
  });
}

/** Returns the manifest unchanged, or throws an Error naming the offending field. */
export function validateManifest(manifest) {
  if (!manifest || typeof manifest !== 'object') fail('manifest', 'must be an object');
  requireText(manifest.id, 'id');
  requireText(manifest.title, 'title');
  requireText(manifest.summary, 'summary');
  if (!manifest.levels || typeof manifest.levels !== 'object') fail('levels', 'must be an object');

  for (const key of Object.keys(manifest.levels)) {
    if (!isLevel(key)) fail(`levels.${key}`, `unknown level, expected one of ${LEVELS.join(', ')}`);
  }
  for (const level of LEVELS) {
    if (!manifest.levels[level]) fail(`levels.${level}`, 'missing');
    validateLevel(manifest.levels[level], `levels.${level}`);
  }
  return manifest;
}
