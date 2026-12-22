// Shared drawing helpers for the laser scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, arrows, photons drawn
// as short wave packets, and number formatting (Indonesian decimals, real minus sign, a chosen number of significant digits,
// scientific notation). The ruby laser line (694,3 nm) is visible deep red; the Nd:YAG line (1064 nm) is infrared and invisible,
// so it is drawn as a dashed grey wave and never in red.
import { formatFixed } from '../../../core/format';
import { MEDIA, type LaserMedium } from '../../../core/physics/laser';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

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
.ls-level { stroke: var(--c-stage-text); stroke-width: 2; stroke-linecap: round; }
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

/** A filled arrow from (x0, y0) to the tip (x1, y1); nothing is drawn for a zero-length arrow. */
export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 3, opacity = 1): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color, opacity }));
}

/**
 * A photon: a short sine wave from (x0, y0) along the angle `angle` (radians, 0 = to the right, positive = down on screen),
 * `length` long, ending in a small arrow head. `phase` shifts the wave (radians). `dashed` draws the invisible infrared photons.
 */
export function photon(layer: SVGElement, x0: number, y0: number, length: number, angle: number, color: string, phase = 0, dashed = false): void {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const nx = -uy;
  const ny = ux;
  const body = length - 6;
  const parts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const s = (body * i) / 24;
    const a = 3 * Math.sin((2 * Math.PI * s) / 9 + phase);
    parts.push(`${i === 0 ? 'M' : 'L'}${px(x0 + ux * s + nx * a)} ${px(y0 + uy * s + ny * a)}`);
  }
  const attrs: Record<string, string | number> = { d: parts.join(' '), fill: 'none', stroke: color, 'stroke-width': 1.6, 'stroke-linecap': 'round' };
  if (dashed) attrs['stroke-dasharray'] = '3 2';
  layer.append(svgEl('path', attrs));
  const hx = x0 + ux * length;
  const hy = y0 + uy * length;
  const bx = x0 + ux * body;
  const by = y0 + uy * body;
  layer.append(svgEl('polygon', { points: `${px(hx)},${px(hy)} ${px(bx + nx * 3.5)},${px(by + ny * 3.5)} ${px(bx - nx * 3.5)},${px(by - ny * 3.5)}`, fill: color }));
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
