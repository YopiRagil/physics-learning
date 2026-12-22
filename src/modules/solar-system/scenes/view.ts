// Shared drawing helpers for the Earth, Moon and Sun scenes (SVG, viewBox 0 0 400 300): colours, text with a halo, arrows, half-lit
// disks, and number formatting (Indonesian decimals, real minus sign, hours and minutes).
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  sun: '#facc15',
  day: '#38bdf8',
  night: '#1e3a5f',
  axis: '#f87171',
  place: '#4ade80',
  moonLit: '#e2e8f0',
  moonDark: '#334155',
  orbit: '#a78bfa',
};

const STYLE = `
.ss-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ss-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.ss-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ss-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ss-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.ss-dim { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

/** Text drawn with a halo so it stays readable over lines. */
export function label(
  layer: SVGElement,
  cls: string,
  x: number,
  y: number,
  content: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
  fill?: string,
): void {
  const attrs: Record<string, string | number> = { class: `${cls} ss-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  layer.append(svgEl('text', attrs, content));
}

/** A filled arrow from (x0, y0) to its tip at (x1, y1). */
export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 2): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

export function line(layer: SVGElement, x1: number, y1: number, x2: number, y2: number, cls: string): void {
  layer.append(svgEl('line', { class: cls, x1: px(x1), y1: px(y1), x2: px(x2), y2: px(y2) }));
}

export function stroke(layer: SVGElement, x1: number, y1: number, x2: number, y2: number, color: string, width: number): void {
  layer.append(svgEl('line', { x1: px(x1), y1: px(y1), x2: px(x2), y2: px(y2), stroke: color, 'stroke-width': width }));
}

export function disk(layer: SVGElement, x: number, y: number, r: number, fill: string, attrs: Record<string, string | number> = {}): void {
  layer.append(svgEl('circle', { cx: px(x), cy: px(y), r: px(r), fill, ...attrs }));
}

/** A disk whose half facing the direction (dx, dy) (a unit vector on the screen) is lit. */
export function halfLitDisk(layer: SVGElement, x: number, y: number, r: number, dx: number, dy: number, lit: string, dark: string): void {
  disk(layer, x, y, r, dark);
  // from one end of the terminator, clockwise over the lit side, to the other end
  layer.append(
    svgEl('path', {
      d: `M${px(x + dy * r)},${px(y - dx * r)} A${px(r)},${px(r)} 0 0 1 ${px(x - dy * r)},${px(y + dx * r)} Z`,
      fill: lit,
    }),
  );
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Fixed decimals with an explicit plus or minus sign. */
export function signed(value: number, digits: number): string {
  const text = fixed(value, digits);
  return text.startsWith('−') || Number(value.toFixed(digits)) === 0 ? text : `+${text}`;
}

/** Hours split into whole hours and minutes, rounded to the nearest minute. */
export function hoursMinutes(hours: number): { h: number; m: number } {
  const total = Math.round(hours * 60);
  return { h: Math.floor(total / 60), m: total % 60 };
}

/** Clock time HH:MM of an hour value 0..24. */
export function clock(hours: number): string {
  const { h, m } = hoursMinutes(hours);
  return `${String(h % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const ROUNDING_NOTE = 'Hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda.';
