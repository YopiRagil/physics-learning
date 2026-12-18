// Shared drawing and formatting helpers for the surface tension and viscosity scenes (SVG, viewBox 0 0 400 300). Everything
// is positioned from plain numbers so no element can leave the stage. Colors are per liquid, fluid and sphere material.
import { formatFixed, formatSci } from '../../../core/format';
import { FLUIDS, LIQUIDS, SPHERES, type Fluid, type Liquid, type Sphere } from '../../../core/physics/surface';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const LIQUID_COLORS: Record<string, string> = { water: '#38bdf8', ethanol: '#c4b5fd', mercury: '#cbd5e1' };
export const FLUID_COLORS: Record<string, string> = { water: '#38bdf8', oil: '#facc15', glycerol: '#a5f3fc' };
export const SPHERE_COLORS: Record<string, string> = { steel: '#64748b', glass: '#67e8f9', aluminium: '#e5e7eb' };
export const COLORS = { weight: '#f87171', buoyancy: '#60a5fa', drag: '#facc15', curve: '#38bdf8', warn: '#fbbf24' };

const STYLE = `
.sf-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.sf-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.sf-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.sf-warn { fill: #fbbf24; font: 700 11px var(--font-body); }
.sf-ok { fill: #4ade80; font: 700 11px var(--font-body); }
.sf-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.sf-glass { fill: none; stroke: #e2e8f0; stroke-width: 1.6; }
.sf-air { fill: var(--c-stage); }
.sf-axis { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.sf-grid { stroke: var(--c-stage-muted); stroke-width: 1; stroke-opacity: 0.3; }
.sf-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.sf-dim { stroke: var(--c-force); stroke-width: 1.5; fill: none; }
.sf-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.sf-ghost { fill: none; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.55; }
.sf-wire { fill: none; stroke: #cbd5e1; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

export function findLiquid(id: string): Liquid {
  const found = LIQUIDS.find((l) => l.id === id);
  if (!found) throw new RangeError(`unknown liquid ${id}`);
  return found;
}

export function findFluid(id: string): Fluid {
  const found = FLUIDS.find((f) => f.id === id);
  if (!found) throw new RangeError(`unknown fluid ${id}`);
  return found;
}

export function findSphere(id: string): Sphere {
  const found = SPHERES.find((s) => s.id === id);
  if (!found) throw new RangeError(`unknown sphere ${id}`);
  return found;
}

/** Replaces an ASCII minus with a real minus sign. */
const minus = (text: string): string => text.replace('-', '−');

/** Value with `n` significant digits (trailing zeros kept), real minus sign: sig(29.75, 3) -> "29,8", sig(0.0404, 3) -> "0,0404". */
export function sig(value: number, n: number): string {
  if (!Number.isFinite(value)) return '–';
  if (value === 0) return '0';
  const digits = Math.min(10, Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(value)) + 1e-9)));
  return minus(formatFixed(value, digits));
}

export const sig3 = (value: number): string => sig(value, 3);

/** Dimensionless number such as Reynolds: scientific notation when very large or very small, else 3 significant digits. */
export function dimensionless(value: number): string {
  if (value !== 0 && (Math.abs(value) >= 1000 || Math.abs(value) < 0.01)) return formatSci(value, 2);
  return sig3(value);
}

const PREFIXES: [number, string][] = [
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'μ'],
];

/** The SI prefix (none, m, μ) that makes a magnitude at least 1: [divisor, prefix letter]. */
export function prefixOf(value: number): [number, string] {
  const magnitude = Math.abs(value);
  return PREFIXES.find(([f]) => magnitude / f >= 0.9995) ?? PREFIXES[PREFIXES.length - 1];
}

/** A value with an SI prefix (none, m, μ) so the number is at least 1, and 3 significant digits, e.g. (0.00492, 's'). */
export function withPrefix(value: number, unit: string): { value: string; unit: string } {
  if (!Number.isFinite(value) || value === 0) return { value: '0', unit };
  const [factor, prefix] = prefixOf(value);
  return { value: sig3(value / factor), unit: `${prefix}${unit}` };
}

export function prefixed(value: number, unit: string): string {
  const p = withPrefix(value, unit);
  return `${p.value} ${p.unit}`;
}

export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start'): SVGTextElement {
  const text = svgEl('text', { class: `${cls} sf-halo`, x, y, 'text-anchor': anchor }, content);
  layer.append(text);
  return text;
}

/** A polygon arrow that can be moved or hidden; set() with a near-zero length hides it. */
export function createArrow(layer: SVGElement, color: string, thickness = 4): (x0: number, y0: number, x1: number, y1: number) => void {
  const polygon = svgEl('polygon', { fill: color, stroke: '#0f172a', 'stroke-width': 0.8 });
  layer.append(polygon);
  return (x0, y0, x1, y1) => {
    const points = arrowPoints(x0, y0, x1, y1, thickness);
    polygon.setAttribute('visibility', points ? 'visible' : 'hidden');
    polygon.setAttribute('points', points || '0,0');
  };
}

export interface Dim {
  /** Vertical dimension line at x from y0 to y1 with end ticks. */
  set(x: number, y0: number, y1: number): void;
}

export function createDim(layer: SVGElement): Dim {
  const path = svgEl('path', { class: 'sf-dim' });
  layer.append(path);
  return {
    set(x, y0, y1) {
      const f = (v: number) => v.toFixed(1);
      path.setAttribute('d', `M ${f(x)} ${f(y0)} L ${f(x)} ${f(y1)} M ${f(x - 4)} ${f(y0)} L ${f(x + 4)} ${f(y0)} M ${f(x - 4)} ${f(y1)} L ${f(x + 4)} ${f(y1)}`);
    },
  };
}

export interface PlotBox {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Points attribute for samples [x, y] mapped by the given pixel functions. */
export function pointsAttr(samples: [number, number][], px: (x: number) => number, py: (y: number) => number): string {
  return samples.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join(' ');
}

/** Evenly spaced samples of f on [a, b], both ends included. */
export function sampleRange(f: (x: number) => number, a: number, b: number, count = 80): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= count; i += 1) {
    const x = a + ((b - a) * i) / count;
    out.push([x, f(x)]);
  }
  return out;
}
