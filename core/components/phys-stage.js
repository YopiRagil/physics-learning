// <phys-stage>: frame for a scene (slot) plus Mulai/Jeda and Ulang buttons.
//   el.running = boolean   switches the label between "Mulai" and "Jeda"
// Fires `phys-run`, `phys-pause` and `phys-reset`.

const STYLE = `
:host { display: block; }
.frame { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: var(--c-stage);
  color: var(--c-stage-text); border-radius: var(--radius-md); }
::slotted(*) { width: 100%; height: 100%; }
.bar { display: flex; gap: var(--space-2); margin-top: var(--space-3); }
.bar[hidden] { display: none; }
button { padding: var(--space-2) var(--space-4); font: inherit; font-weight: 600;
  color: var(--c-text); background: var(--c-surface); border: 1px solid var(--c-border);
  border-radius: var(--radius-sm); cursor: pointer; }
button.primary { background: var(--c-accent); color: var(--c-accent-text); border-color: var(--c-accent); min-width: 6rem; }
:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; }
`;

export class PhysStage extends HTMLElement {
  #running = false;
  #play;
  #bar;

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
    root.append(style, frame, this.#bar);
  }

  /** false hides the Mulai/Ulang buttons (for scenes that do not animate). */
  set controls(value) {
    this.#bar.hidden = !value;
  }

  get controls() {
    return !this.#bar.hidden;
  }

  set running(value) {
    this.#running = Boolean(value);
    this.#play.textContent = this.#running ? 'Jeda' : 'Mulai';
  }

  get running() {
    return this.#running;
  }

  #fire(name) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  }
}

customElements.define('phys-stage', PhysStage);
