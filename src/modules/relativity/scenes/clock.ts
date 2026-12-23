// Dasar level: two light clocks side by side, a pulse of light bouncing between two mirrors. The clock at rest sends the
// pulse straight up and down (one tick = 2 h / c). An observer who sees the other clock move sideways sees the pulse take a
// slanted, longer path at the same speed c, so one tick lasts gamma times longer: dt = gamma dt0 (core/physics/relativity.ts).
// The pulse position is a closed-form triangle wave of the animation time, not an integration. The picture is schematic:
// a real light clock ticks in nanoseconds, so the animation is slowed enormously. The mirrors are solid plates in 3D; the first view
// has no turn about the vertical axis, so distances along the motion are drawn at full length.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { dilatedTime, gamma, lightClock } from '../../../core/physics/relativity';
import { SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS, mountSvg } from './view';

const TICK_SECONDS = 0.8; // animation seconds for one tick of the clock at rest (not real time)
const MAX_HEIGHT = 60; // px between the mirrors
const HALF_MIRROR = 12;
// World origin: the middle of the stage, at the height of the lower mirrors.
const REST_X = -138; // center of the clock at rest
const START_X = -52; // center of the moving clock at the start of a tick
const TRAVEL_MAX = 180 - START_X; // px the moving clock may travel during one tick without leaving the stage
const BAR_X = 20;
const BAR_WIDTH = 360;
const REFERENCE_HEIGHT = 1; // m, mirror separation used for the nanosecond figures in the readout

interface ClockValues {
  beta: number;
  proper: number;
}

interface ClockCalc {
  gamma: number;
  observed: number;
  ownTickNs: number;
  observedTickNs: number;
  pathRatio: number;
  /** Mirror separation on the drawing, px (shrunk at high speed so that one tick fits on the stage). */
  height: number;
  /** Sideways distance the moving clock covers during one observed tick on the drawing, px. */
  travel: number;
}

function computeClock({ beta, proper }: ClockValues): ClockCalc {
  const g = gamma(beta);
  const clock = lightClock(REFERENCE_HEIGHT, beta);
  const height = beta > 0 ? Math.min(MAX_HEIGHT, TRAVEL_MAX / (2 * beta * g)) : MAX_HEIGHT;
  return {
    gamma: g,
    observed: dilatedTime(proper, beta),
    ownTickNs: clock.ownTick * 1e9,
    observedTickNs: clock.observedTick * 1e9,
    pathRatio: clock.slantedPath / (2 * REFERENCE_HEIGHT),
    height,
    travel: 2 * beta * g * height,
  };
}

/** Height of the pulse above the bottom mirror as a fraction of the mirror separation: a triangle wave of the phase (0..1). */
function rise(phase: number): number {
  return phase < 0.5 ? 2 * phase : 2 - 2 * phase;
}

/** Two mirrors held apart by thin posts, centered at x; the lower mirror lies at height 0. */
function drawClock(view: View3d, x: number, height: number, color: string): void {
  const plate: Vec3 = [2 * HALF_MIRROR, 3, 2 * HALF_MIRROR];
  view.box([x, -1.5, 0], plate, color, { bias: -300 });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const [px, pz] = [x + dx * (HALF_MIRROR - 1), dz * (HALF_MIRROR - 1)];
    view.line([[px, 0, pz], [px, height, pz]], color, 1.2, { opacity: 0.7, bias: dz * 100 });
  }
  view.box([x, height + 1.5, 0], plate, color, { bias: 300 });
}

export function createScene(host: HTMLElement): Scene<ClockValues> {
  const { root, svg } = mountSvg(host, 'Dua jam cahaya berdampingan: jam diam dengan lintasan cahaya tegak dan jam bergerak dengan lintasan cahaya miring yang lebih panjang');

  const restCount = svgEl('text', { class: 'rl-strong', x: 62, y: 164, 'text-anchor': 'middle' });
  const movingCount = svgEl('text', { class: 'rl-strong', x: 264, y: 164, 'text-anchor': 'middle' });
  const properBar = svgEl('rect', { fill: COLORS.blue, x: BAR_X, y: 210, height: 12, rx: 2 });
  const observedBar = svgEl('rect', { fill: COLORS.orange, x: BAR_X, y: 244, height: 12, rx: 2 });
  const properLabel = svgEl('text', { class: 'rl-text', x: BAR_X, y: 205 });
  const observedLabel = svgEl('text', { class: 'rl-text', x: BAR_X, y: 239 });
  const scaleNote = svgEl('text', { class: 'rl-muted', x: 200, y: 184, 'text-anchor': 'middle' }, 'Tinggi jam digambar lebih kecil agar satu tik muat di layar.');

  svg.append(
    svgEl('text', { class: 'rl-strong', x: 62, y: 22, 'text-anchor': 'middle' }, 'Jam diam'),
    svgEl('text', { class: 'rl-strong', x: 264, y: 22, 'text-anchor': 'middle' }, 'Jam bergerak, dilihat pengamat'),
    restCount,
    movingCount,
    scaleNote,
    properBar,
    observedBar,
    properLabel,
    observedLabel,
    svgEl('text', { class: 'rl-muted', x: 200, y: 274, 'text-anchor': 'middle' }, 'Skema: jam cahaya nyata berdetak dalam nanodetik,'),
    svgEl('text', { class: 'rl-muted', x: 200, y: 288, 'text-anchor': 'middle' }, 'jadi animasi diperlambat; batang hanya membandingkan.'),
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: ClockValues;
  let calc!: ClockCalc;
  let tau = 0; // animation seconds since the start (not real time)

  const ticksAt = (periodSeconds: number): number => Math.floor(tau / periodSeconds + 1e-9);

  const picture = createPicture3d(svg, { cx: 200, cy: 132, scale: 1, yaw: 0, pitch: 0.28 }, (view) => {
    const { height, travel } = calc;
    const movingPeriod = calc.gamma * TICK_SECONDS;
    const restPhase = (tau % TICK_SECONDS) / TICK_SECONDS;
    const movingPhase = (tau % movingPeriod) / movingPeriod;

    // the lane of the clock at rest and the lane of the moving clock
    floor(view, REST_X - 30, REST_X + 30, -3, 44, '#334155');
    floor(view, START_X - 20, 190, -3, 44, '#334155');
    const pulse = (points: Vec3[]) => {
      view.line(points, COLORS.yellow, 2, { bias: 150 });
      view.ball(points[points.length - 1], 4.5, COLORS.yellow, { bias: 400 });
    };
    drawClock(view, REST_X, height, COLORS.blue);
    view.line([[REST_X, 0, 0], [REST_X, height, 0]], COLORS.grey, 1, { dash: '3 3', bias: 50 });
    const restDot: Vec3 = [REST_X, rise(restPhase) * height, 0];
    pulse(restPhase < 0.5 ? [[REST_X, 0, 0], restDot] : [[REST_X, 0, 0], [REST_X, height, 0], restDot]);

    const shift = travel * movingPhase;
    const apex: Vec3 = [START_X + travel / 2, height, 0];
    drawClock(view, START_X + shift, height, COLORS.orange);
    view.line([[START_X, 0, 0], apex, [START_X + travel, 0, 0]], COLORS.grey, 1.5, { dash: '4 3', bias: 50 });
    const movingDot: Vec3 = [START_X + shift, rise(movingPhase) * height, 0];
    pulse(movingPhase < 0.5 ? [[START_X, 0, 0], movingDot] : [[START_X, 0, 0], apex, movingDot]);
  }, 'rl-halo', { yaw: 0.25, pitch: [0.1, 0.42] });

  function draw(): void {
    picture.redraw();
    restCount.textContent = `Tik: ${ticksAt(TICK_SECONDS)}`;
    movingCount.textContent = `Tik: ${ticksAt(calc.gamma * TICK_SECONDS)}`;
  }

  function layout(): void {
    scaleNote.setAttribute('visibility', calc.height < MAX_HEIGHT - 1e-9 ? 'visible' : 'hidden');
    properBar.setAttribute('width', (BAR_WIDTH / calc.gamma).toFixed(1));
    observedBar.setAttribute('width', String(BAR_WIDTH));
    properLabel.textContent = `Pada jam sendiri: Δt₀ = ${formatNumber(values.proper, 0)} s`;
    observedLabel.textContent = `Menurut pengamat: Δt = ${formatNumber(calc.observed, 4)} s`;
  }

  function readout(): Readout {
    const { beta, proper } = values;
    const slowed = calc.gamma > 1;
    let note = slowed
      ? `Cahaya menempuh jalurnya dengan laju c bagi kedua pengamat. Jalur jam yang bergerak miring dan ${formatFixed(calc.pathRatio, 3)} kali lebih panjang daripada jalur tegak, sehingga satu tik berlangsung ${formatFixed(calc.gamma, 3)} kali lebih lama: Δt = γ Δt₀. Hal yang sama berlaku bagi semua jam di kerangka yang bergerak, bukan hanya jam cahaya.`
      : 'Pada β = 0 kedua jam identik: jalur cahayanya sama dan γ = 1. Naikkan β untuk melihat jalur jam yang bergerak menjadi miring.';
    if (tau === 0) note = `Tekan Mulai untuk menjalankan kedua jam. ${note}`;
    return {
      formulaHtml:
        'Δt = γ Δt₀, γ = 1 / √(1 − β²)<br>' +
        `γ = 1 / √(1 − ${formatFixed(beta, 2)}²) = <b>${formatFixed(calc.gamma, 4)}</b>, Δt = ${formatFixed(calc.gamma, 4)} × ${formatNumber(proper, 0)} s = <b>${formatNumber(calc.observed, 4)}</b> s`,
      items: [
        { label: 'Laju jam (β = v / c)', value: formatFixed(beta, 2), unit: '' },
        { label: 'Laju jam (v)', value: formatSci(beta * SPEED_OF_LIGHT, 3), unit: 'm/s' },
        { label: 'Faktor γ', value: formatFixed(calc.gamma, 4), unit: '' },
        { label: 'Selang waktu pada jam sendiri (Δt₀)', value: formatNumber(proper, 0), unit: 's' },
        { label: 'Selang waktu menurut pengamat (Δt = γ Δt₀)', value: formatNumber(calc.observed, 4), unit: 's' },
        { label: 'Selisih (Δt − Δt₀)', value: formatNumber(calc.observed - proper, 4), unit: 's' },
        { label: 'Jalur miring ÷ jalur tegak', value: formatFixed(calc.pathRatio, 4), unit: '' },
        { label: 'Satu tik jam cahaya (cermin 1 m), jam diam', value: formatFixed(calc.ownTickNs, 3), unit: 'ns' },
        { label: 'Satu tik yang sama menurut pengamat', value: formatFixed(calc.observedTickNs, 3), unit: 'ns' },
        { label: 'Tik di layar: jam diam', value: ticksAt(TICK_SECONDS), unit: '' },
        { label: 'Tik di layar: jam bergerak', value: ticksAt(calc.gamma * TICK_SECONDS), unit: '' },
      ],
      note,
    };
  }

  return {
    update(next: ClockValues): Readout {
      values = next;
      calc = computeClock(values);
      tau = 0;
      layout();
      draw();
      return readout();
    },
    tick(dt: number): Readout {
      tau += dt;
      draw();
      return readout();
    },
    reset(): void {
      tau = 0;
      picture.resetView();
      if (calc) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
