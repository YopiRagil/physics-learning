// Shared drawing helpers for the dispersion scenes (SVG, viewBox 0 0 400 300): the six drawn colours with their screen hex values and
// Indonesian names, text with subscripts and a halo, lines, angle arcs and number formatting (Indonesian decimals, real minus sign).
// The 3D pictures place the flat ray diagram of a scene in the plane z = 0 (see flatPlane), so its angles stay true there.
// Screen angles are in degrees, 0 = to the right and positive = clockwise (down), because the SVG y axis points down.
import { formatFixed } from '../../../core/format';
import { COLOURS, refractiveIndex, type ColourId, type Material } from '../../../core/physics/dispersion';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';

/** Screen colour of each wavelength. The hex values are only markers, not a colorimetric rendering. */
export const HEX: Record<ColourId, string> = {
  violet: '#a78bfa',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#facc15',
  orange: '#fb923c',
  red: '#ef4444',
};

export const COLOUR_NAME: Record<ColourId, string> = {
  violet: 'ungu',
  blue: 'biru',
  green: 'hijau',
  yellow: 'kuning',
  orange: 'jingga',
  red: 'merah',
};

export const WHITE = '#f8fafc';
export const ACCENT = '#f472b6';

const STYLE = `
.dp-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.dp-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.dp-sky { fill: var(--c-stage-text); font: 9px var(--font-body); }
.dp-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.dp-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.dp-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.dp-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.6; fill: none; }
.dp-ray { fill: none; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
`;

const DEG = Math.PI / 180;

export interface Point {
  x: number;
  y: number;
}

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Colour entry (id and wavelength in nm); an unknown id falls back to green. */
export function colourOf(id: string): (typeof COLOURS)[number] {
  return COLOURS.find((c) => c.id === id) ?? COLOURS[2];
}

/** Refractive index of a material for one of the drawn colours. */
export function indexOf(material: Material, id: ColourId): number {
  return refractiveIndex(material, colourOf(id).nm);
}

/** SVG number attribute with two decimals (neighbouring colours are often less than a pixel apart). */
export const px = (value: number): string => value.toFixed(2);

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits = 2): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Angle as text, e.g. "42,41°". */
export const deg = (value: number, digits = 2): string => `${fixed(value, digits)}°`;

/** The point `length` px from `p` along the screen angle (degrees). */
export function along(p: Point, angle: number, length: number): Point {
  return { x: p.x + length * Math.cos(angle * DEG), y: p.y + length * Math.sin(angle * DEG) };
}

/** Text with subscripts written as "_{...}", drawn with a halo so it stays readable over lines. */
export function rich(
  layer: SVGElement,
  cls: string,
  x: number,
  y: number,
  content: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
  fill?: string,
): void {
  const attrs: Record<string, string | number> = { class: `${cls} dp-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs);
  let lowered = false;
  content.split(/_\{([^}]*)\}/).forEach((part, i) => {
    if (i % 2 === 1) {
      text.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
      lowered = true;
    } else if (part) {
      // a leading space after a subscript would be collapsed by some renderers: keep it as a no-break space
      if (lowered) text.append(svgEl('tspan', { dy: -3 }, part.replace(/^ /, '\u00a0')));
      else text.append(part);
      lowered = false;
    }
  });
  layer.append(text);
}

export function line(layer: SVGElement, cls: string, a: Point, b: Point, extra: Record<string, string | number> = {}): void {
  layer.append(svgEl('line', { class: cls, x1: px(a.x), y1: px(a.y), x2: px(b.x), y2: px(b.y), ...extra }));
}

export function pathData(points: Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(p.x)} ${px(p.y)}`).join(' ');
}

/** Drawing in the plane z = 0 of a 3D view with the points of a flat diagram (stage px, y down) whose point `origin` is the world origin. */
export function flatPlane(view: View3d, origin: Point) {
  const at = (p: Point, z = 0): Vec3 => [p.x - origin.x, origin.y - p.y, z];
  return {
    at,
    line(points: Point[], color: string, width: number, dash?: string, opacity?: number): void {
      view.line(points.map((p) => at(p)), color, width, { bias: 300, dash, opacity });
    },
    guide(a: Point, b: Point): void {
      view.line([at(a), at(b)], '#94a3b8', 1, { bias: 250, dash: '3 3' });
    },
    arc(c: Point, radius: number, from: number, to: number, color = '#e2e8f0', width = 1.3): void {
      view.line(Array.from({ length: 25 }, (_, i) => at(along(c, from + ((to - from) * i) / 24, radius))), color, width, { bias: 310 });
    },
    /** Small arrow head on a ray at `p`, pointing along the screen angle. */
    head(p: Point, angle: number, color: string, size = 5): void {
      view.face([along(p, angle, size), along(p, angle + 140, size), along(p, angle - 140, size)].map((q) => at(q)), color, { bias: 320 });
    },
    label(p: Point, cls: string, text: string, anchor: 'start' | 'middle' | 'end' = 'start', fill?: string): void {
      view.label(at(p), cls, text, { anchor, fill });
    },
  };
}
