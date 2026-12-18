// Dasar level: two light clocks side by side, a pulse of light bouncing between two mirrors. The clock at rest sends the
// pulse straight up and down (one tick = 2 h / c). An observer who sees the other clock move sideways sees the pulse take a
// slanted, longer path at the same speed c, so one tick lasts gamma times longer: dt = gamma dt0 (core/physics/relativity.ts).
// The pulse position is a closed-form triangle wave of the animation time, not an integration. The picture is schematic:
// a real light clock ticks in nanoseconds, so the animation is slowed enormously.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { dilatedTime, gamma, lightClock } from '../../../core/physics/relativity';
import { SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const TICK_SECONDS = 0.8; // animation seconds for one tick of the clock at rest (not real time)
const MAX_HEIGHT = 60; // px between the mirrors
const HALF_MIRROR = 12;
const REST_X = 62; // center of the clock at rest
const START_X = 148; // center of the moving clock at the start of a tick
const TRAVEL_MAX = 380 - START_X; // px the moving clock may travel during one tick without leaving the stage
const CENTER_Y = 100;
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

interface ClockArt {
  group: SVGGElement;
  setHeight(height: number): void;
}

/** Two mirrors joined by thin posts, centered at x. */
function createClockArt(x: number, color: string): ClockArt {
  const mirror = { stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round' };
  const post = { stroke: color, 'stroke-width': 1, 'stroke-opacity': 0.6 };
  const top = svgEl('line', { ...mirror, x1: x - HALF_MIRROR, x2: x + HALF_MIRROR });
  const bottom = svgEl('line', { ...mirror, x1: x - HALF_MIRROR, x2: x + HALF_MIRROR });
  const left = svgEl('line', { ...post, x1: x - HALF_MIRROR, x2: x - HALF_MIRROR });
  const right = svgEl('line', { ...post, x1: x + HALF_MIRROR, x2: x + HALF_MIRROR });
  const group = svgEl('g');
  group.append(left, right, top, bottom);
  return {
    group,
    setHeight(height) {
      const yTop = String(CENTER_Y - height / 2);
      const yBottom = String(CENTER_Y + height / 2);
      top.setAttribute('y1', yTop);
      top.setAttribute('y2', yTop);
      bottom.setAttribute('y1', yBottom);
      bottom.setAttribute('y2', yBottom);
      for (const line of [left, right]) {
        line.setAttribute('y1', yTop);
        line.setAttribute('y2', yBottom);
      }
    },
  };
}

export function createScene(host: HTMLElement): Scene<ClockValues> {
  const { root, svg } = mountSvg(host, 'Dua jam cahaya berdampingan: jam diam dengan lintasan cahaya tegak dan jam bergerak dengan lintasan cahaya miring yang lebih panjang');

  const restClock = createClockArt(REST_X, COLORS.blue);
  const movingClock = createClockArt(START_X, COLORS.orange);
  const restGhost = svgEl('line', { class: 'rl-guide', x1: REST_X, x2: REST_X });
  const restPath = svgEl('line', { stroke: COLORS.yellow, 'stroke-width': 2, 'stroke-linecap': 'round', x1: REST_X, x2: REST_X });
  const restDot = svgEl('circle', { r: 4.5, fill: COLORS.yellow, stroke: '#0f172a', 'stroke-width': 1.5, cx: REST_X });
  const movingGhost = svgEl('polyline', { class: 'rl-ghost' });
  const movingPath = svgEl('polyline', { fill: 'none', stroke: COLORS.yellow, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const movingDot = svgEl('circle', { r: 4.5, fill: COLORS.yellow, stroke: '#0f172a', 'stroke-width': 1.5 });
  const restCount = svgEl('text', { class: 'rl-strong', x: REST_X, y: 158, 'text-anchor': 'middle' });
  const movingCount = svgEl('text', { class: 'rl-strong', x: 264, y: 158, 'text-anchor': 'middle' });
  const properBar = svgEl('rect', { fill: COLORS.blue, x: BAR_X, y: 210, height: 12, rx: 2 });
  const observedBar = svgEl('rect', { fill: COLORS.orange, x: BAR_X, y: 244, height: 12, rx: 2 });
  const properLabel = svgEl('text', { class: 'rl-text', x: BAR_X, y: 205 });
  const observedLabel = svgEl('text', { class: 'rl-text', x: BAR_X, y: 239 });
  const scaleNote = svgEl('text', { class: 'rl-muted', x: 200, y: 184, 'text-anchor': 'middle' }, 'Tinggi jam digambar lebih kecil agar satu tik muat di layar.');

  svg.append(
    svgEl('text', { class: 'rl-strong', x: REST_X, y: 22, 'text-anchor': 'middle' }, 'Jam diam'),
    svgEl('text', { class: 'rl-strong', x: 264, y: 22, 'text-anchor': 'middle' }, 'Jam bergerak, dilihat pengamat'),
    restGhost,
    restPath,
    movingGhost,
    movingPath,
    restClock.group,
    movingClock.group,
    restDot,
    movingDot,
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

  function draw(): void {
    const yTop = CENTER_Y - calc.height / 2;
    const yBottom = CENTER_Y + calc.height / 2;
    const movingPeriod = calc.gamma * TICK_SECONDS;
    const restPhase = (tau % TICK_SECONDS) / TICK_SECONDS;
    const movingPhase = (tau % movingPeriod) / movingPeriod;

    const restY = yBottom - rise(restPhase) * calc.height;
    restDot.setAttribute('cy', restY.toFixed(1));
    restPath.setAttribute('y1', String(yBottom));
    restPath.setAttribute('y2', (restPhase < 0.5 ? restY : yTop).toFixed(1));

    const shift = calc.travel * movingPhase;
    const dotX = START_X + shift;
    const dotY = yBottom - rise(movingPhase) * calc.height;
    const apexX = START_X + calc.travel / 2;
    movingClock.group.setAttribute('transform', `translate(${shift.toFixed(1)} 0)`);
    movingDot.setAttribute('cx', dotX.toFixed(1));
    movingDot.setAttribute('cy', dotY.toFixed(1));
    const solid = [`${START_X},${yBottom}`];
    if (movingPhase >= 0.5) solid.push(`${apexX.toFixed(1)},${yTop}`);
    solid.push(`${dotX.toFixed(1)},${dotY.toFixed(1)}`);
    movingPath.setAttribute('points', solid.join(' '));

    restCount.textContent = `Tik: ${ticksAt(TICK_SECONDS)}`;
    movingCount.textContent = `Tik: ${ticksAt(movingPeriod)}`;
  }

  function layout(): void {
    const yTop = CENTER_Y - calc.height / 2;
    const yBottom = CENTER_Y + calc.height / 2;
    restClock.setHeight(calc.height);
    movingClock.setHeight(calc.height);
    restGhost.setAttribute('y1', String(yBottom));
    restGhost.setAttribute('y2', String(yTop));
    movingGhost.setAttribute(
      'points',
      `${START_X},${yBottom} ${(START_X + calc.travel / 2).toFixed(1)},${yTop} ${(START_X + calc.travel).toFixed(1)},${yBottom}`,
    );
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
      if (calc) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
