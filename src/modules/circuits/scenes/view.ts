// Shared drawing helpers for the DC circuit scenes (SVG, viewBox 0 0 400 300): batteries, resistors, a lamp, wires, current
// arrows and "charge dots" that travel along a wire path. The dots are only a visual cue for the direction (conventional
// current, from the + terminal) and the relative size of the current; their positions come from a phase variable that the
// scene advances, never from integrating physics.
import { formatNumber } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export type Pt = [number, number];

export const COLORS = { plus: '#f87171', minus: '#60a5fa', lamp: '#fde047' };

const STYLE = `
.ck-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ck-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.ck-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ck-volt { fill: #38bdf8; font: 600 11px var(--font-body); }
.ck-amp { fill: #fbbf24; font: 600 11px var(--font-body); }
.ck-watt { fill: #fb923c; font: 600 11px var(--font-body); }
.ck-big { font: 700 15px var(--font-body); }
.ck-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ck-wire { fill: none; stroke: #94a3b8; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.ck-resistor { fill: none; stroke: #fb923c; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.ck-dot { fill: #fbbf24; stroke: #1e293b; stroke-width: 0.8; }
.ck-gap { fill: var(--c-stage); }
.ck-node { fill: #94a3b8; }
.ck-plate { stroke: #e2e8f0; stroke-linecap: round; }
.ck-arrow { fill: #fbbf24; stroke: #1e293b; stroke-width: 1; stroke-linejoin: round; }
.ck-ref { fill: none; stroke: var(--c-stage-muted); stroke-width: 1.3; stroke-linejoin: round; }
.ck-lamp-line { fill: none; stroke: #e2e8f0; stroke-width: 2; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Number with about three significant digits and no trailing zeros, e.g. 0,083 / 1,2 / 12,5 / 144; real minus sign. */
export function num(value: number): string {
  const a = Math.abs(value);
  if (!Number.isFinite(value)) return '–';
  if (a < 1e-9) return '0';
  const digits = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
  return formatNumber(value, digits).replace('-', '−');
}

/** Like num() but with an explicit + for positive values (a value that rounds to zero gets no sign). */
export function signed(value: number): string {
  const text = num(value);
  if (text === '0') return '0';
  return value > 0 ? `+${text}` : text;
}

/** Smallest current treated as "no current" (A); below it no dots and no arrow are drawn. */
export const ZERO_CURRENT = 1e-6;

/**
 * Dot speed along the wire in px/s: grows with the square root of the current (SPEED_SCALE px/s at 1 A), so that currents from
 * 0.01 A to 72 A stay visibly different, but never slower than MIN_SPEED for a non-zero current (tiny currents stay visible)
 * and never faster than MAX_SPEED. Positive current moves the dots along the path direction, negative against it, zero stops them.
 */
export const SPEED_SCALE = 30;
export const MIN_SPEED = 6;
export const MAX_SPEED = 260;
export function dotSpeed(current: number): number {
  const a = Math.abs(current);
  if (!Number.isFinite(current) || a < ZERO_CURRENT) return 0;
  return Math.sign(current) * Math.min(MAX_SPEED, Math.max(MIN_SPEED, SPEED_SCALE * Math.sqrt(a)));
}

/** Lamp brightness 0..1 from its power: proportional up to FULL_POWER, never below a faint glow while P > 0. */
export const LAMP_FULL_POWER = 24;
export function lampBrightness(power: number): number {
  if (!(power > 0)) return 0;
  return Math.min(1, Math.max(0.06, power / LAMP_FULL_POWER));
}

/** Joins point lists into one path, dropping consecutive duplicates (so a resistor's end points are not repeated). */
export function chain(...parts: Pt[][]): Pt[] {
  const out: Pt[] = [];
  for (const part of parts) {
    for (const pt of part) {
      const last = out[out.length - 1];
      if (!last || Math.hypot(pt[0] - last[0], pt[1] - last[1]) > 0.01) out.push(pt);
    }
  }
  return out;
}

/** Resistor symbol from a to b: straight leads and a zigzag in between. Includes both end points. */
export function zigzag(a: Pt, b: Pt, amplitude = 7, teeth = 6, lead = 9): Pt[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const span = length - 2 * lead;
  const points: Pt[] = [a, [a[0] + ux * lead, a[1] + uy * lead]];
  for (let i = 0; i < teeth; i += 1) {
    for (const k of [0.25, 0.75]) {
      const t = lead + (span * (i + k)) / teeth;
      const side = k < 0.5 ? 1 : -1;
      points.push([a[0] + ux * t + nx * amplitude * side, a[1] + uy * t + ny * amplitude * side]);
    }
  }
  points.push([b[0] - ux * lead, b[1] - uy * lead], b);
  return points;
}

function pointsAttr(points: Pt[]): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** A wire (grey polyline) through the given points. */
export function drawWire(layer: SVGElement, points: Pt[]): SVGPolylineElement {
  const line = svgEl('polyline', { class: 'ck-wire', points: pointsAttr(points) });
  layer.append(line);
  return line;
}

/** A resistor symbol (orange zigzag) through the given points. */
export function drawResistor(layer: SVGElement, points: Pt[]): SVGPolylineElement {
  const line = svgEl('polyline', { class: 'ck-resistor', points: pointsAttr(points) });
  layer.append(line);
  return line;
}

export function drawNode(layer: SVGElement, x: number, y: number): void {
  layer.append(svgEl('circle', { class: 'ck-node', cx: x, cy: y, r: 3.8 }));
}

export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start'): SVGTextElement {
  const text = svgEl('text', { class: `${cls} ck-halo`, x, y, 'text-anchor': anchor }, content);
  layer.append(text);
  return text;
}

/** Half the distance between a battery's two plates: the wire is open between y - BAT and y + BAT. */
export const BAT = 8;

export type Polarity = 'up' | 'down' | 'none';

export interface Battery {
  /** up: + plate on top, down: + plate at the bottom, none: both plates dim and no signs (0 V). */
  setPolarity(polarity: Polarity): void;
}

/**
 * A battery symbol on a vertical wire centered at (x, y). The wire must stop at y - BAT and y + BAT; a background patch
 * hides any wire drawn through the gap. `signSide` (+1 right, -1 left) says on which side the + and − signs are written.
 */
export function createBattery(layer: SVGElement, x: number, y: number, signSide: 1 | -1): Battery {
  const patch = svgEl('rect', { class: 'ck-gap', x: x - 18, y: y - BAT + 1, width: 36, height: 2 * BAT - 2 });
  const top = svgEl('line', { class: 'ck-plate', y1: y - BAT, y2: y - BAT });
  const bottom = svgEl('line', { class: 'ck-plate', y1: y + BAT, y2: y + BAT });
  const plus = svgEl('text', { class: 'ck-strong', x: x + signSide * 20, 'text-anchor': 'middle', style: `fill:${COLORS.plus}` }, '+');
  const minus = svgEl('text', { class: 'ck-strong', x: x + signSide * 20, 'text-anchor': 'middle', style: `fill:${COLORS.minus}` }, '−');
  layer.append(patch, top, bottom, plus, minus);
  const plate = (el: SVGLineElement, half: number, width: number, opacity: number) => {
    el.setAttribute('x1', String(x - half));
    el.setAttribute('x2', String(x + half));
    el.setAttribute('stroke-width', String(width));
    el.setAttribute('opacity', String(opacity));
  };
  return {
    setPolarity(polarity) {
      if (polarity === 'none') {
        plate(top, 9, 3, 0.4);
        plate(bottom, 9, 3, 0.4);
        plus.setAttribute('visibility', 'hidden');
        minus.setAttribute('visibility', 'hidden');
        return;
      }
      plus.setAttribute('visibility', 'visible');
      minus.setAttribute('visibility', 'visible');
      const plusTop = polarity === 'up';
      plate(top, plusTop ? 15 : 8, plusTop ? 2.5 : 4.5, 1);
      plate(bottom, plusTop ? 8 : 15, plusTop ? 4.5 : 2.5, 1);
      plus.setAttribute('y', String((plusTop ? y - BAT : y + BAT) + 4.5));
      minus.setAttribute('y', String((plusTop ? y + BAT : y - BAT) + 4));
    },
  };
}

export interface Lamp {
  /** Brightness 0..1. */
  setBrightness(brightness: number): void;
}

/** A lamp symbol (circle with a cross) that glows with `brightness`. Any wire drawn behind it is hidden. */
export function createLamp(layer: SVGElement, cx: number, cy: number, r: number): Lamp {
  const halo = svgEl('circle', { cx, cy, r, fill: COLORS.lamp, opacity: 0 });
  const base = svgEl('circle', { class: 'ck-gap', cx, cy, r });
  const glow = svgEl('circle', { cx, cy, r, fill: COLORS.lamp, 'fill-opacity': 0 });
  const rim = svgEl('circle', { cx, cy, r, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 2 });
  const d = r * 0.7;
  const cross = svgEl('path', { class: 'ck-lamp-line', d: `M ${cx - d} ${cy - d} L ${cx + d} ${cy + d} M ${cx - d} ${cy + d} L ${cx + d} ${cy - d}` });
  layer.append(halo, base, glow, rim, cross);
  return {
    setBrightness(brightness) {
      const b = Math.min(1, Math.max(0, brightness));
      halo.setAttribute('r', (r + 3 + b * 12).toFixed(1));
      halo.setAttribute('opacity', (b * 0.45).toFixed(3));
      glow.setAttribute('fill-opacity', (b * 0.9).toFixed(3));
    },
  };
}

export interface CurrentArrow {
  /** Filled arrow centered at (cx, cy) along the unit direction (ux, uy), pointing the way `current` flows; hidden at zero. */
  set(cx: number, cy: number, ux: number, uy: number, current: number): void;
}

export function createCurrentArrow(layer: SVGElement, length = 26): CurrentArrow {
  const poly = svgEl('polygon', { class: 'ck-arrow' });
  layer.append(poly);
  return {
    set(cx, cy, ux, uy, current) {
      if (!Number.isFinite(current) || Math.abs(current) < ZERO_CURRENT) {
        poly.setAttribute('visibility', 'hidden');
        return;
      }
      const s = Math.sign(current) * (length / 2);
      poly.setAttribute('visibility', 'visible');
      poly.setAttribute('points', arrowPoints(cx - ux * s, cy - uy * s, cx + ux * s, cy + uy * s, 4));
    },
  };
}

/** A fixed outlined arrow marking a reference direction. */
export function drawReferenceArrow(layer: SVGElement, cx: number, cy: number, ux: number, uy: number, length = 26): void {
  const h = length / 2;
  layer.append(svgEl('polygon', { class: 'ck-ref', points: arrowPoints(cx - ux * h, cy - uy * h, cx + ux * h, cy + uy * h, 3) }));
}

/** Distance between neighbouring dots along a wire, px. */
const DOT_SPACING = 26;
const DOT_RADIUS = 3.2;

export interface Flow {
  /** Sets the route of the dots (an open path, or a closed loop when `closed`). Keeps the phase. */
  setPath(points: Pt[], closed: boolean): void;
  /** Signed current along the path direction, A. Zero hides the dots. */
  setCurrent(current: number): void;
  /** Moves the dots by dt seconds at the current speed. */
  advance(dt: number): void;
  /** Puts the dots back at their start positions. */
  reset(): void;
}

/** Evenly spaced dots that move along a polyline and wrap around at its end. */
export function createFlow(parent: SVGElement): Flow {
  const group = svgEl('g');
  parent.append(group);
  const dots: SVGCircleElement[] = [];
  let points: Pt[] = [];
  let cumulative: number[] = [0];
  let length = 0;
  let count = 0;
  let phase = 0; // 0..1 of the path length
  let speed = 0; // px/s, signed

  function pointAt(distance: number): Pt {
    let i = 1;
    while (i < cumulative.length - 1 && cumulative[i] < distance) i += 1;
    const span = cumulative[i] - cumulative[i - 1] || 1;
    const f = (distance - cumulative[i - 1]) / span;
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
  }

  function place(): void {
    for (let i = 0; i < count; i += 1) {
      const u = (phase + i / count) % 1;
      const [x, y] = pointAt(u * length);
      dots[i].setAttribute('cx', x.toFixed(1));
      dots[i].setAttribute('cy', y.toFixed(1));
    }
  }

  return {
    setPath(next, closed) {
      points = closed && next.length > 0 ? [...next, next[0]] : next;
      cumulative = [0];
      for (let i = 1; i < points.length; i += 1) {
        cumulative.push(cumulative[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
      }
      length = cumulative[cumulative.length - 1];
      count = length < 2 ? 0 : Math.max(1, Math.round(length / DOT_SPACING));
      while (dots.length < count) {
        const dot = svgEl('circle', { class: 'ck-dot', r: DOT_RADIUS });
        group.append(dot);
        dots.push(dot);
      }
      while (dots.length > count) dots.pop()?.remove();
      place();
    },
    setCurrent(current) {
      speed = dotSpeed(current);
      group.setAttribute('visibility', speed === 0 ? 'hidden' : 'visible');
    },
    advance(dt) {
      if (speed === 0 || count === 0) return;
      phase = (((phase + (speed * dt) / length) % 1) + 1) % 1;
      place();
    },
    reset() {
      phase = 0;
      place();
    },
  };
}
