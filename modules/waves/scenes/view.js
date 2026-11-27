// Scene root, shared styles and a wavelength-to-color approximation for the three wave scenes (SVG, 400x300).
import { mountSvgRoot } from '../../../core/svg.js';

export const COLORS = { wave1: '#38bdf8', wave2: '#fb923c', sum: '#e2e8f0', marker: '#facc15' };

const STYLE = `
.wv-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.wv-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.wv-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.wv-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.wv-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.wv-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.wv-wall { fill: #475569; }
`;

export function mountSvg(host, ariaLabel) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/**
 * Approximate display color (rgb string, full brightness) of visible light of the given wavelength in nm, using
 * a common piecewise approximation (after Dan Bruton). Only an approximation: real color depends on the screen
 * and on the eye.
 */
export function lightRgb(nm) {
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm <= 780) { r = 1; }
  let factor = 1;
  if (nm < 420) factor = 0.3 + (0.7 * (nm - 380)) / 40;
  else if (nm > 700) factor = 0.3 + (0.7 * (780 - nm)) / 80;
  const channel = (c) => Math.round(255 * (c * factor) ** 0.8);
  return [channel(r), channel(g), channel(b)];
}
