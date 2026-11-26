// <phys-sim-page manifest-src="./manifest.js">: the shared simulation page (layout A).
// Stage on the left, sliders on the right, live formula below, level switch on top.
// Wires the manifest, the controller, the clock and the other components together.
import './phys-slider.js';
import './phys-formula.js';
import './phys-level-switch.js';
import './phys-stage.js';
import { createClock } from '../sim-clock.js';
import { createController } from '../sim-controller.js';
import { validateManifest } from '../manifest.js';
import { isLevel } from '../levels.js';

const STYLE = `
:host { display: block; max-width: 72rem; margin-inline: auto; padding: var(--space-4); color: var(--c-text); }
header { display: grid; gap: var(--space-2); justify-items: start; margin-bottom: var(--space-5); }
h1 { margin: 0; font-size: var(--fs-xl); }
#summary { margin: 0; color: var(--c-muted); }
.back { color: var(--c-accent); font-size: var(--fs-sm); }
.grid {
  display: grid; gap: var(--space-4);
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  grid-template-areas: "stage controls" "formula formula" "learn learn";
}
.stage { grid-area: stage; }
.controls { grid-area: controls; }
.formula { grid-area: formula; }
.learn { grid-area: learn; }
.panel { background: var(--c-surface); border: 1px solid var(--c-border); border-radius: var(--radius-md); padding: var(--space-4); }
.controls #sliders > :first-child { margin-top: 0; }
.badge { margin: 0 0 var(--space-3); padding: var(--space-2) var(--space-3); font-size: var(--fs-sm);
  color: var(--c-warn); background: var(--c-warn-bg); border: 1px solid var(--c-warn); border-radius: var(--radius-sm); }
#host { position: relative; width: 100%; height: 100%; }
.learn h2 { margin-top: 0; font-size: var(--fs-lg); }
.learn h3 { font-size: var(--fs-md); }
.learn .lesson-heading { margin: var(--space-5) 0 var(--space-2); font-size: var(--fs-lg); }
.learn .lesson-heading:first-child { margin-top: 0; }
.lesson-formula { margin: var(--space-3) 0; padding: var(--space-3); text-align: center; font-size: var(--fs-lg);
  background: var(--c-bg); border: 1px solid var(--c-border); border-radius: var(--radius-sm); overflow-x: auto; }
#error { margin-bottom: var(--space-4); padding: var(--space-3) var(--space-4); color: var(--c-warn);
  background: var(--c-warn-bg); border: 1px solid var(--c-warn); border-radius: var(--radius-sm); }
@media (max-width: 719px) {
  .grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "stage" "controls" "formula" "learn"; }
}
`;

const TEMPLATE = `
<style>${STYLE}</style>
<div id="error" role="alert" hidden></div>
<header>
  <a class="back" href="../../">← Semua modul</a>
  <h1 id="title"></h1>
  <p id="summary"></p>
  <phys-level-switch id="levels" level="dasar"></phys-level-switch>
</header>
<div class="grid">
  <div class="stage"><phys-stage id="stage"><div id="host"></div></phys-stage></div>
  <aside class="panel controls" aria-label="Kontrol simulasi">
    <p id="badge" class="badge" hidden>Draf belum diperiksa oleh pemeriksa fisika</p>
    <div id="sliders"></div>
  </aside>
  <section class="formula" aria-label="Rumus"><phys-formula id="formula"></phys-formula></section>
  <section class="panel learn" aria-label="Penjelasan">
    <h2>Penjelasan</h2>
    <div id="explanation"></div>
    <h3>Coba ini</h3>
    <ol id="tryThis"></ol>
  </section>
</div>
`;

/** Builds the DOM for `lesson` sections. Formula lines are trusted HTML from our own manifests. */
function lessonNodes(sections) {
  const nodes = [];
  for (const section of sections) {
    const heading = document.createElement('h3');
    heading.className = 'lesson-heading';
    heading.textContent = section.heading;
    nodes.push(heading);
    const formulaLine = (html) => {
      const line = document.createElement('div');
      line.className = 'lesson-formula';
      line.innerHTML = html;
      return line;
    };
    for (const text of section.body ?? []) {
      nodes.push(Object.assign(document.createElement('p'), { textContent: text }));
    }
    for (const html of section.formulas ?? []) nodes.push(formulaLine(html));
    // Steps keep each sentence next to its own formula, in order (derivations).
    for (const step of section.steps ?? []) {
      nodes.push(Object.assign(document.createElement('p'), { textContent: step.text }));
      if (step.formula) nodes.push(formulaLine(step.formula));
    }
  }
  return nodes;
}

export class PhysSimPage extends HTMLElement {
  #cleanups = [];

  disconnectedCallback() {
    for (const cleanup of this.#cleanups) cleanup();
    this.#cleanups = [];
  }

  async connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE;
    try {
      await this.#start(root);
    } catch (error) {
      this.#showError(root, error);
    }
  }

  #showError(root, error) {
    console.error(error);
    const box = root.getElementById('error');
    box.hidden = false;
    box.textContent = `Modul tidak bisa dimuat. Coba muat ulang halaman. (${error.message})`;
  }

  async #start(root) {
    const $ = (id) => root.getElementById(id);
    const manifestUrl = new URL(this.getAttribute('manifest-src'), document.baseURI);
    const manifest = validateManifest((await import(manifestUrl.href)).default);

    document.title = `${manifest.title} · Physic`;
    $('title').textContent = manifest.title;
    $('summary').textContent = manifest.summary;

    const stage = $('stage');
    const host = $('host');
    const formula = $('formula');
    const levels = $('levels');
    const slidersBox = $('sliders');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sliderEls = new Map();

    let controller;
    let currentSliders = [];
    let lastContext = null;

    // Tells other parts of the page (the assistant) which module, level and slider values are shown.
    const announce = () => {
      const values = controller.values;
      lastContext = {
        moduleId: manifest.id,
        title: manifest.title,
        level: controller.level,
        values: currentSliders.map((slider) =>
          slider.kind === 'choice'
            ? { label: slider.label, value: slider.options.find((o) => o.value === values[slider.id])?.label ?? String(values[slider.id]) }
            : { label: slider.label, value: values[slider.id], unit: slider.unit },
        ),
      };
      this.dispatchEvent(new CustomEvent('phys-context', { bubbles: true, composed: true, detail: lastContext }));
    };
    // A widget that starts after this page can ask for the current context.
    const onContextRequest = () => {
      if (lastContext) this.dispatchEvent(new CustomEvent('phys-context', { bubbles: true, composed: true, detail: lastContext }));
    };
    document.addEventListener('phys-context-request', onContextRequest);
    this.#cleanups.push(() => document.removeEventListener('phys-context-request', onContextRequest));

    const clock = createClock({ onFrame: (dt) => controller.tick(dt) });
    const syncRunning = () => {
      stage.running = clock.running;
    };

    const mountScene = async (level, sceneUrl) => {
      const module = await import(new URL(sceneUrl, manifestUrl).href);
      return module.createScene(host, { reduceMotion, level });
    };

    controller = createController({
      manifest,
      mountScene,
      clock,
      onReadout: (readout) => {
        formula.readout = readout;
        if (typeof readout.progress === 'number') stage.progress = readout.progress;
        syncRunning();
      },
      onLevelChange: (level, sliders, values) => {
        const config = manifest.levels[level];
        currentSliders = sliders;
        levels.setAttribute('level', level);
        slidersBox.replaceChildren();
        sliderEls.clear();
        for (const slider of sliders) {
          const el = document.createElement('phys-slider');
          el.slider = slider;
          el.value = values[slider.id];
          sliderEls.set(slider.id, el);
          slidersBox.append(el);
        }
        stage.controls = config.animated !== false;
        stage.timeline = config.timeline === true;
        stage.story = config.timeline === true;
        stage.progress = 0;
        stage.resetSpeed();
        $('badge').hidden = config.reviewed === true;
        $('explanation').replaceChildren(
          ...(config.lesson ? lessonNodes(config.lesson) : []),
          ...(config.explanation ?? []).map((text) => Object.assign(document.createElement('p'), { textContent: text })),
        );
        $('tryThis').replaceChildren(
          ...config.tryThis.map((text) => Object.assign(document.createElement('li'), { textContent: text })),
        );
        formula.readout = null;
        syncRunning();
        announce();
      },
    });

    slidersBox.addEventListener('phys-change', (event) => {
      const { id, value } = event.detail;
      controller.setValue(id, value);
      // Write the normalized value back so junk input reverts and out-of-range input is clamped.
      sliderEls.get(id).value = controller.values[id];
      announce();
    });
    levels.addEventListener('phys-level', (event) => {
      const { level } = event.detail;
      controller.setLevel(level).catch((error) => this.#showError(root, error));
      // Keep the URL in step with the level so a link to the same #level still works and a reload stays put.
      // replaceState does not fire hashchange and adds no history entry.
      history.replaceState(null, '', `#${level}`);
    });
    stage.addEventListener('phys-run', () => {
      controller.run();
      syncRunning();
    });
    stage.addEventListener('phys-pause', () => {
      controller.pause();
      syncRunning();
    });
    stage.addEventListener('phys-reset', () => {
      controller.reset();
      syncRunning();
    });
    stage.addEventListener('phys-seek', (event) => {
      controller.seek(event.detail.fraction);
      syncRunning();
    });
    stage.addEventListener('phys-speed', (event) => controller.setSpeed(event.detail.speed));
    stage.addEventListener('phys-story', () => {
      controller.startStory();
      syncRunning();
    });

    // Links such as modules/projectile/#lanjut open that level; anything else keeps the default (Dasar).
    const levelFromHash = () => {
      const name = location.hash.replace(/^#/, '').toLowerCase();
      return isLevel(name) ? name : null;
    };
    const onHashChange = () => {
      const level = levelFromHash();
      if (level && level !== controller.level) {
        controller.setLevel(level).catch((error) => this.#showError(root, error));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    this.#cleanups.push(() => window.removeEventListener('hashchange', onHashChange));

    await controller.setLevel(levelFromHash() ?? 'dasar');
  }
}

customElements.define('phys-sim-page', PhysSimPage);
