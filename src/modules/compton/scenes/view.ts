// Shared drawing helpers for the Compton scenes (SVG, viewBox 0 0 400 300): photon waves whose drawn period follows the wavelength,
// the 3D collision (incident photon from the left, scattered photon above, recoil electron below), text with subscripts and a
// halo, and number formatting (Indonesian decimals, real minus sign).
import { ELECTRON_REST_ENERGY, fromEv, toEv } from '../../../core/physics/compton';
import { formatFixed } from '../../../core/format';
import { arc, BEHIND } from '../../../core/picture3d';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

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

/** A curve in the xy plane made solid: a band from depth `back` to `front` with a bright front edge. */
export function ribbon(view: View3d, points: [number, number][], back: number, front: number, color: string, bias = 0): void {
  for (let i = 1; i < points.length; i += 1) {
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
    const light = 0.45 + (0.3 * Math.abs(x1 - x0)) / (Math.hypot(x1 - x0, y1 - y0) || 1);
    view.face([[x0, y0, back], [x1, y1, back], [x1, y1, front], [x0, y0, front]], shade(color, light), { bias });
  }
  view.line(points.map(([x, y]): Vec3 => [x, y, front]), color, 2, { bias: bias + 40 });
}

/** Thin dark board behind the things drawn in the xy plane. */
export function board(view: View3d, x0: number, x1: number, y0: number, y1: number, z: number): void {
  view.box([(x0 + x1) / 2, (y0 + y1) / 2, z - 3], [x1 - x0, y1 - y0, 6], '#1e293b', { bias: BEHIND });
}

const THICK = 4; // px, half the depth of a photon band

/** A photon: a wavy band of the given period from (x0, y0) along `angle` (degrees, counterclockwise from +x), with an arrow head. */
function photon(view: View3d, x0: number, y0: number, angle: number, length: number, period: number, color: string): void {
  const [ux, uy] = [Math.cos(angle * DEG), Math.sin(angle * DEG)];
  const body = length - 9;
  const step = Math.min(3, period / 7);
  const points: [number, number][] = [];
  for (let s = 0; s <= body; s += step) {
    const a = 5 * Math.sin((s / period) * 2 * Math.PI);
    points.push([x0 + ux * s + uy * a, y0 + uy * s - ux * a]);
  }
  ribbon(view, points, -THICK, THICK, color);
  view.arrow([x0 + ux * (length - 10), y0 + uy * (length - 10), 0], [x0 + ux * length, y0 + uy * length, 0], color, 2, { bias: 60 });
}

const angleMark = (view: View3d, r: number, a0: number, a1: number) => view.line(arc([0, 0, THICK], r, a0 * DEG, a1 * DEG), COLORS.angle, 1.6, { bias: 80 });

export interface CollisionDrawing {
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

/** The electron rests at the world origin; everything happens in the xy plane, in front of a board. */
export function drawCollision(view: View3d, d: CollisionDrawing): void {
  const { theta, phi } = d;
  const gap = 14;
  const reach = gap + d.photonLength;
  const moving = d.moment < 1;
  const before = d.moment < HIT;
  const electron = (x: number, y: number) => view.ball([x, y, 0], 6, COLORS.electron, { bias: 100 });
  board(view, -reach - 4, reach + 4, -66, reach + 2, -14);
  if (theta === 0) {
    // the photon passes straight on: one unchanged wave above the electron, which stays where it is
    if (moving) photon(view, -reach + (2 * reach - PACKET) * d.moment, 16, 0, PACKET, d.periodIn, d.colorIn);
    else photon(view, -reach, 16, 0, 2 * reach, d.periodIn, d.colorIn);
    electron(0, 0);
    view.label([-reach, 28, 0], 'cp-text', d.labelIn, { anchor: 'start', fill: d.colorIn });
    view.label([0, -20, 0], 'cp-text', d.noRecoil);
    return;
  }

  view.line([[0, 0, 0], [reach, 0, 0]], '#94a3b8', 1, { dash: '3 3', bias: -100 });
  if (!moving) photon(view, -reach, 0, 0, d.photonLength, d.periodIn, d.colorIn);
  view.label([-reach, -20, 0], 'cp-text', d.labelIn, { anchor: 'start', fill: d.colorIn });
  if (before) {
    photon(view, -reach + ((d.photonLength + gap - PACKET) * d.moment) / HIT, 0, 0, PACKET, d.periodIn, d.colorIn);
    electron(0, 0);
    return;
  }
  const way = (d.moment - HIT) / (1 - HIT); // 0 at the collision, 1 at the end

  // scattered photon; close to backscatter it is shifted up (same direction) so that it does not cover the incident photon
  const ux = Math.cos(theta * DEG);
  const uy = Math.sin(theta * DEG);
  const lift = theta >= LIFT_FROM ? 13 : 0;
  const start = gap + (moving ? way * (d.photonLength - PACKET) : 0);
  photon(view, ux * start, uy * start + lift, theta, moving ? PACKET : d.photonLength, d.periodOut, d.colorOut);
  const tipX = ux * reach;
  const tipY = uy * reach + lift;
  const out = { fill: d.colorOut };
  if (theta >= 150) view.label([Math.min(tipX, -reach), tipY + 11, 0], 'cp-text', d.labelOut, { ...out, anchor: 'start' });
  else if (theta === 90) view.label([tipX, tipY + 6, 0], 'cp-text', d.labelOut, out);
  else view.label([tipX, tipY, 0], 'cp-text', d.labelOut, { ...out, dx: ux > 0 ? 6 : -6, dy: Math.abs(ux) > 0.9 ? 1 : -2, anchor: ux > 0 ? 'start' : 'end' });

  // angle theta: near the electron, or farther out when the opening is narrow
  const narrow = theta <= 15;
  const thetaR = narrow ? reach - 6 : theta <= 30 ? d.photonLength * 0.72 : 24;
  angleMark(view, thetaR, 0, theta);
  const labelR = thetaR + 9;
  const labelAngle = theta <= 30 ? theta / 2 : Math.min(theta / 2, 60);
  const mark = { dy: 4, fill: COLORS.angle };
  // at 15 degrees there is no room between the wave and the forward line: the label goes past the end of that line
  if (narrow) view.label([reach + 9, 2, 0], 'cp-strong', 'θ', mark);
  else view.label([labelR * Math.cos(labelAngle * DEG), labelR * Math.sin(labelAngle * DEG), 0], 'cp-strong', 'θ', mark);

  // recoil electron below the forward direction
  const ex = Math.cos(phi * DEG);
  const ey = -Math.sin(phi * DEG);
  view.line(arc([0, 0, 0], 6), COLORS.electron, 1.2, { dash: '2 2', bias: 90 });
  const electronWay = 8 + (d.electronLength - 8) * way;
  view.arrow([ex * 8, ey * 8, 0], [ex * electronWay, ey * electronWay, 0], COLORS.electron, 3, { bias: 95 });
  const ballR = electronWay + 7;
  electron(ex * ballR, ey * ballR);
  if (way > 0.5) view.label([ex * ballR, ey * ballR, 0], 'cp-text', d.labelElectron, { dx: 10, dy: 4, anchor: 'start', fill: COLORS.electron });
  if (d.showPhi && phi > 0) {
    angleMark(view, 30, -phi, 0);
    // inside the opening when it is wide enough, otherwise just below the electron arrow
    const a = phi >= 35 ? phi / 2 : phi + 20;
    const r = phi >= 35 ? 40 : 36;
    view.label([r * Math.cos(a * DEG), -r * Math.sin(a * DEG), 0], 'cp-strong', 'φ', mark);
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
