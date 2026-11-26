// <phys-formula>: live formula with current values.
//   el.readout = { formulaHtml, items: [{ label, value, unit }], note? }
// formulaHtml comes from our own scene code (never from user input).

const STYLE = `
:host { display: block; }
.formula { font-size: var(--fs-lg); text-align: center; padding: var(--space-3); background: var(--c-surface);
  border: 1px solid var(--c-border); border-radius: var(--radius-md); overflow-x: auto; }
.items { display: flex; flex-wrap: wrap; gap: var(--space-3) var(--space-5); margin: var(--space-3) 0 0; padding: 0; }
.items div { display: flex; flex-direction: column; }
dt { font-size: var(--fs-sm); color: var(--c-muted); }
dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
.note { margin: var(--space-3) 0 0; color: var(--c-muted); font-size: var(--fs-sm); }
.note:empty { display: none; }
`;

export class PhysFormula extends HTMLElement {
  #formula;
  #items;
  #note;
  #lastFormula = null;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = STYLE;
    this.#formula = document.createElement('div');
    this.#formula.className = 'formula';
    this.#formula.setAttribute('aria-live', 'polite');
    this.#items = document.createElement('dl');
    this.#items.className = 'items';
    this.#note = document.createElement('p');
    this.#note.className = 'note';
    root.append(style, this.#formula, this.#items, this.#note);
  }

  set readout(readout) {
    // Only rewrite the live region when the text changed, so screen readers are not flooded every frame.
    const html = readout?.formulaHtml ?? '';
    if (html !== this.#lastFormula) {
      this.#formula.innerHTML = html;
      this.#lastFormula = html;
    }
    this.#items.replaceChildren();
    for (const item of readout?.items ?? []) {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = item.label;
      const dd = document.createElement('dd');
      dd.textContent = item.unit ? `${item.value} ${item.unit}` : String(item.value);
      wrap.append(dt, dd);
      this.#items.append(wrap);
    }
    this.#note.textContent = readout?.note ?? '';
  }
}

customElements.define('phys-formula', PhysFormula);
