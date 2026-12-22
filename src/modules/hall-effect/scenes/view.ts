// Shared drawing helpers for the hall-effect scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, arrows, the
// symbol for a field out of the page, carriers with their sign, and number formatting (Indonesian decimals, real minus sign,
// three significant digits, SI prefixes and scientific notation). Slider values are converted to SI here so every scene
// converts the same way (current mA -> A, field mT -> T, thickness μm -> m).
import { formatFixed } from '../../../core/format';
import { MATERIALS, SLAB_WIDTH, type Material } from '../../../core/physics/hall-effect';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  current: '#fbbf24',
  field: '#38bdf8',
  force: '#f472b6',
  electric: '#4ade80',
  electron: '#60a5fa',
  hole: '#f87171',
  curve: '#facc15',
  point: '#f472b6',
  slab: '#94a3b8',
};

const STYLE = `
.he-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.he-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.he-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.he-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.he-big { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
.he-sign { font: 700 9px var(--font-body); fill: #0f172a; }
.he-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.he-sign.he-halo { stroke: none; }
.he-frame { fill: none; stroke: var(--c-border); stroke-opacity: 0.6; }
.he-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.35; }
.he-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.he-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.he-wire { fill: none; stroke: #cbd5e1; stroke-width: 1.6; stroke-linejoin: round; }
`;

type MaterialId = 'copper' | 'nsi' | 'psi';
export const MATERIAL_IDS: MaterialId[] = ['copper', 'nsi', 'psi'];

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Material from the choice slider; an unknown value falls back to n-type silicon (the default). */
export function materialOf(id: string | number): Material {
  return MATERIALS[String(id)] ?? MATERIALS.nsi;
}

/** Slider values in SI: current mA -> A, field mT -> T, thickness μm -> m. */
export const toAmpere = (mA: number): number => mA / 1000;
export const toTesla = (mT: number): number => mT / 1000;
export const toMetre = (um: number): number => um * 1e-6;

/** Carrier name in Indonesian. */
export function carrierName(m: Material): string {
  return m.sign < 0 ? 'elektron' : 'lubang';
}

export function carrierColor(m: Material): string {
  return m.sign < 0 ? COLORS.electron : COLORS.hole;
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
  const attrs: Record<string, string | number> = { class: `${cls} he-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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
export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 3): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

/** Symbol for a field out of the page: a circle with a dot. */
export function fieldOut(layer: SVGElement, x: number, y: number, r = 4, opacity = 1): void {
  layer.append(
    svgEl('circle', { cx: px(x), cy: px(y), r, fill: 'none', stroke: COLORS.field, 'stroke-width': 1.2, opacity }),
    svgEl('circle', { cx: px(x), cy: px(y), r: Math.max(1, r * 0.3), fill: COLORS.field, opacity }),
  );
}

/** A charge carrier (circle with − or +). */
export function carrier(layer: SVGElement, x: number, y: number, sign: -1 | 1, r = 6): void {
  layer.append(
    svgEl('circle', { cx: px(x), cy: px(y), r, fill: sign < 0 ? COLORS.electron : COLORS.hole, stroke: '#0f172a', 'stroke-width': 1 }),
    svgEl('text', { class: 'he-sign', x: px(x), y: px(y + 3.2), 'text-anchor': 'middle' }, sign < 0 ? '−' : '+'),
  );
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Decimals that give three significant digits for a positive value (judged again after rounding, so 9.999 -> "10,0"). */
function sigDigits(value: number): number {
  const digitsFor = (v: number) => Math.max(0, 2 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return digitsFor(Math.round(value * 10 ** d) / 10 ** d);
}

/** Three significant digits with a real minus sign, e.g. 0.012 -> "0,0120", 15.6 -> "15,6". */
export function sig3(value: number): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  return fixed(value, sigDigits(Math.abs(value)));
}

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Scientific notation with three significant digits and a real minus sign, e.g. -6.24e-4 -> "−6,24 × 10⁻⁴". */
export function sci3(value: number): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  const [mantissa, exponent] = value.toExponential(2).split('e');
  const sup = String(Number(exponent)).split('').map((c) => SUPERSCRIPT[c] ?? c).join('');
  return `${fixed(Number(mantissa), 2)} × 10${sup}`;
}

/** Three significant digits, switching to scientific notation below 0.001. */
export function sig3OrSci(value: number): string {
  return Math.abs(value) < 1e-3 && value !== 0 ? sci3(value) : sig3(value);
}

const PREFIXES: [number, string][] = [
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'μ'],
  [1e-9, 'n'],
  [1e-12, 'p'],
  [1e-15, 'f'],
];

/**
 * Value with an SI prefix and three significant digits, e.g. (0.00624, 'V') -> { value: '6,24', unit: 'mV' }. With `plus` a
 * positive value gets an explicit "+" (used for the Hall voltage, whose sign tells the carrier type). `smallest` is the
 * smallest prefix factor allowed; below it the value keeps that prefix with more decimals. `minMantissa` (default 1) is the
 * smallest number shown before a prefix; with 0.1 a value from 0.1 to 1 keeps the larger prefix, e.g. 0.734 nV, not 734 pV.
 */
export function siParts(value: number, unit: string, plus = false, smallest = 1e-15, minMantissa = 1): { value: string; unit: string } {
  if (value === 0 || !Number.isFinite(value)) return { value: formatFixed(value, 0), unit };
  const abs = Math.abs(value);
  const allowed = PREFIXES.filter((p) => p[0] >= smallest);
  let chosen = allowed[allowed.length - 1];
  for (const p of allowed) {
    if (abs / p[0] >= minMantissa) {
      chosen = p;
      break;
    }
  }
  // 999.96 mV rounds to "1.000 mV": move up one prefix
  let index = PREFIXES.indexOf(chosen);
  const d = sigDigits(abs / chosen[0]);
  if (index > 0 && Math.round((abs / chosen[0]) * 10 ** d) / 10 ** d >= 1000) index -= 1;
  const [factor, prefix] = PREFIXES[index];
  const text = sig3(value / factor);
  return { value: plus && value > 0 ? `+${text}` : text, unit: `${prefix}${unit}` };
}

/** siParts joined into one string, e.g. "+6,24 mV". */
export function si(value: number, unit: string, plus = false, smallest = 1e-15): string {
  const parts = siParts(value, unit, plus, smallest);
  return `${parts.value} ${parts.unit}`;
}

/**
 * A Hall voltage with a prefix from pV to V, three significant digits and numbers from 0.1 up before the prefix, so copper at
 * 10 mA and 100 mT reads "0,734 nV" (as in the spec) and the smallest corner "1,47 pV". `plus` adds "+" to positive values.
 */
export function hallParts(value: number, plus = true): { value: string; unit: string } {
  return siParts(value, 'V', plus, 1e-12, 0.1);
}

export function hallText(value: number, plus = true): string {
  const parts = hallParts(value, plus);
  return `${parts.value} ${parts.unit}`;
}

/** Note shown on every level. */
export const MODEL_NOTE =
  'Model satu pembawa muatan dengan n dan μ tetap; nilai bahan dibulatkan dan ilustratif, bukan data satu sampel. Pada silikon nyata n dan μ bergantung pada doping dan suhu.';

/** Why copper gives such a tiny Hall voltage. */
export const COPPER_NOTE = 'Tembaga memberi tegangan Hall sangat kecil karena n-nya sangat besar; itulah sebabnya sensor Hall umumnya dibuat dari semikonduktor.';

/** The same copper sentence split into two short lines for the stage. */
export const COPPER_STAGE_LINES: [string, string] = ['Tembaga: V_{H} sangat kecil karena n sangat besar;', 'itulah sebabnya sensor Hall umumnya dibuat dari semikonduktor.'];

/** Slab width as shown, e.g. "4 mm". */
export const WIDTH_TEXT = `${formatFixed(SLAB_WIDTH * 1000, 0)} mm`;

/** Hall coefficient in scientific notation with an explicit "+" for holes. */
export function hallCoefficientText(value: number): string {
  return value > 0 ? `+${sci3(value)}` : sci3(value);
}
