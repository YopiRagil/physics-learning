// Shared drawing helpers for the gas scenes (SVG, viewBox 0 0 400 300): text styles and the axes of a speed-distribution
// plot. Everything is positioned from plain numbers so no element can leave the stage.
// The distribution plot shows f(v) in units of 1e-3 s/m against the speed v in m/s.
import { formatNumber } from '../../../core/format';
import { maxwellDensity, type Gas } from '../../../core/physics/gas';
import { mountSvgRoot, svgEl } from '../../../core/svg';

const STYLE = `
.gs-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.gs-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.gs-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.gs-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.gs-wall { stroke: var(--c-stage-text); stroke-width: 3; stroke-linecap: round; fill: none; }
.gs-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.gs-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
`;

/** Name and formula of a gas, e.g. "Nitrogen (N₂)". */
export function gasLabel(gas: Gas): string {
  return `${gas.name} (${gas.formula})`;
}

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Smallest "nice" step (1, 2 or 5 times a power of ten) that gives at most `maxTicks` ticks over `span`. */
function niceStep(span: number, maxTicks: number): number {
  const raw = span / maxTicks;
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const factor of [1, 2, 5, 10]) if (factor * power >= raw) return factor * power;
  return 10 * power;
}

/** Decimals needed to print multiples of `step` exactly (0 for steps of 1 or more). */
function decimalsFor(step: number): number {
  return Math.min(4, Math.max(0, -Math.floor(Math.log10(step) + 1e-9)));
}

/** The plot box inside the 400x300 viewBox. */
export const PLOT = { x: 50, y: 62, width: 336, height: 152 };
const Y_UNIT = 1e-3; // s/m per unit of the y axis

/** Upper end of the speed axis, m/s: `reach` rounded up to a nice tick step. */
export function speedAxisMax(reach: number): number {
  const step = niceStep(reach, 5);
  return Math.ceil(reach / step - 1e-9) * step;
}

/** Samples of the Maxwell-Boltzmann density at temperature `temperature` (K) for a molecule of `mass` (kg), speeds 0..xMax. */
export function curvePoints(temperature: number, mass: number, xMax: number, count = 240): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= count; i += 1) {
    const v = (xMax * i) / count;
    points.push([v, maxwellDensity(v, temperature, mass)]);
  }
  return points;
}

interface Plot {
  px(speed: number): number;
  py(density: number): number;
  /** Sets the speed axis to 0..xMax (m/s) and the density axis to fit `peak` (s/m); redraws the ticks. */
  setRange(xMax: number, peak: number): void;
  /** Adds an element drawn inside the plot, above the ticks. */
  append(el: SVGElement): void;
  /** SVG points attribute of samples [speed, density]. */
  polyline(points: [number, number][]): string;
  /** Polygon under the density curve between `from` and `xMax` (m/s), closed along the axis; '' when the span is empty. */
  area(temperature: number, mass: number, from: number, xMax: number): string;
}

/** Axes with nice ticks for a speed-distribution plot, plus the axis titles that belong to the plot. */
export function createPlot(svg: SVGSVGElement): Plot {
  const { x, y, width, height } = PLOT;
  const bottom = y + height;
  let xMax = 1;
  let yMax = 1;
  const ticks = svgEl('g');
  const layer = svgEl('g');
  const px = (speed: number): number => x + (speed / xMax) * width;
  const py = (density: number): number => bottom - (density / Y_UNIT / yMax) * height;
  const at = (speed: number, density: number): string => `${px(speed).toFixed(1)},${py(density).toFixed(1)}`;
  svg.append(
    svgEl('rect', { x, y, width, height, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }),
    ticks,
    layer,
    svgEl('text', { class: 'gs-muted', x, y: 34 }, 'f(v) (×10⁻³ s/m): kerapatan sebaran laju'),
    svgEl('text', { class: 'gs-muted', x: x + width / 2, y: bottom + 26, 'text-anchor': 'middle' }, 'laju v (m/s)'),
  );
  return {
    px,
    py,
    append: (el) => layer.append(el),
    setRange(newXMax, peak) {
      xMax = newXMax;
      const wanted = (peak * 1.12) / Y_UNIT;
      const yStep = niceStep(wanted, 4);
      yMax = Math.ceil(wanted / yStep - 1e-9) * yStep;
      ticks.replaceChildren();
      const xStep = niceStep(xMax, 5);
      for (let i = 0; i * xStep <= xMax + 1e-9; i += 1) {
        const speed = i * xStep;
        ticks.append(
          svgEl('line', { class: 'gs-axis', x1: px(speed), y1: bottom, x2: px(speed), y2: bottom + 3 }),
          svgEl('text', { class: 'gs-muted', x: px(speed), y: bottom + 14, 'text-anchor': px(speed) > x + width - 16 ? 'end' : 'middle' }, formatNumber(speed, 0)),
        );
      }
      const digits = decimalsFor(yStep);
      for (let i = 0; i * yStep <= yMax + 1e-9; i += 1) {
        const value = i * yStep;
        const yy = bottom - (value / yMax) * height;
        ticks.append(
          svgEl('line', { class: 'gs-axis', x1: x, y1: yy, x2: x + width, y2: yy, 'stroke-opacity': i === 0 ? 0.9 : 0.25 }),
          svgEl('text', { class: 'gs-muted', x: x - 4, y: yy + 3.5, 'text-anchor': 'end' }, formatNumber(value, digits)),
        );
      }
    },
    polyline: (points) => points.map(([speed, density]) => at(speed, density)).join(' '),
    area(temperature, mass, from, to) {
      if (from >= to) return '';
      const count = Math.max(2, Math.round((240 * (to - from)) / to));
      const parts = [at(from, 0)];
      for (let i = 0; i <= count; i += 1) {
        const v = from + ((to - from) * i) / count;
        parts.push(at(v, maxwellDensity(v, temperature, mass)));
      }
      parts.push(at(to, 0));
      return parts.join(' ');
    },
  };
}
