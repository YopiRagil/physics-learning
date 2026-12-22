// Shared drawing helpers for the Compton scenes (SVG, viewBox 0 0 400 300): photon waves whose drawn period follows the wavelength,
// the collision diagram (incident photon from the left, scattered photon above, recoil electron below), text with subscripts and a
// halo, and number formatting (Indonesian decimals, real minus sign).
import { ELECTRON_REST_ENERGY, fromEv, toEv } from '../../../core/physics/compton';
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  photonIn: '#38bdf8',
  photonOut: '#a78bfa',
  electron: '#facc15',
  shift: '#f472b6',
  angle: '#4ade80',
};

const STYLE = `
.cp-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.cp-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.cp-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.cp-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.cp-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.cp-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.cp-angle { stroke: ${COLORS.angle}; stroke-width: 1.4; fill: none; }
.cp-wave { stroke-width: 2; fill: none; stroke-linejoin: round; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

const DEG = Math.PI / 180;

/** keV <-> J, with the conversion of core/physics/compton.ts. */
export const toKev = (joule: number): number => toEv(joule) / 1000;
export const fromKev = (kev: number): number => fromEv(kev * 1000);

/**
 * Momentum of the recoil electron, keV/c, from its kinetic energy in J: p c = sqrt(K^2 + 2 K m c^2). This is the relation used inside
 * momentumResiduals() of core/physics/compton.ts, which does not export it on its own.
 */
export function electronMomentumKev(kinetic: number): number {
  return toKev(Math.sqrt(kinetic * kinetic + 2 * kinetic * ELECTRON_REST_ENERGY));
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
  const attrs: Record<string, string | number> = { class: `${cls} cp-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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

/** A filled arrow from (x0, y0) to its tip at (x1, y1). */
export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 3): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

export function line(layer: SVGElement, cls: string, x1: number, y1: number, x2: number, y2: number): void {
  layer.append(svgEl('line', { class: cls, x1: px(x1), y1: px(y1), x2: px(x2), y2: px(y2) }));
}

export function rect(layer: SVGElement, x: number, y: number, width: number, height: number, fill: string): void {
  layer.append(svgEl('rect', { x: px(x), y: px(y), width: Math.max(0, width).toFixed(2), height: px(height), fill }));
}

/** A photon: a sine wave of the given period from (x0, y0) along `angle` (degrees, counterclockwise from +x), with an arrow head. */
function photon(layer: SVGElement, x0: number, y0: number, angle: number, length: number, period: number, color: string): void {
  const ux = Math.cos(angle * DEG);
  const uy = -Math.sin(angle * DEG);
  const body = length - 9;
  const points: string[] = [];
  for (let s = 0; s <= body; s += 0.75) {
    const a = 5 * Math.sin((s / period) * 2 * Math.PI);
    points.push(`${px(x0 + ux * s - uy * a)},${px(y0 + uy * s + ux * a)}`);
  }
  layer.append(svgEl('polyline', { class: 'cp-wave', stroke: color, points: points.join(' ') }));
  arrow(layer, x0 + ux * (length - 10), y0 + uy * (length - 10), x0 + ux * length, y0 + uy * length, color, 2);
}

/** Arc around (cx, cy) from angle a0 to a1 (degrees, counterclockwise from +x, a1 > a0). */
function arc(layer: SVGElement, cx: number, cy: number, r: number, a0: number, a1: number): void {
  const p = (a: number) => `${px(cx + r * Math.cos(a * DEG))},${px(cy - r * Math.sin(a * DEG))}`;
  layer.append(svgEl('path', { class: 'cp-angle', d: `M${p(a0)} A${r},${r} 0 0 0 ${p(a1)}` }));
}

export interface CollisionDrawing {
  cx: number;
  cy: number;
  /** Lengths of the photon waves and of the electron arrow, px. */
  photonLength: number;
  electronLength: number;
  /** Drawn periods of the two waves, px (their ratio is the ratio of the wavelengths). */
  periodIn: number;
  periodOut: number;
  colorIn: string;
  colorOut: string;
  /** Scattering angle and recoil angle, degrees. */
  theta: number;
  phi: number;
  labelIn: string;
  labelOut: string;
  labelElectron: string;
  /** Text under the electron when theta = 0. */
  noRecoil: string;
  showPhi: boolean;
  /** Moment of the run, 0 (photon far away) to 1; at 1 the whole paths are drawn. The collision is at HIT. */
  moment: number;
}

/** Fraction of the run at which the photon meets the electron, and length of the run in s. */
export const HIT = 0.4;
export const RUN = 5;
/** Length of the photon while it moves, px. */
const PACKET = 34;

/** From this scattering angle (degrees) on, the scattered photon is drawn slightly higher to keep clear of the incident photon. */
export const LIFT_FROM = 150;

export function drawCollision(layer: SVGElement, d: CollisionDrawing): void {
  const { cx, cy, theta, phi } = d;
  const gap = 14;
  const reach = gap + d.photonLength;
  const moving = d.moment < 1;
  const before = d.moment < HIT;
  if (theta === 0) {
    // the photon passes straight on: one unchanged wave above the electron, which stays where it is
    if (moving) photon(layer, cx - reach + (2 * reach - PACKET) * d.moment, cy - 16, 0, PACKET, d.periodIn, d.colorIn);
    else photon(layer, cx - reach, cy - 16, 0, 2 * reach, d.periodIn, d.colorIn);
    layer.append(svgEl('circle', { cx, cy, r: 5, fill: COLORS.electron }));
    rich(layer, 'cp-text', cx - reach, cy - 28, d.labelIn, 'start', d.colorIn);
    rich(layer, 'cp-text', cx, cy + 20, d.noRecoil, 'middle');
    return;
  }

  line(layer, 'cp-guide', cx, cy, cx + reach, cy);
  if (!moving) photon(layer, cx - reach, cy, 0, d.photonLength, d.periodIn, d.colorIn);
  rich(layer, 'cp-text', cx - reach, cy + 20, d.labelIn, 'start', d.colorIn);
  if (before) {
    photon(layer, cx - reach + ((d.photonLength + gap - PACKET) * d.moment) / HIT, cy, 0, PACKET, d.periodIn, d.colorIn);
    layer.append(svgEl('circle', { cx, cy, r: 5, fill: COLORS.electron }));
    return;
  }
  const way = (d.moment - HIT) / (1 - HIT); // 0 at the collision, 1 at the end

  // scattered photon; close to backscatter it is shifted up (same direction) so that it does not cover the incident photon
  const ux = Math.cos(theta * DEG);
  const uy = -Math.sin(theta * DEG);
  const lift = theta >= LIFT_FROM ? 13 : 0;
  const start = gap + (moving ? way * (d.photonLength - PACKET) : 0);
  photon(layer, cx + ux * start, cy + uy * start - lift, theta, moving ? PACKET : d.photonLength, d.periodOut, d.colorOut);
  const tipX = cx + ux * reach;
  const tipY = cy + uy * reach - lift;
  if (theta >= 150) rich(layer, 'cp-text', Math.min(tipX, cx - reach), tipY - 11, d.labelOut, 'start', d.colorOut);
  else if (theta === 90) rich(layer, 'cp-text', tipX, tipY - 6, d.labelOut, 'middle', d.colorOut);
  else rich(layer, 'cp-text', tipX + (ux > 0 ? 6 : -6), tipY + (Math.abs(ux) > 0.9 ? 1 : -2), d.labelOut, ux > 0 ? 'start' : 'end', d.colorOut);

  // angle theta: near the electron, or farther out when the opening is narrow
  const narrow = theta <= 15;
  const thetaR = narrow ? reach - 6 : theta <= 30 ? d.photonLength * 0.72 : 24;
  arc(layer, cx, cy, thetaR, 0, theta);
  const labelR = thetaR + 9;
  const labelAngle = theta <= 30 ? theta / 2 : Math.min(theta / 2, 60);
  // at 15 degrees there is no room between the wave and the forward line: the label goes past the end of that line
  if (narrow) rich(layer, 'cp-strong', cx + reach + 9, cy + 2, 'θ', 'middle', COLORS.angle);
  else rich(layer, 'cp-strong', cx + labelR * Math.cos(labelAngle * DEG), cy - labelR * Math.sin(labelAngle * DEG) + 4, 'θ', 'middle', COLORS.angle);

  // recoil electron below the forward direction
  const ex = Math.cos(phi * DEG);
  const ey = Math.sin(phi * DEG);
  layer.append(svgEl('circle', { cx, cy, r: 5, fill: 'none', stroke: COLORS.electron, 'stroke-width': 1.2, 'stroke-dasharray': '2 2' }));
  const electronWay = 8 + (d.electronLength - 8) * way;
  arrow(layer, cx + ex * 8, cy + ey * 8, cx + ex * electronWay, cy + ey * electronWay, COLORS.electron, 3);
  const ballR = electronWay + 7;
  layer.append(svgEl('circle', { cx: px(cx + ex * ballR), cy: px(cy + ey * ballR), r: 5, fill: COLORS.electron }));
  if (way > 0.5) rich(layer, 'cp-text', cx + ex * ballR + 9, cy + ey * ballR + 4, d.labelElectron, 'start', COLORS.electron);
  if (d.showPhi && phi > 0) {
    arc(layer, cx, cy, 30, -phi, 0);
    // inside the opening when it is wide enough, otherwise just below the electron arrow
    const a = phi >= 35 ? phi / 2 : phi + 20;
    const r = phi >= 35 ? 40 : 36;
    rich(layer, 'cp-strong', cx + r * Math.cos(a * DEG), cy + r * Math.sin(a * DEG) + 4, 'φ', 'middle', COLORS.angle);
  }
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Energy in keV (or momentum in keV/c): 4 decimals when the incident photon is below 100 keV, otherwise 3; exact zero as "0". */
export function kev(value: number, incidentKev: number): string {
  return value === 0 ? '0' : fixed(value, incidentKev < 100 ? 4 : 3);
}

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Four significant digits: plain from 0.1 up, scientific below, e.g. 1.2955 -> "1,296", 4.4115e-6 -> "4,411 × 10⁻⁶". */
export function ratio(value: number): string {
  if (value === 0) return '0';
  if (value >= 0.1) return fixed(value, value >= 1 ? 3 : 4);
  const [mantissa, exponent] = value.toExponential(3).split('e');
  const sup = String(Number(exponent)).split('').map((c) => SUPERSCRIPT[c] ?? c).join('');
  return `${fixed(Number(mantissa), 3)} × 10${sup}`;
}

/** Cosine for a formula line, 4 decimals, bracketed when negative (e.g. "(−0,7071)"). */
export function cosText(theta: number): string {
  const text = fixed(Math.cos(theta * DEG), 4);
  return text.startsWith('−') ? `(${text})` : text;
}

export const MODEL_NOTE =
  'Elektron dianggap bebas dan mula-mula diam. Peluang tiap sudut hamburan (rumus Klein–Nishina) tidak dimodelkan. Hasil dihitung dari angka sebelum dibulatkan.';
