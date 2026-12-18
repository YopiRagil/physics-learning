// Shared drawing helpers for the alternating current scenes (SVG, viewBox 0 0 400 300): plots of waveforms against time with
// a sweeping cursor, a time axis, and the slow-motion bookkeeping. Real mains frequencies (10 to 300 Hz) cannot be watched, so
// the clock sweeps the cursor across a window of PERIODS periods at one period per PERIOD_SECONDS of screen time, and the
// screen says by what factor time is slowed. All numbers shown stay in real SI units; curves are drawn from the closed
// formulas in core/physics/ac.ts (steady state), never integrated.
// Colors: voltage blue, current orange, power yellow, V_R green, V_L pink, V_C purple.
import { formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = { voltage: '#38bdf8', current: '#fb923c', power: '#facc15', resistor: '#4ade80', inductor: '#f472b6', capacitor: '#a78bfa' };

const STYLE = `
.ca-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ca-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.ca-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ca-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ca-frame { fill: none; stroke: var(--c-border); stroke-opacity: 0.5; }
.ca-grid { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 2 4; opacity: 0.5; }
.ca-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.3; }
.ca-zero { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.8; }
.ca-dash { fill: none; stroke-width: 1.5; stroke-dasharray: 5 3; }
.ca-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.ca-curve-wide { fill: none; stroke-width: 6; stroke-linejoin: round; stroke-linecap: round; opacity: 0.35; }
.ca-cursor { stroke: var(--c-stage-text); stroke-width: 1; opacity: 0.55; }
.ca-dot { stroke: #0f172a; stroke-width: 1.5; }
.ca-ref { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 4; opacity: 0.6; }
.ca-arrow { stroke: #0f172a; stroke-width: 0.8; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Number with four significant digits at most and no trailing zeros, e.g. 0,01571 / 1,592 / 31,42 / 219,2 / 16.000; real minus sign. */
export function num(value: number): string {
  if (!Number.isFinite(value)) return '–';
  const a = Math.abs(value);
  if (a < 1e-12) return '0';
  const digits = Math.min(6, Math.max(0, 3 - Math.floor(Math.log10(a))));
  return formatNumber(value, digits).replace('-', '−');
}

/** Like num() but with an explicit + for positive values (a value that rounds to zero gets no sign). */
export function signed(value: number): string {
  const text = num(value);
  if (text === '0') return '0';
  return value > 0 ? `+${text}` : text;
}

/** Current as a value and unit: amperes from 1 A up, milliamperes below. */
export function amps(current: number): { value: string; unit: string } {
  return Math.abs(current) >= 1 ? { value: num(current), unit: 'A' } : { value: num(current * 1000), unit: 'mA' };
}

/** Current as one string, e.g. "1,592 A" or "15,71 mA". */
export function ampText(current: number): string {
  const { value, unit } = amps(current);
  return `${value} ${unit}`;
}

/** Seconds as a number of milliseconds with 2, 1 or 0 decimals depending on its size (no unit). */
export function ms(seconds: number): string {
  const value = seconds * 1000;
  return formatNumber(value, value >= 100 ? 0 : value >= 10 ? 1 : 2);
}

/** Periods of the source shown across a window. */
export const PERIODS = 2;
/** Seconds of screen time for one period of the source. */
const PERIOD_SECONDS = 2.5;

/** Moves the sweep position u (0..1 across the window) forward by dt seconds of screen time, wrapping around. */
export function advanceSweep(u: number, dt: number): number {
  if (!Number.isFinite(dt) || dt <= 0) return u;
  return (u + dt / (PERIODS * PERIOD_SECONDS)) % 1;
}

/** How many times slower than real time the screen runs at frequency f (Hz): the screen period over the real period. */
function slowdown(frequency: number): number {
  return PERIOD_SECONDS * frequency;
}

/** The slow-down factor as text: one decimal when it is not a whole number. */
function slowdownText(frequency: number): string {
  const factor = slowdown(frequency);
  return formatNumber(factor, Number.isInteger(factor) ? 0 : 1);
}

/** Short line for the stage. */
export function slowLine(frequency: number): string {
  return `Waktu diperlambat ${slowdownText(frequency)} kali: 1 periode (${ms(1 / frequency)} ms) ditampilkan ${formatNumber(PERIOD_SECONDS, 1)} s`;
}

/** Sentence for the note under the stage. */
export function slowNote(frequency: number): string {
  return `Waktu pada layar diperlambat ${slowdownText(frequency)} kali supaya gelombang terlihat: satu periode sebenarnya (T = 1/f = ${ms(1 / frequency)} ms) ditampilkan selama ${formatNumber(PERIOD_SECONDS, 1)} s. Semua angka tetap dalam waktu sebenarnya.`;
}

/** Appends an SVG <text> with a halo (so it stays legible over curves) and returns it. */
export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start'): SVGTextElement {
  const text = svgEl('text', { class: `${cls} ca-halo`, x, y, 'text-anchor': anchor }, content);
  layer.append(text);
  return text;
}

/** A line of muted text made of runs, each optionally colored and separated by a small gap, e.g. a plot title naming its curves. */
export function addLegend(layer: SVGElement, x: number, y: number, runs: { text: string; color?: string }[]): void {
  const text = svgEl('text', { class: 'ca-muted ca-halo', x, y });
  runs.forEach((run, i) => {
    const attrs: Record<string, string | number> = i > 0 ? { dx: 5 } : {};
    if (run.color) Object.assign(attrs, { fill: run.color, 'font-weight': 700 });
    text.append(svgEl('tspan', attrs, run.text));
  });
  layer.append(text);
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Plot {
  box: Box;
  /** Screen x of a fraction u (0..1) across the window. */
  x(u: number): number;
  /** Screen y of a value: the range given to setRange maps onto the box height. */
  y(value: number): number;
  /** Sets the value range (lo at the bottom edge, hi at the top) and removes the labels and guides of the previous range. */
  setRange(lo: number, hi: number): void;
  /** Writes a label beside the plot at the height of `value`; `line` also draws a faint horizontal line there. */
  label(value: number, text: string, side: 'left' | 'right', line?: boolean): void;
  /** Dashed horizontal line at `value`. */
  guide(value: number, color: string): void;
}

/** A framed plot with faint vertical lines at every 1/`divisions` of its width (the period boundaries on time plots). */
export function createPlot(layer: SVGElement, box: Box, divisions: number): Plot {
  let lo = -1;
  let hi = 1;
  const group = svgEl('g');
  const dynamic = svgEl('g');
  group.append(svgEl('rect', { class: 'ca-frame', x: box.x, y: box.y, width: box.width, height: box.height }));
  for (let k = 1; k < divisions; k += 1) {
    const gx = box.x + (box.width * k) / divisions;
    group.append(svgEl('line', { class: 'ca-grid', x1: gx, x2: gx, y1: box.y, y2: box.y + box.height }));
  }
  group.append(dynamic);
  layer.append(group);
  const x = (u: number): number => box.x + u * box.width;
  const y = (value: number): number => box.y + box.height - ((value - lo) / (hi - lo)) * box.height;
  const right = box.x + box.width;
  return {
    box,
    x,
    y,
    setRange(newLo, newHi) {
      lo = newLo;
      hi = newHi;
      dynamic.replaceChildren();
      if (lo < 0 && hi > 0) dynamic.append(svgEl('line', { class: 'ca-zero', x1: box.x, x2: right, y1: y(0), y2: y(0) }));
    },
    label(value, text, side, line = false) {
      const ly = y(value);
      if (line) dynamic.append(svgEl('line', { class: 'ca-tick', x1: box.x, x2: right, y1: ly, y2: ly }));
      dynamic.append(svgEl('text', { class: 'ca-muted ca-halo', x: side === 'left' ? box.x - 4 : right + 4, y: ly + 3.5, 'text-anchor': side === 'left' ? 'end' : 'start' }, text));
    },
    guide(value, color) {
      dynamic.append(svgEl('line', { class: 'ca-dash', stroke: color, x1: box.x, x2: right, y1: y(value), y2: y(value) }));
    },
  };
}

/** Points [u, value] of f(u) at `count + 1` evenly spaced u from 0 to 1. */
export function sample(f: (u: number) => number, count = 160): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= count; i += 1) {
    const u = i / count;
    points.push([u, f(u)]);
  }
  return points;
}

export interface Curve {
  set(plot: Plot, points: [number, number][]): void;
}

/** A curve on a plot. `wide` makes it a thick translucent band, so a thin curve of another color on top of it stays visible where they overlap. */
export function createCurve(layer: SVGElement, color: string, wide = false): Curve {
  const line = svgEl('polyline', { class: wide ? 'ca-curve-wide' : 'ca-curve', stroke: color });
  layer.append(line);
  return {
    set(plot, points) {
      line.setAttribute('points', points.map(([u, value]) => `${plot.x(u).toFixed(1)},${plot.y(value).toFixed(1)}`).join(' '));
    },
  };
}

export interface Cursor {
  /** Moves the vertical line to u (0..1) and one dot per color to the given values. */
  place(u: number, values: number[]): void;
}

/** A vertical line across a plot with one dot per color. */
export function createCursor(layer: SVGElement, plot: Plot, colors: string[]): Cursor {
  const { box } = plot;
  const line = svgEl('line', { class: 'ca-cursor', y1: box.y, y2: box.y + box.height });
  const dots = colors.map((color) => svgEl('circle', { class: 'ca-dot', r: 4, fill: color }));
  layer.append(line, ...dots);
  return {
    place(u, values) {
      const cx = plot.x(u).toFixed(1);
      line.setAttribute('x1', cx);
      line.setAttribute('x2', cx);
      dots.forEach((dot, i) => {
        dot.setAttribute('cx', cx);
        dot.setAttribute('cy', plot.y(values[i]).toFixed(1));
      });
    },
  };
}

export interface TimeAxis {
  /** Writes the labels (0, T, 2T ... in ms) for a source period of `seconds`. */
  setPeriod(seconds: number): void;
}

/** Time labels under a plot at every period boundary. */
export function createTimeAxis(layer: SVGElement, plot: Plot): TimeAxis {
  const { box } = plot;
  const labels: SVGTextElement[] = [];
  for (let k = 0; k <= PERIODS; k += 1) {
    const anchor = k === 0 ? 'start' : k === PERIODS ? 'end' : 'middle';
    const label = svgEl('text', { class: 'ca-muted', x: plot.x(k / PERIODS), y: box.y + box.height + 13, 'text-anchor': anchor });
    labels.push(label);
    layer.append(label);
  }
  return {
    setPeriod(seconds) {
      labels.forEach((label, k) => {
        label.textContent = k === 0 ? '0' : `${ms(k * seconds)} ms`;
      });
    },
  };
}
