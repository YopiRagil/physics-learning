// <phys-stage>: frame for a scene (slot) plus Mulai/Jeda and Ulang buttons.
//   el.running  = boolean   switches the label between "Mulai" and "Jeda"
//   el.controls = boolean   false hides the Mulai/Ulang buttons (scenes that do not animate)
//   el.timeline = boolean   shows the time scrubber and the playback speed choices
//   el.story    = boolean   shows the "Putar cerita" button (only meaningful with timeline)
//   el.progress = 0..1      moves the scrubber to follow playback
//   el.resetSpeed()         puts the speed choice back on 1x
// Fires `phys-run`, `phys-pause`, `phys-reset`, `phys-story`,
// `phys-seek` (detail { fraction }) and `phys-speed` (detail { speed }).

const SPEEDS = [0.25, 0.5, 1, 2];
const SCRUB_STEPS = 1000;

const STYLE = `
:host { display: block; }
.frame { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: var(--c-stage);
  color: var(--c-stage-text); border-radius: var(--radius-md); }
::slotted(*) { width: 100%; height: 100%; }
.bar { display: flex; gap: var(--space-2); margin-top: var(--space-3); }
.bar[hidden], .timeline[hidden], .story[hidden] { display: none; }
.timeline { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); margin-top: var(--space-3); }
.timeline input[type="range"] { flex: 1 1 100%; margin: 0; accent-color: var(--c-accent); }
.speeds { display: inline-flex; gap: var(--space-1); }
button { padding: var(--space-2) var(--space-4); font: inherit; font-weight: 600;
  color: var(--c-text); background: var(--c-surface); border: 1px solid var(--c-border);
  border-radius: var(--radius-sm); cursor: pointer; }
button.primary { background: var(--c-accent); color: var(--c-accent-text); border-color: var(--c-accent); min-width: 6rem; }
.speeds button { padding: var(--space-1) var(--space-3); font-size: var(--fs-sm); }
.speeds button[aria-checked="true"] { background: var(--c-accent); color: var(--c-accent-text); border-color: var(--c-accent); }
.story { margin-left: auto; }
:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; }
`;

function formatSpeed(speed) {
  return `${String(speed).replace('.', ',')}×`;
}

export class PhysStage extends HTMLElement {
  #running = false;
  #play;
  #bar;
  #timeline;
  #scrubber;
  #storyButton;
  #speedButtons = [];

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = STYLE;
    const frame = document.createElement('div');
    frame.className = 'frame';
    frame.append(document.createElement('slot'));

    this.#play = document.createElement('button');
    this.#play.type = 'button';
    this.#play.className = 'primary';
    this.#play.textContent = 'Mulai';
    this.#play.addEventListener('click', () => this.#fire(this.#running ? 'phys-pause' : 'phys-run'));

    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Ulang';
    reset.addEventListener('click', () => this.#fire('phys-reset'));

    this.#bar = document.createElement('div');
    this.#bar.className = 'bar';
    this.#bar.append(this.#play, reset);

    this.#scrubber = document.createElement('input');
    this.#scrubber.type = 'range';
    this.#scrubber.min = '0';
    this.#scrubber.max = String(SCRUB_STEPS);
    this.#scrubber.step = '5'; // one arrow-key press moves 0.5% of the timeline
    this.#scrubber.value = '0';
    this.#scrubber.setAttribute('aria-label', 'Geser waktu');
    this.#scrubber.setAttribute('aria-valuetext', '0% dari putaran');
    this.#scrubber.addEventListener('input', () => {
      this.#updateValueText();
      this.#fire('phys-seek', { fraction: Number(this.#scrubber.value) / SCRUB_STEPS });
    });

    const speeds = document.createElement('div');
    speeds.className = 'speeds';
    speeds.setAttribute('role', 'radiogroup');
    speeds.setAttribute('aria-label', 'Kecepatan putar');
    for (const speed of SPEEDS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = formatSpeed(speed);
      button.setAttribute('role', 'radio');
      button.dataset.speed = String(speed);
      button.addEventListener('click', () => this.#chooseSpeed(speed, true));
      button.addEventListener('keydown', (event) => this.#onSpeedKey(event, speed));
      this.#speedButtons.push(button);
      speeds.append(button);
    }

    this.#storyButton = document.createElement('button');
    this.#storyButton.type = 'button';
    this.#storyButton.className = 'story';
    this.#storyButton.textContent = 'Putar cerita';
    this.#storyButton.hidden = true;
    this.#storyButton.addEventListener('click', () => this.#fire('phys-story'));

    this.#timeline = document.createElement('div');
    this.#timeline.className = 'timeline';
    this.#timeline.hidden = true;
    this.#timeline.append(this.#scrubber, speeds, this.#storyButton);

    root.append(style, frame, this.#bar, this.#timeline);
    this.#chooseSpeed(1, false);
  }

  set controls(value) {
    this.#bar.hidden = !value;
  }

  get controls() {
    return !this.#bar.hidden;
  }

  set timeline(value) {
    this.#timeline.hidden = !value;
  }

  get timeline() {
    return !this.#timeline.hidden;
  }

  set story(value) {
    this.#storyButton.hidden = !value;
  }

  get story() {
    return !this.#storyButton.hidden;
  }

  set progress(fraction) {
    const value = Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : 0;
    const steps = Math.round(value * SCRUB_STEPS);
    if (Number(this.#scrubber.value) !== steps) this.#scrubber.value = String(steps);
    this.#updateValueText();
  }

  get progress() {
    return Number(this.#scrubber.value) / SCRUB_STEPS;
  }

  set running(value) {
    this.#running = Boolean(value);
    this.#play.textContent = this.#running ? 'Jeda' : 'Mulai';
  }

  get running() {
    return this.#running;
  }

  resetSpeed() {
    this.#chooseSpeed(1, false);
  }

  /** Screen readers announce the position as a percentage instead of the raw 0-1000 number. */
  #updateValueText() {
    const percent = Math.round((Number(this.#scrubber.value) / SCRUB_STEPS) * 100);
    this.#scrubber.setAttribute('aria-valuetext', `${percent}% dari putaran`);
  }

  #chooseSpeed(speed, notify) {
    for (const button of this.#speedButtons) {
      const checked = Number(button.dataset.speed) === speed;
      button.setAttribute('aria-checked', String(checked));
      button.tabIndex = checked ? 0 : -1; // roving tabindex, like a native radio group
    }
    if (notify) this.#fire('phys-speed', { speed });
  }

  #onSpeedKey(event, speed) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = SPEEDS.indexOf(speed);
    const next = (index + step + SPEEDS.length) % SPEEDS.length;
    this.#chooseSpeed(SPEEDS[next], true);
    this.#speedButtons[next].focus();
  }

  #fire(name, detail) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail }));
  }
}

customElements.define('phys-stage', PhysStage);
