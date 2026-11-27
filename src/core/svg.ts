// SVG drawing helpers shared by scenes (no DOM access beyond creating elements).
const SVG_NS = 'http://www.w3.org/2000/svg';

export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  text?: string,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  if (text !== undefined) el.textContent = text;
  return el;
}

/**
 * Polygon points for an arrow from (x0, y0) to its tip at (x1, y1). Returns '' for a zero-length arrow so
 * the caller can hide it.
 */
export function arrowPoints(x0: number, y0: number, x1: number, y1: number, thickness = 5): string {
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
export function subLabel(base: string, sub: string, attrs: Record<string, string | number> = {}, tail = ''): SVGTextElement {
  const text = svgEl('text', attrs);
  text.append(base);
  text.append(svgEl('tspan', { 'font-size': '70%', dy: 3 }, sub));
  if (tail) text.append(svgEl('tspan', { dy: -3 }, tail));
  return text;
}

/**
 * Creates a scene root (div with a <style> and an empty 400x300 SVG) and appends it to `host`. `css` is the
 * scene's own stylesheet text. Returns { root, svg }; call root.remove() on destroy.
 */
export function mountSvgRoot(host: HTMLElement, ariaLabel: string, css = ''): { root: HTMLDivElement; svg: SVGSVGElement } {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;';
  const style = document.createElement('style');
  style.textContent = css;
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
