// SVG view for the kick scene. One stage, three points of view that share the same scale:
//   - combined (main): the field with the ball, its path and the stroboscopic marks
//   - vertical: a ruler on the right showing only the height of the ball
//   - horizontal: a ruler below showing only the distance of the ball
// Dashed lines connect the ball to its "shadow" on each ruler. Positions come from model.stateAt(t),
// never from tweens, so the picture is exact at every time t.
import { formatNumber, formatFixed } from '../../../core/format';
import { svgEl as el } from '../../../core/svg';
import type { Level } from '../../../core/types';
import type { KickModel } from './kick-model';

// Geometry (viewBox 0 0 400 300)
const X0 = 40; // x of the kick point
const X1 = 330; // right edge of the field
const BALL_R = 5;
const BASE_Y = 215; // y of the ball center at height 0
const GROUND_Y = BASE_Y + BALL_R;
const TOP_Y = 20;
const VRULER_X = 340; // vertical ruler (height)
const HRULER_Y = 252; // horizontal ruler (distance)
const FIELD_W = X1 - X0;
const FIELD_H = BASE_Y - TOP_Y;
const ARROW_PX_AT_LAUNCH = 36; // the launch speed vector is drawn this long
const PATH_SAMPLES = 160;

const STYLE = `
.kv-text { fill: var(--c-stage-text); font: 11px var(--font-body); paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; }
.kv-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; }
.kv-title { fill: var(--c-stage-muted); font: 700 10px var(--font-body); letter-spacing: 0.04em; text-transform: uppercase; }
.kv-timer { fill: var(--c-stage-text); font: 700 13px var(--font-body); font-variant-numeric: tabular-nums; paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; }
.kv-caption { fill: var(--c-stage-text); font: 600 11px var(--font-body); paint-order: stroke; stroke: var(--c-stage); stroke-width: 4px; }
.kv-pulse { fill: none; stroke: var(--c-force); stroke-width: 2; }
.kv-ground { stroke: var(--c-ground); stroke-width: 2; }
.kv-platform { fill: var(--c-ground); }
.kv-figure { stroke: var(--c-stage-text); stroke-width: 1.8; stroke-linecap: round; fill: none; }
.kv-head { fill: var(--c-stage-text); }
.kv-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.kv-predicted { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 2 4; fill: none; opacity: 0.55; }
.kv-ghost { stroke: var(--c-force); stroke-width: 1.2; stroke-dasharray: 5 4; fill: none; opacity: 0.45; }
.kv-trail { stroke: var(--c-trail); stroke-width: 2; fill: none; stroke-linejoin: round; }
.kv-ball { fill: #f8fafc; stroke: #0f172a; stroke-width: 1.2; }
.kv-mark-m { fill: var(--c-trail); }
.kv-mark-v, .kv-shadow-v, .kv-arrow-vy { fill: var(--c-body-b); }
.kv-mark-h, .kv-shadow-h, .kv-arrow-vx { fill: var(--c-body-a); }
.kv-proj { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; opacity: 0.8; }
.kv-proj-v { stroke: var(--c-body-b); }
.kv-proj-h { stroke: var(--c-body-a); }
.pov-v, .pov-h, .pov-m { transition: opacity 0.25s; }
svg[data-emph="vertical"] .pov-h { opacity: 0.18; }
svg[data-emph="vertical"] .pov-m { opacity: 0.55; }
svg[data-emph="horizontal"] .pov-v { opacity: 0.18; }
svg[data-emph="horizontal"] .pov-m { opacity: 0.55; }
@media (prefers-reduced-motion: reduce) { .pov-v, .pov-h, .pov-m { transition: none; } }
`;

/** 1, 2 or 5 x 10^k that gives roughly `target` steps over `extent`. */
function niceStep(extent: number, target = 5): number {
  const raw = extent / target;
  const base = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / base;
  const mantissa = fraction <= 1.5 ? 1 : fraction <= 3.5 ? 2 : fraction <= 7.5 ? 5 : 10;
  return Number((mantissa * base).toPrecision(12));
}

function digitsFor(step: number): number {
  return step >= 1 ? 0 : Math.min(3, Math.ceil(-Math.log10(step) - 1e-9));
}

/** Polygon points for an arrow from (x0, y0) to (x1, y1); empty when it is too short to draw. */
function arrowPoints(x0: number, y0: number, x1: number, y1: number, thickness = 2.4, head = 7): string {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const length = Math.hypot(dx, dy);
  if (length < 2) return '';
  const ux = dx / length;
  const uy = dy / length;
  const px = -uy;
  const py = ux;
  const headLength = Math.min(head, length * 0.6);
  const nx = x1 - ux * headLength;
  const ny = y1 - uy * headLength;
  const half = thickness / 2;
  const wing = half + 3;
  return [
    [x0 + px * half, y0 + py * half],
    [nx + px * half, ny + py * half],
    [nx + px * wing, ny + py * wing],
    [x1, y1],
    [nx - px * wing, ny - py * wing],
    [nx - px * half, ny - py * half],
    [x0 - px * half, y0 - py * half],
  ].map((point) => `${point[0].toFixed(1)},${point[1].toFixed(1)}`).join(' ');
}

/**
 * model = { T, R, H, h0, v0, interval, stateAt(t) -> { x, y, vx, vy }, showVectors, ghostPath? }
 * ghostPath is an optional list of [x, y] points in meters drawn faintly (and included in the fit).
 */
export function createKickView(host: HTMLElement, level: Level) {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;';
  const style = document.createElement('style');
  style.textContent = STYLE;

  const svg = el('svg', {
    viewBox: '0 0 400 300',
    preserveAspectRatio: 'xMidYMid meet',
    role: 'img',
    'aria-label': 'Tendangan bola dilihat dari tiga sudut pandang: gabungan, vertikal, dan horizontal',
  });
  svg.style.cssText = 'width:100%;height:100%;display:block;';

  const povM = el('g', { class: 'pov-m' });
  const povV = el('g', { class: 'pov-v' });
  const povH = el('g', { class: 'pov-h' });
  const overlay = el('g');
  svg.append(povM, povV, povH, overlay);

  // Static layers are rebuilt in fit(); dynamic elements are kept.
  const staticM = el('g');
  const staticV = el('g');
  const staticH = el('g');
  const marksM = el('g');
  const marksV = el('g');
  const marksH = el('g');
  const ghost = el('polyline', { class: 'kv-ghost' });
  const predicted = el('polyline', { class: 'kv-predicted' });
  const trail = el('polyline', { class: 'kv-trail' });
  const projV = el('line', { class: 'kv-proj kv-proj-v' });
  const projH = el('line', { class: 'kv-proj kv-proj-h' });
  const arrowVx = el('polygon', { class: 'kv-arrow-vx' });
  const arrowVy = el('polygon', { class: 'kv-arrow-vy' });
  // There is no Unicode subscript y (the look-alike is Greek gamma), so labels use a real subscript tspan.
  const subLabel = (base: string, sub: string, anchor: string): SVGTextElement => {
    const text = el('text', { class: 'kv-muted', 'text-anchor': anchor });
    text.append(base, el('tspan', { 'baseline-shift': 'sub', 'font-size': 8 }, sub));
    return text;
  };
  const labelVx = subLabel('v', 'x', 'middle');
  const labelVy = subLabel('v', 'y', 'start');
  const pulse = el('circle', { class: 'kv-pulse', cx: X0, cy: BASE_Y, r: 4, opacity: 0 });
  const ball = el('circle', { class: 'kv-ball', r: BALL_R });
  const shadowV = el('circle', { class: 'kv-shadow-v', r: 4, cx: VRULER_X });
  const shadowH = el('circle', { class: 'kv-shadow-h', r: 4, cy: HRULER_Y });
  povM.append(staticM, ghost, predicted, marksM, trail, pulse, arrowVx, arrowVy, labelVx, labelVy, ball);
  povV.append(staticV, marksV, projV, shadowV);
  povH.append(staticH, marksH, projH, shadowH);

  const title = el('text', { class: 'kv-title', x: X0, y: 14 }, 'Gabungan');
  const timer = el('text', { class: 'kv-timer', x: X1, y: 16, 'text-anchor': 'end' });
  const playbackNote = el('text', { class: 'kv-muted', x: X1, y: 29, 'text-anchor': 'end' });
  const intervalNote = el('text', { class: 'kv-muted', x: X0, y: 28 });
  const CAPTION_X = (X0 + X1) / 2;
  const caption = el('text', { class: 'kv-caption', x: CAPTION_X, y: 52, 'text-anchor': 'middle' });
  overlay.append(title, timer, playbackNote, intervalNote, caption);
  root.append(style, svg);
  host.append(root);

  let model!: KickModel; // assigned by fit()
  let scale = 1;
  let samples: { t: number; px: number; py: number }[] = [];
  let marks: { t: number; m: SVGCircleElement; v: SVGCircleElement; h: SVGCircleElement }[] = [];

  let captionLines: string[] = [];
  let captionY = 52;
  function layoutCaption(): void {
    caption.setAttribute('y', String(captionY));
    caption.replaceChildren(
      ...captionLines.map((line, i) => el('tspan', { x: CAPTION_X, dy: i === 0 ? 0 : 14 }, line)),
    );
  }

  const toX = (x: number): number => X0 + x * scale;
  const toY = (y: number): number => BASE_Y - y * scale;

  function drawKicker(): SVGElement[] {
    const platform = model.h0 > 0 ? model.h0 * scale : 0;
    const footY = GROUND_Y - platform;
    const px = X0 - 16;
    const parts: SVGElement[] = [];
    if (platform > 0) {
      parts.push(el('rect', { class: 'kv-platform', x: 4, y: footY, width: X0, height: platform + 0.5 }));
    }
    parts.push(
      el('circle', { class: 'kv-head', cx: px, cy: footY - 26, r: 4 }),
      el('path', { class: 'kv-figure', d: `M${px},${footY - 21} L${px},${footY - 10} M${px},${footY - 10} L${px + 11},${footY - 4} M${px},${footY - 10} L${px - 3},${footY} M${px},${footY - 18} L${px - 7},${footY - 12} M${px},${footY - 18} L${px + 6},${footY - 13}` }),
    );
    return parts;
  }

  function drawRulers(xExtent: number, yExtent: number): void {
    staticV.replaceChildren();
    staticH.replaceChildren();
    const yStep = niceStep(yExtent, 4);
    const yDigits = digitsFor(yStep);
    staticV.append(el('text', { class: 'kv-title', x: VRULER_X, y: 14 }, 'Vertikal'));
    staticV.append(el('line', { class: 'kv-tick', x1: VRULER_X, y1: BASE_Y, x2: VRULER_X, y2: TOP_Y }));
    for (let value = 0; value <= yExtent + 1e-9; value += yStep) {
      const y = toY(value);
      if (y < TOP_Y - 1) break;
      staticV.append(
        el('line', { class: 'kv-tick', x1: VRULER_X, y1: y, x2: VRULER_X + 5, y2: y }),
        el('text', { class: 'kv-muted', x: VRULER_X + 8, y: y + 3 }, `${formatNumber(value, yDigits)} m`),
      );
    }
    const xStep = niceStep(xExtent, 5);
    const xDigits = digitsFor(xStep);
    staticH.append(el('line', { class: 'kv-tick', x1: X0, y1: HRULER_Y, x2: X1, y2: HRULER_Y }));
    for (let value = 0; value <= xExtent + 1e-9; value += xStep) {
      const x = toX(value);
      if (x > X1 + 1) break;
      staticH.append(
        el('line', { class: 'kv-tick', x1: x, y1: HRULER_Y, x2: x, y2: HRULER_Y + 5 }),
        el('text', { class: 'kv-muted', x, y: HRULER_Y + 17, 'text-anchor': 'middle' }, `${formatNumber(value, xDigits)}`),
      );
    }
    staticH.append(el('text', { class: 'kv-title', x: X1, y: 292, 'text-anchor': 'end' }, 'Horizontal (jarak, m)'));
  }

  function buildMarks(): void {
    marksM.replaceChildren();
    marksV.replaceChildren();
    marksH.replaceChildren();
    marks = [];
    const count = Math.floor(model.T / model.interval + 1e-9);
    for (let k = 0; k <= count; k += 1) {
      const t = k * model.interval;
      const s = model.stateAt(t);
      const m = el('circle', { class: 'kv-mark-m', cx: toX(s.x), cy: toY(s.y), r: 3, visibility: 'hidden' });
      const v = el('circle', { class: 'kv-mark-v', cx: VRULER_X, cy: toY(s.y), r: 2.6, visibility: 'hidden' });
      const h = el('circle', { class: 'kv-mark-h', cx: toX(s.x), cy: HRULER_Y, r: 2.6, visibility: 'hidden' });
      marksM.append(m);
      marksV.append(v);
      marksH.append(h);
      marks.push({ t, m, v, h });
    }
  }

  return {
    /** Fits the drawing to the model: one uniform scale for x and y, recomputed only here. */
    fit(next: KickModel): void {
      model = next;
      const ghostX = model.ghostPath ? Math.max(...model.ghostPath.map((p) => p[0])) : 0;
      const ghostY = model.ghostPath ? Math.max(...model.ghostPath.map((p) => p[1])) : 0;
      const xExtent = Math.max(model.R, ghostX) * 1.06;
      const yExtent = Math.max(model.H, ghostY, model.h0, xExtent / 4) * 1.12;
      scale = Math.min(FIELD_W / xExtent, FIELD_H / yExtent);

      staticM.replaceChildren(
        el('line', { class: 'kv-ground', x1: 0, y1: GROUND_Y, x2: X1 + 10, y2: GROUND_Y }),
        ...drawKicker(),
      );
      drawRulers(FIELD_W / scale, FIELD_H / scale);

      samples = [];
      for (let i = 0; i <= PATH_SAMPLES; i += 1) {
        const t = (i / PATH_SAMPLES) * model.T;
        const s = model.stateAt(t);
        samples.push({ t, px: toX(s.x), py: toY(s.y) });
      }
      predicted.setAttribute('points', samples.map((s) => `${s.px.toFixed(1)},${s.py.toFixed(1)}`).join(' '));
      if (model.ghostPath) {
        ghost.setAttribute('points', model.ghostPath.map((p) => `${toX(p[0]).toFixed(1)},${toY(p[1]).toFixed(1)}`).join(' '));
        ghost.removeAttribute('visibility');
      } else {
        ghost.setAttribute('points', '');
      }
      buildMarks();
      intervalNote.textContent = `tanda tiap ${formatNumber(model.interval, 3)} s`;
      pulse.setAttribute('cx', String(X0));
      pulse.setAttribute('cy', String(toY(model.h0)));
      // Captions go where the path is not: at the top for flat paths, near the ground for tall ones.
      captionY = toY(model.H) > TOP_Y + 75 ? 52 : GROUND_Y - 34;
      layoutCaption();
    },

    /** Draws the ball, its shadows, the path so far and the marks reached at time t (physics seconds). */
    renderAt(t: number): void {
      if (!model) return;
      const s = model.stateAt(t);
      const bx = toX(s.x);
      const by = toY(s.y);
      ball.setAttribute('cx', String(bx));
      ball.setAttribute('cy', String(by));
      shadowV.setAttribute('cy', String(by));
      shadowH.setAttribute('cx', String(bx));
      projV.setAttribute('x1', String(bx));
      projV.setAttribute('y1', String(by));
      projV.setAttribute('x2', String(VRULER_X));
      projV.setAttribute('y2', String(by));
      projH.setAttribute('x1', String(bx));
      projH.setAttribute('y1', String(by));
      projH.setAttribute('x2', String(bx));
      projH.setAttribute('y2', String(HRULER_Y));

      const pts = [];
      for (const sample of samples) {
        if (sample.t > t) break;
        pts.push(`${sample.px.toFixed(1)},${sample.py.toFixed(1)}`);
      }
      pts.push(`${bx.toFixed(1)},${by.toFixed(1)}`);
      trail.setAttribute('points', pts.join(' '));

      for (const mark of marks) {
        const visibility = t >= mark.t - 1e-9 ? 'visible' : 'hidden';
        mark.m.setAttribute('visibility', visibility);
        mark.v.setAttribute('visibility', visibility);
        mark.h.setAttribute('visibility', visibility);
      }

      if (model.showVectors) {
        // Scale by the largest speed of the flight so no arrow can outgrow the stage (high drops, low v0).
        const k = ARROW_PX_AT_LAUNCH / (model.vMax ?? model.v0);
        arrowVx.setAttribute('points', arrowPoints(bx, by, bx + s.vx * k, by, 2.4));
        arrowVy.setAttribute('points', arrowPoints(bx, by, bx, by - s.vy * k, 2.4));
        labelVx.setAttribute('x', String(bx + (s.vx * k) / 2));
        labelVx.setAttribute('y', String(by + 14));
        labelVy.setAttribute('x', String(bx + 6));
        labelVy.setAttribute('y', String(by - (s.vy * k) / 2 + 3));
        labelVx.removeAttribute('visibility');
        labelVy.removeAttribute('visibility');
      } else {
        arrowVx.setAttribute('points', '');
        arrowVy.setAttribute('points', '');
        labelVx.setAttribute('visibility', 'hidden');
        labelVy.setAttribute('visibility', 'hidden');
      }
      timer.textContent = `t = ${formatFixed(t, t < 1 ? 3 : 2)} s`;
    },

    /** Text under the timer, for example "diperlambat 57×". Empty string clears it. */
    setPlaybackNote(text: string): void {
      playbackNote.textContent = text;
    },

    /** Story caption in the field: a string or a list of lines. Empty string or list clears it. */
    setCaption(text: string | string[]): void {
      captionLines = Array.isArray(text) ? text : text ? [text] : [];
      layoutCaption();
    },

    /** The circle used for the decorative kick pulse (animated by the timeline). */
    pulseElement: pulse,

    /** 'vertical' or 'horizontal' dims the other views; anything else shows all three equally. */
    setEmphasis(mode: string | null): void {
      if (mode === 'vertical' || mode === 'horizontal') svg.dataset.emph = mode;
      else delete svg.dataset.emph;
    },

    destroy(): void {
      root.remove();
    },
  };
}
