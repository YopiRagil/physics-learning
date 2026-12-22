// Shared drawing helpers for the optical fibre scenes (SVG, viewBox 0 0 400 300): the scene kit plus the module's own styles
// (prefix fo-), the colours, and number formatting with a fixed number of significant digits.
import { formatNumber, formatSci } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import { svgEl } from '../../../core/svg';

export const COLORS = {
  core: 'rgba(56,189,248,0.28)',
  cladding: 'rgba(148,163,184,0.22)',
  edge: '#64748b',
  boundary: '#7dd3fc',
  ray: '#facc15',
  leak: '#f87171',
  straight: '#4ade80',
  slanted: '#fb923c',
  guide: '#a78bfa',
  cone: 'rgba(167,139,250,0.20)',
  good: '#4ade80',
};

const STYLE = `
.fo-ray { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.fo-cone { stroke: none; }
.fo-dot { fill: #fffbeb; stroke-width: 3; }
.fo-cell { shape-rendering: crispEdges; }
.fo-curve { fill: none; stroke-width: 1.2; opacity: 0.55; stroke-dasharray: 4 3; }
.fo-curve-on { fill: none; stroke-width: 2.8; }
`;

export type FiberKit = ReturnType<typeof createFiberKit>;

export function createFiberKit(host: HTMLElement, ariaLabel: string) {
  const kit = createKit(host, ariaLabel);
  // The style sits next to the drawing layer, so clear() keeps it and destroy() removes it with the root.
  kit.layer.before(svgEl('style', {}, STYLE));
  return {
    ...kit,
    styled(d: string, cls: string, color: string, fill = 'none') {
      const attrs: Record<string, string | number> = { d, class: cls, stroke: color };
      if (fill !== 'none') attrs.fill = fill;
      kit.layer.append(svgEl('path', attrs));
    },
    /** Borderless box with crisp edges, so neighbouring cells join without visible seams. */
    cell(x: number, y: number, width: number, height: number, fill: string) {
      kit.layer.append(svgEl('rect', { class: 'fo-cell', x, y, width, height, fill }));
    },
    dot(x: number, y: number, color: string) {
      kit.layer.append(svgEl('circle', { class: 'fo-dot', cx: x.toFixed(1), cy: y.toFixed(1), r: 5, stroke: color }));
    },
  };
}

/** Number with `n` significant digits, trailing zeros dropped, e.g. 67.627 -> "67,63". */
export function sig(value: number, n = 4): string {
  if (value === 0 || !Number.isFinite(value)) return formatNumber(value, 0);
  const digits = n - 1 - Math.floor(Math.log10(Math.abs(value)) + 1e-9);
  return formatNumber(value, Math.max(0, digits));
}

const POWER_UNITS: [number, string][] = [
  [1, 'mW'],
  [1e-3, 'µW'],
  [1e-6, 'nW'],
  [1e-9, 'pW'],
];

/** Splits a power given in mW into a readable value and its unit; below 1 pW it uses scientific notation in W. */
export function powerParts(milliwatt: number): { value: string; unit: string } {
  for (const [scale, unit] of POWER_UNITS) {
    // The small tolerance keeps exact powers of ten (0.1 mW = 100 µW, 0.001 mW = 1 µW) in the larger unit.
    if (milliwatt >= scale * (1 - 1e-9)) return { value: sig(milliwatt / scale), unit };
  }
  return { value: formatSci(milliwatt / 1000, 3), unit: 'W' };
}

export function powerText(milliwatt: number): string {
  const { value, unit } = powerParts(milliwatt);
  return `${value} ${unit}`;
}
