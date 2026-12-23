// Shared drawing helpers for the laser scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, and the 3D
// parts: arrows, round bars and photons drawn as short wave packets; and number formatting (Indonesian decimals, real minus sign, a chosen number of significant digits,
// scientific notation). The ruby laser line (694,3 nm) is visible deep red; the Nd:YAG line (1064 nm) is infrared and invisible,
// so it is drawn as a dashed grey wave and never in red.
import { formatFixed } from '../../../core/format';
import { MEDIA, type LaserMedium } from '../../../core/physics/laser';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import { shade, type PaintOptions, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  photon: '#facc15',
  ruby: '#dc2626',
  infrared: '#a1a1aa',
  pump: '#38bdf8',
  decay: '#94a3b8',
  upper: '#f472b6',
  lower: '#60a5fa',
  gain: '#4ade80',
  loss: '#f87171',
  curve: '#facc15',
  point: '#f472b6',
  mirror: '#cbd5e1',
  rubyRod: '#be123c',
  yagRod: '#a78bfa',
};

const STYLE = `
.ls-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ls-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.ls-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.ls-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ls-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ls-frame { fill: none; stroke: var(--c-border); stroke-opacity: 0.6; }
.ls-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.35; }
.ls-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.ls-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Medium from the choice slider; an unknown value falls back to Nd:YAG. */
export function mediumOf(id: string | number): LaserMedium {
  return MEDIA[String(id)] ?? MEDIA.yag;
}

/** Short Indonesian name of the medium. */
export function shortName(m: LaserMedium): string {
  return m.levels === 3 ? 'rubi' : 'Nd:YAG';
}

/** Colour of the laser line: visible red for ruby, grey for the invisible infrared Nd:YAG line. */
export function laserColor(m: LaserMedium): string {
  return m.levels === 3 ? COLORS.ruby : COLORS.infrared;
}

/** Wavelength in nm as shown: "694,3" for ruby, "1064" for Nd:YAG. */
export function wavelengthNm(m: LaserMedium): string {
  return m.levels === 3 ? fixed(m.wavelength * 1e9, 1) : String(Math.round(m.wavelength * 1e9));
}

/** Whether the laser line can be seen, e.g. "merah, tampak" or "inframerah, tidak tampak". */
export function visibilityText(m: LaserMedium): string {
  return m.levels === 3 ? 'merah, tampak' : 'inframerah, tidak tampak';
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

/** Text with subscripts written as "_{...}", drawn with a halo so it stays readable over lines. */
export function rich(
  layer: SVGElement,
  cls: string,
  x: number,
  y: number,
  content: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
  fill?: string,
): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} ls-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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
  return text;
}

/** Line with an arrow head at its end, dashed for the decays and the invisible infrared line. */
export function dashedArrow(view: View3d, from: Vec3, to: Vec3, color: string, width = 1.4): void {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [ux, uy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const neck = (side: number): Vec3 => [to[0] - ux * 8 - uy * side, to[1] - uy * 8 + ux * side, to[2]];
  view.line([from, neck(0)], color, width, { dash: '4 3', bias: 200 });
  view.face([to, neck(4.5), neck(-4.5)], color, { bias: 201 });
}

/**
 * A photon: a short upright sine wave from `start` along the angle `angle` (rad in the picture plane, 0 = to the right, positive = up),
 * `length` long, ending in a small arrow head. `dashed` draws the invisible infrared photons.
 */
export function photon(view: View3d, start: Vec3, length: number, angle: number, color: string, { dashed = false, opacity = 1 } = {}): void {
  const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
  const body = length - 6;
  const p = (along: number, across: number): Vec3 => [start[0] + ux * along - uy * across, start[1] + uy * along + ux * across, start[2]];
  const wave = Array.from({ length: 25 }, (_, i) => p((body * i) / 24, 3 * Math.sin((2 * Math.PI * body * i) / 24 / 9)));
  view.line(wave, color, 1.8, { bias: 300, opacity, ...(dashed ? { dash: '3 2' } : {}) });
  view.face([p(length, 0), p(body, 3.5), p(body, -3.5)], color, { bias: 301, opacity });
}

/** Solid round bar between two points; only the sides and the end facing the camera are drawn. */
export function bar(view: View3d, from: Vec3, to: Vec3, radius: number, color: string, options: PaintOptions = {}): void {
  const axis = to.map((value, i) => value - from[i]);
  const length = Math.hypot(...axis);
  const [ax, ay, az] = axis.map((value) => value / length);
  const side: Vec3 = Math.abs(az) > 0.9 ? [1, 0, 0] : [-ay, ax, 0];
  const other: Vec3 = [ay * side[2] - az * side[1], az * side[0] - ax * side[2], ax * side[1] - ay * side[0]];
  const parts = 16;
  const out = (angle: number, size: number): Vec3 => {
    const [c, s] = [size * Math.cos(angle), size * Math.sin(angle)];
    return [side[0] * c + other[0] * s, side[1] * c + other[1] * s, side[2] * c + other[2] * s];
  };
  const add = (p: Vec3, d: Vec3): Vec3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  const seen = (normal: Vec3) => view.at(normal).depth > 0;
  const rim = (p: Vec3) => Array.from({ length: parts }, (_, i) => add(p, out((2 * Math.PI * i) / parts, radius)));
  const [start, end] = [rim(from), rim(to)];
  for (let i = 0; i < parts; i += 1) {
    const normal = out((2 * Math.PI * (i + 0.5)) / parts, 1);
    if (!seen(normal)) continue;
    const next = (i + 1) % parts;
    view.face([start[i], start[next], end[next], end[i]], shade(color, 0.72 + 0.35 * Math.max(0, normal[1]) + 0.12 * normal[2]), options);
  }
  const forward = seen([ax, ay, az]);
  view.face(forward ? end : start, shade(color, 0.9), { ...options, stroke: shade(color, 0.6), bias: (options.bias ?? 0) + 1 });
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Decimals that give `n` significant digits for a positive value (judged again after rounding, so 9.9996 -> "10,00"). */
function sigDigits(value: number, n: number): number {
  const digitsFor = (v: number) => Math.max(0, n - 1 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return digitsFor(Math.round(value * 10 ** d) / 10 ** d);
}

/** `n` significant digits (default 3) with a real minus sign; large values keep all integer digits, e.g. 1288 -> "1.288". */
export function sig(value: number, n = 3): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  return fixed(value, sigDigits(Math.abs(value), n));
}

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Scientific notation with `n` significant digits and a real minus sign, e.g. 2.861e-19 -> "2,861 × 10⁻¹⁹". */
export function sci(value: number, n = 3): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  const [mantissa, exponent] = value.toExponential(n - 1).split('e');
  const sup = String(Number(exponent)).split('').map((c) => SUPERSCRIPT[c] ?? c).join('');
  return `${fixed(Number(mantissa), n - 1)} × 10${sup}`;
}

/** Significant digits, switching to scientific notation below 0.001. */
export function sigOrSci(value: number, n = 3): string {
  return Math.abs(value) < 1e-3 && value !== 0 ? sci(value, n) : sig(value, n);
}

/** Output power with four significant digits: watts below 1000 W, kilowatts above, e.g. "763,4 W", "1,527 kW", "0 W". */
export function powerParts(value: number): { value: string; unit: string } {
  if (value === 0) return { value: '0', unit: 'W' };
  if (Math.abs(value) >= 999.95) return { value: sig(value / 1000, 4), unit: 'kW' };
  return { value: sig(value, 4), unit: 'W' };
}

export function powerText(value: number): string {
  const parts = powerParts(value);
  return `${parts.value} ${parts.unit}`;
}

/** Note shown on the Menengah and Lanjut levels. */
export const MEDIA_NOTE =
  'Data medium adalah nilai buku teks yang dibulatkan, ilustratif, bukan data satu alat: rubi λ = 694,3 nm, τ = 3 ms, σ = 2,5 × 10⁻²⁴ m², n = 1,58 × 10²⁵ m⁻³; Nd:YAG λ = 1064 nm, τ = 230 μs, σ = 2,8 × 10⁻²³ m², n = 1,38 × 10²⁶ m⁻³.';
