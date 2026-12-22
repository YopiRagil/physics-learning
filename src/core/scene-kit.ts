// Small drawing kit for static and simple animated SVG scenes (viewBox 0 0 400 300): text, boxes, lines and a render helper.
import { mountSvgRoot, svgEl } from './svg';
import type { Readout, Scene } from './types';

const STYLE = `
.k-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.k-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.k-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.k-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.k-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
`;

type Anchor = 'start' | 'middle' | 'end';

/** Text colour for labels drawn on light boxes. */
export const DARK_TEXT = '#0f172a';

export function createKit(host: HTMLElement, ariaLabel: string) {
  const { root, svg } = mountSvgRoot(host, ariaLabel, STYLE);
  const layer = svgEl('g');
  svg.append(layer);
  return {
    layer,
    clear: () => layer.replaceChildren(),
    destroy: () => root.remove(),
    text(x: number, y: number, content: string, cls = 'k-text', anchor: Anchor = 'start', fill?: string) {
      // Dark text sits on a light box, where the dark halo would swallow the letters.
      const halo = fill === DARK_TEXT ? '' : ' k-halo';
      const attrs: Record<string, string | number> = { class: `${cls}${halo}`, x, y, 'text-anchor': anchor };
      if (fill) attrs.style = `fill:${fill}`;
      layer.append(svgEl('text', attrs, content));
    },
    rect(x: number, y: number, width: number, height: number, fill: string, stroke = 'none', rx = 3) {
      layer.append(svgEl('rect', { x, y, width: Math.max(0, width), height: Math.max(0, height), rx, fill, stroke }));
    },
    line(x1: number, y1: number, x2: number, y2: number, stroke: string, width = 1.5, dash?: string) {
      const attrs: Record<string, string | number> = { x1, y1, x2, y2, stroke, 'stroke-width': width };
      if (dash) attrs['stroke-dasharray'] = dash;
      layer.append(svgEl('line', attrs));
    },
    circle(cx: number, cy: number, r: number, fill: string, stroke = 'none') {
      layer.append(svgEl('circle', { cx, cy, r, fill, stroke }));
    },
    path(d: string, stroke: string, width = 2, fill = 'none') {
      layer.append(svgEl('path', { d, stroke, 'stroke-width': width, fill }));
    },
  };
}

/** Wraps a draw(values, time) function in the Scene contract for scenes that only animate with elapsed time. */
export function animatedScene<V>(
  kit: ReturnType<typeof createKit>,
  initial: V,
  draw: (values: V, time: number) => Readout,
): Scene<V> {
  let values = initial;
  let time = 0;
  return {
    update(next) {
      values = next;
      return draw(values, time);
    },
    tick(dt) {
      time += dt;
      return draw(values, time);
    },
    reset() {
      time = 0;
      draw(values, time);
    },
    destroy: kit.destroy,
  };
}
