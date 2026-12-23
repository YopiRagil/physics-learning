// Shared drawing helpers for the optical fibre scenes (SVG, viewBox 0 0 400 300): the scene kit with a 3D view, the fibre as a solid, the module's own styles
// (prefix fo-), the colours, and number formatting with a fixed number of significant digits.
import { formatNumber, formatSci } from '../../../core/format';
import { BEHIND } from '../../../core/picture3d';
import { createKit } from '../../../core/scene-kit';
import { svgEl } from '../../../core/svg';
import { createView3d, shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  edge: '#64748b',
  boundary: '#7dd3fc',
  ray: '#facc15',
  leak: '#f87171',
  straight: '#4ade80',
  slanted: '#fb923c',
  guide: '#a78bfa',
  cone: '#a78bfa',
  good: '#4ade80',
};

const STYLE = `
.fo-ray { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.fo-curve { fill: none; stroke-width: 1.2; opacity: 0.55; stroke-dasharray: 4 3; }
.fo-curve-on { fill: none; stroke-width: 2.8; }
`;

export type FiberKit = ReturnType<typeof createFiberKit>;

export function createFiberKit(host: HTMLElement, ariaLabel: string, camera: Camera) {
  const kit = createKit(host, ariaLabel);
  // The style sits next to the drawing layer, so clear() keeps it and destroy() removes it with the root.
  kit.layer.before(svgEl('style', {}, STYLE));
  return {
    ...kit,
    view: createView3d(camera, (_layer, cls, x, y, content, anchor, fill) => kit.text(x, y, content, cls, anchor, fill)),
    svg: kit.layer.ownerSVGElement as SVGSVGElement,
    styled(d: string, cls: string, color: string, fill = 'none') {
      const attrs: Record<string, string | number> = { d, class: cls, stroke: color };
      if (fill !== 'none') attrs.fill = fill;
      kit.layer.append(svgEl('path', attrs));
    },
  };
}

/** Ray of light in the plane z = 0: a soft glow and a bright core. */
export function lightRay(view: View3d, points: [number, number][], color: string): void {
  const path = points.map(([x, y]): Vec3 => [x, y, 0]);
  view.line(path, color, 5.5, { opacity: 0.25, bias: 300 });
  view.line(path, color, 2.2, { bias: 301 });
}

/** Circle of radius `radius` across the fibre, which runs along x. */
export function ring(x: number, radius: number): Vec3[] {
  return Array.from({ length: 33 }, (_, i): Vec3 => [x, radius * Math.sin((Math.PI * i) / 16), radius * Math.cos((Math.PI * i) / 16)]);
}

/** Wall of a round rod along x between the angles a0 and a1 (0 = toward the viewer, pi/2 = up), as long strips. */
export function rodWall(view: View3d, x0: number, x1: number, radius: number, color: string, opacity: number, bias: number, a0: number, a1: number, parts = 10): void {
  for (let i = 0; i < parts; i += 1) {
    const [b0, b1] = [a0 + ((a1 - a0) * i) / parts, a0 + ((a1 - a0) * (i + 1)) / parts];
    const at = (x: number, b: number): Vec3 => [x, radius * Math.sin(b), radius * Math.cos(b)];
    view.face([at(x0, b0), at(x1, b0), at(x1, b1), at(x0, b1)], shade(color, 0.8 + 0.4 * Math.sin((b0 + b1) / 2)), { opacity, bias });
  }
}

/** See-through step-index fibre along x: the cladding, the core inside it and both end faces. */
export function fibre(view: View3d, x0: number, x1: number, cladding: number, core: number): void {
  rodWall(view, x0, x1, cladding, '#475569', 0.75, BEHIND, Math.PI / 2, (3 * Math.PI) / 2);
  rodWall(view, x0, x1, core, '#0284c7', 0.45, BEHIND * 0.8, Math.PI / 2, (3 * Math.PI) / 2, 8);
  rodWall(view, x0, x1, core, '#38bdf8', 0.16, BEHIND * 0.6, -Math.PI / 2, Math.PI / 2, 8);
  rodWall(view, x0, x1, cladding, '#94a3b8', 0.1, BEHIND * 0.4, -Math.PI / 2, Math.PI / 2, 8);
  for (const x of [x0, x1]) {
    view.face(ring(x, cladding), '#94a3b8', { opacity: 0.25, bias: BEHIND * 0.3 });
    view.face(ring(x, core), '#38bdf8', { opacity: 0.35, bias: BEHIND * 0.2 });
    view.line(ring(x, cladding), COLORS.edge, 1.4, { bias: BEHIND * 0.1 });
    view.line(ring(x, core), COLORS.boundary, 1.4, { bias: BEHIND * 0.1 });
  }
  for (const y of [-core, core]) view.line([[x0, y, 0], [x1, y, 0]], COLORS.boundary, 1, { bias: BEHIND * 0.1 });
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
