// Drawing helpers shared by the three fluid-statics scenes (SVG, viewBox 0 0 400 300).
import { LIQUIDS } from '../../../core/physics/constants.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

export function svgEl(tag, attrs = {}, text) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  if (text !== undefined) el.textContent = text;
  return el;
}

/** Fill color of a liquid choice, e.g. liquidColor('raksa'). */
export function liquidColor(id) {
  return LIQUIDS[id]?.color ?? '#38bdf8';
}

/**
 * Polygon points for an arrow from (x0, y0) to its tip at (x1, y1). Returns '' for a zero-length arrow so
 * the caller can hide it.
 */
export function arrowPoints(x0, y0, x1, y1, thickness = 5) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const length = Math.hypot(dx, dy);
  if (length < 0.5) return '';
  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const headLength = Math.min(11, length * 0.6);
  const half = thickness / 2;
  const wing = half + 4;
  const neckX = x1 - ux * headLength;
  const neckY = y1 - uy * headLength;
  return [
    [x0 + nx * half, y0 + ny * half],
    [neckX + nx * half, neckY + ny * half],
    [neckX + nx * wing, neckY + ny * wing],
    [x1, y1],
    [neckX - nx * wing, neckY - ny * wing],
    [neckX - nx * half, neckY - ny * half],
    [x0 - nx * half, y0 - ny * half],
  ].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
}

/** SVG <text> with a subscript, e.g. subLabel('F', 'A') draws F with a small A below the baseline. */
export function subLabel(base, sub, attrs = {}, tail = '') {
  const text = svgEl('text', attrs);
  text.append(base);
  const small = svgEl('tspan', { 'font-size': '70%', dy: 3 }, sub);
  text.append(small);
  if (tail) text.append(svgEl('tspan', { dy: -3 }, tail));
  return text;
}

const STYLE = `
.fs-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.fs-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.fs-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.fs-wall { stroke: var(--c-stage-muted); stroke-width: 3; fill: none; stroke-linejoin: round; }
.fs-surface { stroke: var(--c-stage-text); stroke-width: 1; stroke-dasharray: 4 3; opacity: 0.6; }
.fs-floor { stroke: var(--c-ground); stroke-width: 3; }
.fs-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.fs-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.fs-cube { fill: var(--c-body-b); stroke: #7c2d12; stroke-width: 1.5; }
.fs-weight { fill: #fb7185; }
.fs-buoy { fill: var(--c-force); }
.fs-normal { fill: #4ade80; }
.fs-liquid { opacity: 0.35; }
.fs-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
`;

/** Creates the scene root with shared styles and an empty SVG. `reduceMotion` turns the CSS glide off. */
export function mountSvg(host, ariaLabel, reduceMotion) {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;';
  const style = document.createElement('style');
  style.textContent = STYLE + (reduceMotion ? '' : '.fs-glide { transition: transform 0.5s ease; }');
  const svg = svgEl('svg', {
    viewBox: '0 0 400 300',
    preserveAspectRatio: 'xMidYMid meet',
    role: 'img',
    'aria-label': ariaLabel,
  });
  svg.style.cssText = 'width:100%;height:100%;display:block;';
  root.append(style, svg);
  host.append(root);
  return { root, svg };
}
