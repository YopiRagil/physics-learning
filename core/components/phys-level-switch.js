// <phys-level-switch level="dasar">: picks Dasar / Menengah / Lanjut.
// Fires `phys-level` with detail { level } after the user chooses a level.
import { LEVELS, LEVEL_LABELS, isLevel } from '../levels.js';

const STYLE = `
:host { display: inline-block; }
.group { display: inline-flex; gap: var(--space-1); padding: var(--space-1); background: var(--c-surface);
  border: 1px solid var(--c-border); border-radius: 999px; }
button { padding: var(--space-2) var(--space-4); font: inherit; font-size: var(--fs-sm); font-weight: 600;
  color: var(--c-text); background: transparent; border: 0; border-radius: 999px; cursor: pointer; }
button[aria-checked="true"] { background: var(--c-accent); color: var(--c-accent-text); }
:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; }
`;

export class PhysLevelSwitch extends HTMLElement {
  static observedAttributes = ['level'];
  #buttons = new Map();

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = STYLE;
    const group = document.createElement('div');
    group.className = 'group';
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Tingkat materi');
    for (const level of LEVELS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = LEVEL_LABELS[level];
      button.setAttribute('role', 'radio');
      button.addEventListener('click', () => this.#choose(level));
      button.addEventListener('keydown', (event) => this.#onKey(event, level));
      this.#buttons.set(level, button);
      group.append(button);
    }
    root.append(style, group);
    this.#update();
  }

  get level() {
    const value = this.getAttribute('level');
    return isLevel(value) ? value : LEVELS[0];
  }

  set level(value) {
    this.setAttribute('level', value);
  }

  attributeChangedCallback() {
    this.#update();
  }

  #update() {
    for (const [level, button] of this.#buttons) {
      const selected = level === this.level;
      button.setAttribute('aria-checked', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
  }

  #choose(level) {
    if (level === this.level) return;
    this.setAttribute('level', level);
    this.dispatchEvent(new CustomEvent('phys-level', { bubbles: true, composed: true, detail: { level } }));
  }

  #onKey(event, level) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = LEVELS[(LEVELS.indexOf(level) + step + LEVELS.length) % LEVELS.length];
    this.#choose(next);
    this.#buttons.get(next).focus();
  }
}

customElements.define('phys-level-switch', PhysLevelSwitch);
