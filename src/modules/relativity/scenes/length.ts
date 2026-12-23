// Menengah level: a spaceship of proper length L0 passes an observer's ruler. The observer measures L = L0 / gamma along the
// motion (the height does not change), drawn on the ruler's scale with the rest length as a dashed outline. Ship and ruler are solid;
// the first view has no turn about the vertical axis, so the lengths along the motion are true. Below, a bullet
// fired forward from the ship at beta' (as measured on the ship): the ordinary sum beta + beta' can pass c, the relativistic
// w = (beta + beta') / (1 + beta beta') never does (core/physics/relativity.ts). Positions come from formulas, not integration.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { addVelocities, contractedLength, gamma } from '../../../core/physics/relativity';
import { SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { createPicture3d } from '../../../core/picture3d';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, mountSvg } from './view';

const PX_PER_M = 2.4; // ruler scale: 10 m = 24 px, so a 100 m ship is 240 px long
// World origin: the middle of the stage, on the axis of the ship.
const RULER_X = -190;
const RULER_Y = -50; // height of the top of the ruler
const HULL = 15; // radius of the ship, px
const PASS_SECONDS = 6; // animation seconds for one pass; the speed on screen does not represent beta
const FADE = 0.12; // fraction of a pass spent fading in and out at the ends
const BAR_X = 20;
const BAR_WIDTH = 360; // px for beta = 1 (c)
const ROW_ONE_Y = 210;
const ROW_TWO_Y = 246;
const BAR_HEIGHT = 14;

interface LengthValues {
  beta: number;
  length: number;
  bullet: number;
}

interface LengthCalc {
  gamma: number;
  contracted: number;
  sum: number;
  /** The ordinary sum passes c (compared after rounding away floating-point noise). */
  beyond: boolean;
  /** The ordinary sum equals c exactly. */
  exact: boolean;
  velocity: number;
}

function computeLength({ beta, length, bullet }: LengthValues): LengthCalc {
  const sum = beta + bullet;
  const rounded = Math.round(sum * 1e6) / 1e6;
  return {
    gamma: gamma(beta),
    contracted: contractedLength(length, beta),
    sum,
    beyond: rounded > 1,
    exact: rounded === 1,
    velocity: addVelocities(beta, bullet),
  };
}

const NOSE = 0.18; // part of the length taken by the pointed nose

/** Ship lying along x from x0 to x1: a round hull with a cone in front and two windows. Only x is squeezed by the motion. */
function drawShip(view: View3d, x0: number, x1: number, window: { rx: number; r: number }, opacity: number): void {
  const parts = 14;
  const shoulder = x1 - NOSE * (x1 - x0);
  const at = (x: number, r: number, i: number): Vec3 => {
    const a = (2 * Math.PI * i) / parts;
    return [x, r * Math.cos(a), r * Math.sin(a)];
  };
  for (let i = 0; i < parts; i += 1) {
    const color = shade(COLORS.orange, 0.72 + 0.35 * Math.cos((2 * Math.PI * (i + 0.5)) / parts));
    view.face([at(x0, HULL, i), at(shoulder, HULL, i), at(shoulder, HULL, i + 1), at(x0, HULL, i + 1)], color, { opacity });
    view.face([at(shoulder, HULL, i), [x1, 0, 0], at(shoulder, HULL, i + 1)], color, { opacity });
  }
  view.face(Array.from({ length: parts }, (_, i) => at(x0, HULL, i)), shade(COLORS.orange, 0.5), { opacity });
  for (const part of [0.3, 0.55]) {
    const pane = Array.from({ length: 16 }, (_, i): Vec3 => {
      const a = (Math.PI * i) / 8;
      const y = window.r * Math.sin(a);
      return [x0 + part * (x1 - x0) + window.rx * Math.cos(a), y, Math.sqrt(HULL ** 2 - y ** 2) + 0.3];
    });
    view.face(pane, '#1e293b', { opacity, bias: 100 });
  }
}

/** A dimension line along x at height y with small end ticks. */
function drawDimension(view: View3d, x0: number, x1: number, y: number, color: string, opacity: number): void {
  view.line([[x0, y, 0], [x1, y, 0]], color, 1.5, { opacity, bias: 200 });
  for (const x of [x0, x1]) view.line([[x, y - 4, 0], [x, y + 4, 0]], color, 1.5, { opacity, bias: 200 });
}

const clamp = (value: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, value));

export function createScene(host: HTMLElement): Scene<LengthValues> {
  const { root, svg } = mountSvg(host, 'Pesawat yang melintas di depan penggaris, diukur pengamat lebih pendek, dan batang kecepatan peluru yang dibandingkan dengan laju cahaya');

  const trackOne = svgEl('rect', { class: 'rl-track', x: BAR_X, y: ROW_ONE_Y, width: BAR_WIDTH, height: BAR_HEIGHT });
  const trackTwo = svgEl('rect', { class: 'rl-track', x: BAR_X, y: ROW_TWO_Y, width: BAR_WIDTH, height: BAR_HEIGHT });
  const shipBar = svgEl('rect', { fill: COLORS.orange, x: BAR_X, y: ROW_ONE_Y, height: BAR_HEIGHT });
  const bulletBar = svgEl('rect', { fill: COLORS.blue, y: ROW_ONE_Y, height: BAR_HEIGHT });
  const overflowArrow = svgEl('polygon', { fill: COLORS.red, points: arrowPoints(374, ROW_ONE_Y + BAR_HEIGHT / 2, 396, ROW_ONE_Y + BAR_HEIGHT / 2, 8) });
  const resultBar = svgEl('rect', { fill: COLORS.green, x: BAR_X, y: ROW_TWO_Y, height: BAR_HEIGHT });
  const sumLabel = svgEl('text', { class: 'rl-text', x: BAR_X, y: ROW_ONE_Y - 5 });
  const warnLabel = svgEl('text', { class: 'rl-warn', x: 380, y: ROW_ONE_Y - 5, 'text-anchor': 'end' });
  const resultLabel = svgEl('text', { class: 'rl-text', x: BAR_X, y: ROW_TWO_Y - 5 });

  function legendItem(x: number, color: string, text: string): SVGElement[] {
    return [svgEl('rect', { x, y: 270, width: 8, height: 8, fill: color }), svgEl('text', { class: 'rl-muted', x: x + 12, y: 278 }, text)];
  }

  svg.append(
    svgEl('text', { class: 'rl-muted', x: 200, y: 16, 'text-anchor': 'middle' }, 'Garis putus-putus: panjang diam L₀. Oranye: panjang menurut pengamat.'),
    svgEl('text', { class: 'rl-muted', x: 200, y: 160, 'text-anchor': 'middle' }, 'Penggaris pengamat (diam): satu garis = 10 m'),
    svgEl('line', { class: 'rl-guide', x1: 10, y1: 170, x2: 390, y2: 170 }),
    svgEl('text', { class: 'rl-muted', x: BAR_X, y: 186 }, 'Peluru ditembakkan ke depan dari pesawat'),
    svgEl('text', { class: 'rl-strong', x: 380, y: 186, 'text-anchor': 'end' }, 'c'),
    trackOne,
    trackTwo,
    shipBar,
    bulletBar,
    resultBar,
    svgEl('line', { class: 'rl-guide', x1: 380, y1: 190, x2: 380, y2: ROW_TWO_Y + BAR_HEIGHT + 4 }),
    overflowArrow,
    sumLabel,
    warnLabel,
    resultLabel,
    ...legendItem(BAR_X, COLORS.orange, 'β pesawat'),
    ...legendItem(92, COLORS.blue, 'β′ peluru di pesawat'),
    ...legendItem(222, COLORS.green, 'w menurut pengamat'),
    svgEl('text', { class: 'rl-muted', x: 200, y: 294, 'text-anchor': 'middle' }, 'Batang penuh = c. Panjang batang sebanding dengan laju.'),
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: LengthValues;
  let calc!: LengthCalc;
  let tau = 0; // animation seconds since the start

  const picture = createPicture3d(svg, { cx: 200, cy: 70, scale: 1, yaw: 0, pitch: 0.24 }, (view) => {
    // Fixed ruler right under the ship: a mark every 10 m, a long mark and a label every 50 m.
    view.box([0, RULER_Y - 4, 0], [380, 8, 26], '#64748b', { bias: -1000 });
    for (let k = 0; k <= 15; k += 1) {
      const x = RULER_X + k * 10 * PX_PER_M;
      const long = k % 5 === 0;
      view.line([[x, RULER_Y, long ? -13 : 0], [x, RULER_Y, 13], [x, RULER_Y - (long ? 8 : 4), 13]], '#e2e8f0', long ? 1.4 : 0.9, { bias: -900 });
      if (long) view.label([x, RULER_Y - 8, 13], 'rl-muted', k === 0 ? '0' : `${k * 10} m`, { dy: 12 });
    }

    const restWidth = values.length * PX_PER_M;
    const width = calc.contracted * PX_PER_M;
    const phase = (tau / PASS_SECONDS + 0.5) % 1; // a pass starts in the middle so the first picture is complete
    const center = restWidth / 2 - 186 + phase * (372 - restWidth);
    const opacity = Math.min(1, phase / FADE, (1 - phase) / FADE);
    const [ghost0, ghost1] = [center - restWidth / 2, center + restWidth / 2];
    const [x0, x1] = [center - width / 2, center + width / 2];
    const shoulder = ghost1 - NOSE * restWidth;
    const outline: Vec3[] = [[ghost0, HULL, 0], [shoulder, HULL, 0], [ghost1, 0, 0], [shoulder, -HULL, 0], [ghost0, -HULL, 0], [ghost0, HULL, 0]];
    view.line(outline, COLORS.grey, 1.5, { dash: '4 3', opacity, bias: 150 });
    for (const x of [ghost0, shoulder]) {
      const ring = Array.from({ length: 25 }, (_, i): Vec3 => [x, HULL * Math.cos((Math.PI * i) / 12), HULL * Math.sin((Math.PI * i) / 12)]);
      view.line(ring, COLORS.grey, 1, { dash: '3 3', opacity });
    }
    const radius = Math.min(7, 0.09 * restWidth); // round windows at rest, squeezed along the motion only
    drawShip(view, x0, x1, { rx: radius / calc.gamma, r: radius }, opacity);
    drawDimension(view, ghost0, ghost1, 24, COLORS.grey, opacity);
    drawDimension(view, x0, x1, -24, COLORS.orange, opacity);
    if (opacity < 0.4) return;
    const middle = clamp(center, -140, 140);
    view.label([middle, 24, 0], 'rl-text', `L₀ = ${formatNumber(values.length, 0)} m`, { dy: -6 });
    view.label([middle, -24, 0], 'rl-strong', `L = ${formatNumber(calc.contracted, 2)} m`, { dy: 14 });
  }, 'rl-halo', { yaw: 0.25, pitch: [0.1, 0.38] });

  function layout(): void {
    const { beta, bullet } = values;
    shipBar.setAttribute('width', (BAR_WIDTH * beta).toFixed(1));
    bulletBar.setAttribute('x', (BAR_X + BAR_WIDTH * beta).toFixed(1));
    bulletBar.setAttribute('width', (BAR_WIDTH * Math.min(bullet, 1 - beta)).toFixed(1));
    overflowArrow.setAttribute('visibility', calc.beyond ? 'visible' : 'hidden');
    resultBar.setAttribute('width', (BAR_WIDTH * calc.velocity).toFixed(1));
    sumLabel.textContent = `Jumlah biasa: β + β′ = ${formatFixed(calc.sum, 2)}`;
    warnLabel.textContent = calc.beyond ? 'melebihi c' : calc.exact ? 'tepat c' : '';
    resultLabel.textContent = `Relativistik: w = ${formatFixed(calc.velocity, 4)}`;
  }

  function readout(): Readout {
    const { beta, length, bullet } = values;
    let note =
      'Hanya panjang searah gerak yang menyusut; tinggi pesawat tidak berubah. Bagi awak di dalam pesawat, panjangnya tetap L₀: penyusutan adalah hasil ukur pengamat yang bergerak relatif terhadap pesawat, bukan pesawat yang dipepat.';
    note += calc.beyond
      ? ` Jumlah biasa β + β′ = ${formatFixed(calc.sum, 2)} melebihi c, padahal tidak ada yang dapat melaju lebih cepat dari c; hasil yang benar w = ${formatFixed(calc.velocity, 4)} tetap kurang dari 1.`
      : ` Hasil relativistik w = ${formatFixed(calc.velocity, 4)} tidak pernah mencapai 1; selisihnya dengan jumlah biasa makin besar bila β dan β′ makin tinggi.`;
    if (tau === 0) note = `Tekan Mulai untuk melihat pesawat melintas. ${note}`;
    return {
      formulaHtml:
        'L = L₀ / γ, w = (β + β′) / (1 + β β′)<br>' +
        `L = ${formatNumber(length, 0)} m / ${formatFixed(calc.gamma, 4)} = <b>${formatNumber(calc.contracted, 4)}</b> m, ` +
        `w = (${formatFixed(beta, 2)} + ${formatFixed(bullet, 2)}) / (1 + ${formatFixed(beta, 2)} × ${formatFixed(bullet, 2)}) = <b>${formatFixed(calc.velocity, 4)}</b>`,
      items: [
        { label: 'Laju pesawat (β = v / c)', value: formatFixed(beta, 2), unit: '' },
        { label: 'Faktor γ', value: formatFixed(calc.gamma, 4), unit: '' },
        { label: 'Panjang diam (L₀)', value: formatNumber(length, 0), unit: 'm' },
        { label: 'Panjang menurut pengamat (L = L₀ / γ)', value: formatNumber(calc.contracted, 4), unit: 'm' },
        { label: 'Penyusutan (L₀ − L)', value: formatNumber(length - calc.contracted, 4), unit: 'm' },
        { label: 'Laju peluru di pesawat (β′)', value: formatFixed(bullet, 2), unit: '' },
        { label: 'Jumlah biasa (β + β′)', value: formatFixed(calc.sum, 2), unit: '' },
        { label: 'Relativistik (w)', value: formatFixed(calc.velocity, 4), unit: '' },
        { label: 'Laju peluru menurut pengamat (w · c)', value: formatSci(calc.velocity * SPEED_OF_LIGHT, 3), unit: 'm/s' },
        { label: 'Selisih dengan c (1 − w)', value: formatFixed(1 - calc.velocity, 4), unit: '' },
      ],
      note,
    };
  }

  return {
    update(next: LengthValues): Readout {
      values = next;
      calc = computeLength(values);
      tau = 0;
      layout();
      picture.redraw();
      return readout();
    },
    tick(dt: number): Readout {
      tau += dt;
      picture.redraw();
      return readout();
    },
    reset(): void {
      tau = 0;
      picture.resetView();
      if (calc) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
