// 3D view for the kick scene, drawn as SVG. One stage, three points of view that share the same scale:
//   - combined (main): the field with the ball, its path and the stroboscopic marks
//   - vertical: an upright ruler on the right showing only the height of the ball
//   - horizontal: a ruler on the ground in front showing only the distance of the ball
// Dashed lines connect the ball to its "shadow" on each ruler. Positions come from model.stateAt(t),
// never from tweens, so the picture is exact at every time t. The learner can turn the picture by dragging.
import { formatNumber, formatFixed } from '../../../core/format';
import { BEHIND, floor } from '../../../core/picture3d';
import { mountSvgRoot, setSvgText, svgEl as el } from '../../../core/svg';
import type { Level } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3, type View3d } from '../../../core/view3d';
import type { KickModel } from './kick-model';

// Stage geometry (viewBox 0 0 400 300) of the first view
const X0 = 40; // x of the kick point
const X1 = 330; // right edge of the field
const BASE_Y = 212; // y of the ball center at height 0
const TOP_Y = 28;
const FIELD_W = X1 - X0;
const FIELD_H = BASE_Y - TOP_Y;
// World in px: the origin is the middle of the field at the height of a ball on the ground; the ball flies in the plane z = 0.
const KICK_X = -FIELD_W / 2;
const BALL_R = 5;
const GROUND = -BALL_R;
const VRULER_X = FIELD_W / 2 + 10; // upright ruler (height)
const HRULER_Z = 74; // ruler on the ground (distance)
const ARROW_PX_AT_LAUNCH = 36; // the launch speed vector is drawn this long
const PATH_SAMPLES = 160;

const COLORS = {
  ground: '#475569',
  platform: '#64748b',
  ruler: '#94a3b8',
  force: '#facc15',
  trail: '#38bdf8',
  vertical: '#f97316',
  horizontal: '#3b82f6',
  ball: '#f8fafc',
  shirt: '#e2e8f0',
};

const STYLE = `
.kv-text { fill: var(--c-stage-text); font: 11px var(--font-body); paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; }
.kv-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; }
.kv-title { fill: var(--c-stage-muted); font: 700 10px var(--font-body); letter-spacing: 0.04em; }
.kv-timer { fill: var(--c-stage-text); font: 700 13px var(--font-body); font-variant-numeric: tabular-nums; paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; }
.kv-caption { fill: var(--c-stage-text); font: 600 11px var(--font-body); paint-order: stroke; stroke: var(--c-stage); stroke-width: 4px; }
.kv-pulse { fill: none; stroke: var(--c-force); stroke-width: 2; }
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

/** The player: standing on `foot`, about to kick to the right. */
function drawKicker(view: View3d, [x, y, z]: Vec3): void {
  const limb = (x0: number, y0: number, x1: number, y1: number, dz: number, color: string): void =>
    view.box([x + (x0 + x1) / 2, y + (y0 + y1) / 2, z + dz], [Math.hypot(x1 - x0, y1 - y0), 3, 3], color, { turn: Math.atan2(y1 - y0, x1 - x0) });
  limb(0, 11, -3, 0, -2, '#94a3b8');
  limb(0, 11, 11, 5, 2, '#94a3b8');
  view.box([x, y + 16, z], [6, 11, 8], COLORS.shirt, { bias: 2 });
  limb(0, 20, -7, 13, -5, COLORS.shirt);
  limb(0, 20, 6, 14, 5, COLORS.shirt);
  view.ball([x, y + 26, z], 4.5, '#fdba74', { bias: 3 });
}

/**
 * model = { T, R, H, h0, v0, interval, stateAt(t) -> { x, y, vx, vy }, showVectors, ghostPath? }
 * ghostPath is an optional list of [x, y] points in meters drawn faintly (and included in the fit).
 */
export function createKickView(host: HTMLElement, level: Level) {
  const { root, svg } = mountSvgRoot(host, 'Tendangan bola dilihat dari tiga sudut pandang: gabungan, vertikal, dan horizontal', STYLE);
  const camera: Camera = { cx: (X0 + X1) / 2, cy: BASE_Y, scale: 1, yaw: 0.14, pitch: 0.27 };
  /** One point of view: its own group, so the story can dim it, and its own list of shapes. */
  const createLayer = (cls: string) => {
    const group = el('g', { class: cls });
    svg.append(group);
    const view = createView3d(camera, (target, textClass, x, y, content, anchor = 'start') => {
      const text = el('text', { class: textClass, x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor });
      setSvgText(text, content);
      target.append(text);
    });
    return {
      view,
      paint(): void {
        group.replaceChildren();
        view.paint(group);
      },
    };
  };
  const field = createLayer('pov-m');
  const horizontal = createLayer('pov-h');
  const vertical = createLayer('pov-v');
  const pulse = el('circle', { class: 'kv-pulse', r: 4, opacity: 0 });
  svg.append(pulse); // animated by the timeline, so it stays while the layers are painted again
  const combined = createLayer('pov-m');
  const layers = [field, horizontal, vertical, combined];
  const overlay = el('g');
  svg.append(overlay);

  const title = el('text', { class: 'kv-title', x: X0, y: 14 }, 'Gabungan');
  const timer = el('text', { class: 'kv-timer', x: X1, y: 16, 'text-anchor': 'end' });
  const playbackNote = el('text', { class: 'kv-muted', x: X1, y: 29, 'text-anchor': 'end' });
  const intervalNote = el('text', { class: 'kv-muted', x: X0, y: 28 });
  const CAPTION_X = (X0 + X1) / 2;
  const caption = el('text', { class: 'kv-caption', x: CAPTION_X, y: 52, 'text-anchor': 'middle' });
  overlay.append(
    title,
    el('text', { class: 'kv-title pov-v', x: X1 + 10, y: 14 }, 'Vertikal'),
    el('text', { class: 'kv-title pov-h', x: X1, y: 286, 'text-anchor': 'end' }, 'Horizontal (jarak, m)'),
    timer,
    playbackNote,
    intervalNote,
    caption,
  );
  let model!: KickModel; // assigned by fit()
  let scale = 1;
  let samples: { t: number; point: Vec3 }[] = [];
  let ghost: Vec3[] = [];
  let marks: { t: number; point: Vec3 }[] = [];
  let shownTime = 0;

  let captionLines: string[] = [];
  let captionY = 52;
  function layoutCaption(): void {
    caption.setAttribute('y', String(captionY));
    caption.replaceChildren(
      ...captionLines.map((line, i) => el('tspan', { x: CAPTION_X, dy: i === 0 ? 0 : 14 }, line)),
    );
  }

  /** World point of a position in meters. */
  const place = (x: number, y: number): Vec3 => [KICK_X + x * scale, y * scale, 0];
  /** The same point as seen on each ruler. */
  const onVertical = ([, y]: Vec3): Vec3 => [VRULER_X, y, 0];
  const onHorizontal = ([x]: Vec3, lift = 0): Vec3 => [x, GROUND + lift, HRULER_Z];

  function drawField(): void {
    const { view } = field;
    floor(view, KICK_X - 50, VRULER_X + 14, GROUND, 124, COLORS.ground, 28);
    const top = model.h0 * scale;
    if (top > 0) view.box([KICK_X - 16, GROUND + top / 2, 0], [40, top, 44], COLORS.platform);
    drawKicker(view, [KICK_X - 16, GROUND + top, 0]);
  }

  function drawRulers(): void {
    const height = FIELD_H / scale;
    const yStep = niceStep(height, 4);
    vertical.view.box([VRULER_X, (GROUND + FIELD_H) / 2, 0], [3, FIELD_H - GROUND, 3], COLORS.ruler, { bias: -100 });
    for (let value = 0; value <= height + 1e-9; value += yStep) {
      const y = value * scale;
      vertical.view.line([[VRULER_X, y, 0], [VRULER_X + 6, y, 0]], COLORS.ruler, 1.2);
      vertical.view.label([VRULER_X, y, 0], 'kv-muted', `${formatNumber(value, digitsFor(yStep))} m`, { dx: 9, dy: 3, anchor: 'start' });
    }
    const width = FIELD_W / scale;
    const xStep = niceStep(width, 5);
    const end = KICK_X + FIELD_W;
    horizontal.view.face([[KICK_X, GROUND, HRULER_Z - 5], [end, GROUND, HRULER_Z - 5], [end, GROUND, HRULER_Z + 5], [KICK_X, GROUND, HRULER_Z + 5]], '#1e293b', { bias: BEHIND, stroke: COLORS.ruler });
    for (let value = 0; value <= width + 1e-9; value += xStep) {
      const x = KICK_X + value * scale;
      horizontal.view.line([[x, GROUND, HRULER_Z - 5], [x, GROUND, HRULER_Z + 5]], COLORS.ruler, 1.2, { bias: BEHIND / 2 });
      horizontal.view.label([x, GROUND, HRULER_Z], 'kv-muted', formatNumber(value, digitsFor(xStep)), { dy: 18 });
    }
  }

  function drawFlight(): void {
    const { view } = combined;
    const s = model.stateAt(shownTime);
    const ball = place(s.x, s.y);
    const [bx, by] = ball;

    if (ghost.length) view.line(ghost, COLORS.force, 1.2, { dash: '5 4', opacity: 0.45, bias: -300 });
    view.line(samples.map((sample) => sample.point), COLORS.ruler, 1, { dash: '2 4', opacity: 0.55, bias: -200 });
    view.line([...samples.filter((sample) => sample.t <= shownTime).map((sample) => sample.point), ball], COLORS.trail, 2, { bias: -100 });
    for (const mark of marks) {
      if (shownTime < mark.t - 1e-9) break;
      view.ball(mark.point, 3, COLORS.trail);
      vertical.view.ball(onVertical(mark.point), 2.6, COLORS.vertical, { bias: 100 });
      horizontal.view.ball(onHorizontal(mark.point, 2.6), 2.6, COLORS.horizontal, { bias: 100 });
    }
    view.ball(ball, BALL_R, COLORS.ball, { bias: 200 });
    vertical.view.ball(onVertical(ball), 4, COLORS.vertical, { bias: 200 });
    horizontal.view.ball(onHorizontal(ball, 4), 4, COLORS.horizontal, { bias: 200 });
    vertical.view.line([ball, onVertical(ball)], COLORS.vertical, 1, { dash: '3 3', opacity: 0.8, bias: -50 });
    // straight down to the ground, then along the ground to the ruler
    horizontal.view.line([ball, [bx, GROUND, 0], onHorizontal(ball)], COLORS.horizontal, 1, { dash: '3 3', opacity: 0.8, bias: 50 });

    if (!model.showVectors) return;
    // Scale by the largest speed of the flight so no arrow can outgrow the stage (high drops, low v0).
    const k = ARROW_PX_AT_LAUNCH / (model.vMax ?? model.v0);
    const [ax, ay] = [s.vx * k, s.vy * k];
    // the two names stay on opposite sides of the ball
    if (ax >= 2) view.arrow(ball, [bx + ax, by, 0], COLORS.horizontal, 2.6, { bias: 150 });
    view.label([bx + ax / 2, by, 0], 'kv-muted', 'v_x', { dy: ay < 0 ? -7 : 14 });
    if (Math.abs(ay) < 2) return;
    view.arrow(ball, [bx, by + ay, 0], COLORS.vertical, 2.6, { bias: 150 });
    view.label([bx, by + ay / 2, 0], 'kv-muted', 'v_y', { dx: 6, dy: 3, anchor: 'start' });
  }

  function redraw(): void {
    if (!model) return;
    drawField();
    drawRulers();
    drawFlight();
    for (const layer of layers) layer.paint();
    const kick = combined.view.at(place(0, model.h0));
    pulse.setAttribute('cx', kick.x.toFixed(1));
    pulse.setAttribute('cy', kick.y.toFixed(1));
  }

  // The turn is limited so the ground and its ruler stay on the stage.
  const orbit = attachOrbit(svg, camera, redraw, { yaw: 0.22, pitch: [0.1, 0.42] });

  return {
    /** Fits the drawing to the model: one uniform scale for x and y, recomputed only here. */
    fit(next: KickModel): void {
      model = next;
      const ghostX = model.ghostPath ? Math.max(...model.ghostPath.map((p) => p[0])) : 0;
      const ghostY = model.ghostPath ? Math.max(...model.ghostPath.map((p) => p[1])) : 0;
      const xExtent = Math.max(model.R, ghostX) * 1.06;
      const yExtent = Math.max(model.H, ghostY, model.h0, xExtent / 4) * 1.12;
      scale = Math.min(FIELD_W / xExtent, FIELD_H / yExtent);

      samples = Array.from({ length: PATH_SAMPLES + 1 }, (_, i) => {
        const t = (i / PATH_SAMPLES) * model.T;
        const s = model.stateAt(t);
        return { t, point: place(s.x, s.y) };
      });
      ghost = (model.ghostPath ?? []).map(([x, y]) => place(x, y));
      marks = Array.from({ length: Math.floor(model.T / model.interval + 1e-9) + 1 }, (_, k) => {
        const s = model.stateAt(k * model.interval);
        return { t: k * model.interval, point: place(s.x, s.y) };
      });
      intervalNote.textContent = `tanda tiap ${formatNumber(model.interval, 3)} s`;
      // Captions go where the path is not: at the top for flat paths, near the ground for tall ones.
      captionY = BASE_Y - model.H * scale > TOP_Y + 75 ? 52 : BASE_Y - 29;
      layoutCaption();
    },

    /** Draws the ball, its shadows, the path so far and the marks reached at time t (physics seconds). */
    renderAt(t: number): void {
      if (!model) return;
      shownTime = t;
      redraw();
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

    /** Returns to the first direction of view; the next renderAt() draws it. */
    resetView: orbit.reset,

    destroy(): void {
      root.remove();
    },
  };
}
