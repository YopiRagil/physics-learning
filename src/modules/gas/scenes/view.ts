// Shared drawing helpers for the gas scenes (SVG, viewBox 0 0 400 300): text styles and a speed-distribution
// plot whose curves are solid 3D shapes standing on a base (they rise from the axis, one row behind the other).
// The distribution plot shows f(v) in units of 1e-3 s/m against the speed v in m/s.
import { formatNumber } from '../../../core/format';
import { maxwellDensity, type Gas } from '../../../core/physics/gas';
import { BEHIND, floor } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';

const STYLE = `
.gs-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.gs-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.gs-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.gs-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.gs-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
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

/** First view of the plot: from the front and a little from above, so heights and speeds stay readable. */
export const PLOT_CAMERA: Camera = { cx: PLOT.x + PLOT.width / 2, cy: PLOT.y + PLOT.height, scale: 1, yaw: 0, pitch: 0.22 };
/** The learner may turn the plot this far without covering the texts around it. */
export const PLOT_LIMITS = { yaw: 0.12, pitch: [0.12, 0.35] as [number, number] };

export interface PlotRange {
  /** Upper ends of the axes: speed in m/s, density in units of 1e-3 s/m. */
  xMax: number;
  yMax: number;
}

/** Axis ranges for speeds up to `xMax` (m/s) and a highest density `peak` (s/m). */
export function plotRange(xMax: number, peak: number): PlotRange {
  const wanted = (peak * 1.12) / Y_UNIT;
  const step = niceStep(wanted, 4);
  return { xMax, yMax: Math.ceil(wanted / step - 1e-9) * step };
}

/** Titles of the axes, outside the 3D picture. */
export function appendAxisTitles(svg: SVGSVGElement): void {
  svg.append(
    svgEl('text', { class: 'gs-muted', x: PLOT.x, y: 34 }, 'f(v) (×10⁻³ s/m): kerapatan sebaran laju'),
    svgEl('text', { class: 'gs-muted', x: PLOT.x + PLOT.width / 2, y: PLOT.y + PLOT.height + 30, 'text-anchor': 'middle' }, 'laju v (m/s)'),
  );
}

export interface Hump {
  temperature: number;
  /** kg */
  mass: number;
  /** Front side of the solid; it is `depth` thick toward the back. */
  z: number;
  depth: number;
  color: string;
  /** Part of the speed axis that is drawn, m/s; the whole axis by default. */
  from?: number;
  opacity?: number;
  bias?: number;
}

/** Drawing functions for one frame of the plot; z = 0 is the plane of the axes. */
export function createPlot(view: View3d, { xMax, yMax }: PlotRange, depth: number) {
  const { width, height } = PLOT;
  const at = (speed: number, density: number, z = 0): Vec3 => [(speed / xMax - 0.5) * width, (density / Y_UNIT / yMax) * height, z];

  function axes(): void {
    floor(view, -width / 2, width / 2, 0, depth, '#334155', -depth / 2, 4);
    const line = (from: Vec3, to: Vec3, opacity: number) => view.line([from, to], '#94a3b8', 1, { opacity, bias: BEHIND / 2 });
    const xStep = niceStep(xMax, 5);
    for (let i = 0; i * xStep <= xMax + 1e-9; i += 1) {
      const [x, , z] = at(i * xStep, 0);
      line([x, -4, z], [x, -7, z], 1);
      view.label([x, -7, z], 'gs-muted', formatNumber(i * xStep, 0), { dy: 11 });
    }
    const yStep = niceStep(yMax, 4);
    for (let i = 0; i * yStep <= yMax + 1e-9; i += 1) {
      const y = ((i * yStep) / yMax) * height;
      line([-width / 2, y, 0], [width / 2, y, 0], i === 0 ? 0.9 : 0.3);
      view.label([-width / 2, y, 0], 'gs-muted', formatNumber(i * yStep, decimalsFor(yStep)), { dx: -4, dy: 3.5, anchor: 'end' });
    }
  }

  /** Solid whose front outline is the Maxwell-Boltzmann density curve. */
  function hump({ temperature, mass, z, depth: thick, color, from = 0, opacity, bias = 0 }: Hump): void {
    if (from >= xMax) return;
    const count = Math.max(4, Math.round((56 * (xMax - from)) / xMax));
    const speeds = Array.from({ length: count + 1 }, (_, i) => from + ((xMax - from) * i) / count);
    const edge = (depthAt: number) => speeds.map((v) => at(v, maxwellDensity(v, temperature, mass), depthAt));
    const front = edge(z);
    const back = edge(z - thick);
    for (let i = 0; i < count; i += 1) view.face([front[i], front[i + 1], back[i + 1], back[i]], shade(color, 0.85), { bias, opacity });
    view.face([at(from, 0, z), ...front, at(xMax, 0, z)], shade(color, 0.5), { bias: bias + 60, opacity });
    view.line(front, color, 2.2, { bias: bias + 70 });
  }

  return { at, axes, hump };
}
