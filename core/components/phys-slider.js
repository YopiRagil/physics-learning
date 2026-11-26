// <phys-slider>: one control for a manifest Slider.
//   el.slider = { id, label, kind: 'range', unit, min, max, step, default }
//             | { id, label, kind: 'choice', options: [{ value, label }], default }
//   el.value = current value (the page writes the normalized value back after each change)
// Fires `phys-change` with detail { id, value } where value is the raw user input.

const STYLE = `
:host { display: block; margin-block: var(--space-4); }
.row { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); margin-bottom: var(--space-2); }
label, .label { font-size: var(--fs-sm); font-weight: 600; color: var(--c-text); }
.num { display: inline-flex; align-items: baseline; gap: var(--space-2); font-size: var(--fs-sm); color: var(--c-muted); }
input[type="text"] {
  width: 6ch; padding: var(--space-1) var(--space-2); text-align: right;
  font: inherit; color: var(--c-text); background: var(--c-surface);
  border: 1px solid var(--c-border); border-radius: var(--radius-sm);
}
input[type="range"] { width: 100%; margin: 0; accent-color: var(--c-accent); }
.choices { display: flex; flex-wrap: wrap; gap: var(--space-2); }
button {
  padding: var(--space-2) var(--space-3); font: inherit; font-size: var(--fs-sm);
  color: var(--c-text); background: var(--c-surface);
  border: 1px solid var(--c-border); border-radius: var(--radius-sm); cursor: pointer;
}
button[aria-checked="true"] { background: var(--c-accent); color: var(--c-accent-text); border-color: var(--c-accent); }
:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; }
`;

function make(tag, props = {}) {
  return Object.assign(document.createElement(tag), props);
}

export class PhysSlider extends HTMLElement {
  #config = null;
  #value = null;
  #range = null;
  #text = null;
  #buttons = [];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  set slider(config) {
    this.#config = config;
    this.#value = config.default;
    this.#render();
  }

  get slider() {
    return this.#config;
  }

  set value(next) {
    this.#value = next;
    this.#sync();
  }

  get value() {
    return this.#value;
  }

  #emit(raw) {
    this.dispatchEvent(
      new CustomEvent('phys-change', {
        bubbles: true,
        composed: true,
        detail: { id: this.#config.id, value: raw },
      }),
    );
  }

  #render() {
    const config = this.#config;
    const root = this.shadowRoot;
    root.replaceChildren(make('style', { textContent: STYLE }));
    this.#range = null;
    this.#text = null;
    this.#buttons = [];

    if (config.kind === 'choice') {
      const label = make('div', { className: 'label', textContent: config.label, id: 'lbl' });
      const group = make('div', { className: 'choices' });
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-labelledby', 'lbl');
      for (const option of config.options) {
        const button = make('button', { type: 'button', textContent: option.label });
        button.setAttribute('role', 'radio');
        button.addEventListener('click', () => this.#emit(option.value));
        button.addEventListener('keydown', (event) => this.#onChoiceKey(event, option.value));
        button.dataset.value = option.value;
        this.#buttons.push(button);
        group.append(button);
      }
      root.append(label, group);
    } else {
      const label = make('label', { htmlFor: 'range', textContent: config.label });
      this.#text = make('input', { type: 'text', inputMode: 'decimal' });
      this.#text.setAttribute('aria-label', `${config.label}, ketik nilai`);
      this.#text.addEventListener('change', () => this.#emit(this.#text.value));
      const unit = make('span', { textContent: config.unit });
      const num = make('span', { className: 'num' });
      num.append(this.#text, unit);
      const row = make('div', { className: 'row' });
      row.append(label, num);

      this.#range = make('input', { type: 'range', id: 'range' });
      this.#range.min = config.min;
      this.#range.max = config.max;
      this.#range.step = config.step;
      this.#range.addEventListener('input', () => this.#emit(this.#range.value));
      root.append(row, this.#range);
    }
    this.#sync();
  }

  #onChoiceKey(event, value) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const options = this.#config.options;
    const index = options.findIndex((option) => option.value === value);
    const next = (index + step + options.length) % options.length;
    this.#emit(options[next].value);
    this.#buttons[next].focus();
  }

  #sync() {
    const config = this.#config;
    if (!config) return;
    if (config.kind === 'choice') {
      for (const button of this.#buttons) {
        const checked = button.dataset.value === String(this.#value);
        button.setAttribute('aria-checked', String(checked));
        button.tabIndex = checked ? 0 : -1; // roving tabindex, like a native radio group
      }
    } else if (this.#range && this.#text) {
      this.#range.value = String(this.#value);
      this.#range.setAttribute('aria-valuetext', `${this.#value} ${config.unit}`);
      this.#text.value = String(this.#value).replace('.', ',');
    }
  }
}

customElements.define('phys-slider', PhysSlider);
