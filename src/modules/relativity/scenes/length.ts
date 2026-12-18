// Menengah level: a spaceship of proper length L0 passes an observer's ruler. The observer measures L = L0 / gamma along the
// motion (the height does not change), drawn on the ruler's scale with the rest length as a dashed outline. Below, a bullet
// fired forward from the ship at beta' (as measured on the ship): the ordinary sum beta + beta' can pass c, the relativistic
// w = (beta + beta') / (1 + beta beta') never does (core/physics/relativity.ts). Positions come from formulas, not integration.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { addVelocities, contractedLength, gamma } from '../../../core/physics/relativity';
import { SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const PX_PER_M = 2.4; // ruler scale: 10 m = 24 px, so a 100 m ship is 240 px long
const RULER_X = 10;
const RULER_Y = 124;
const SHIP_TOP = 52;
const SHIP_BOTTOM = 82;
const SHIP_MIDDLE = (SHIP_TOP + SHIP_BOTTOM) / 2;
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

/** Outline of a ship with a pointed nose to the right, spanning x0..x1 px. */
function shipPoints(x0: number, x1: number): string {
  const nose = 0.18 * (x1 - x0);
  return [
    [x0, SHIP_TOP],
    [x1 - nose, SHIP_TOP],
    [x1, SHIP_MIDDLE],
    [x1 - nose, SHIP_BOTTOM],
    [x0, SHIP_BOTTOM],
  ]
    .map(([x, y]) => `${x.toFixed(1)},${y}`)
    .join(' ');
}

/** A horizontal dimension line from x0 to x1 at y with small end ticks. */
function dimensionPath(x0: number, x1: number, y: number): string {
  return `M${x0.toFixed(1)} ${y - 4}V${y + 4}M${x0.toFixed(1)} ${y}H${x1.toFixed(1)}M${x1.toFixed(1)} ${y - 4}V${y + 4}`;
}

const clamp = (value: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, value));

export function createScene(host: HTMLElement): Scene<LengthValues> {
  const { root, svg } = mountSvg(host, 'Pesawat yang melintas di depan penggaris, diukur pengamat lebih pendek, dan batang kecepatan peluru yang dibandingkan dengan laju cahaya');

  // Fixed ruler: a tick every 10 m, a long tick and a label every 50 m.
  const ruler = svgEl('g');
  ruler.append(svgEl('line', { class: 'rl-axis', x1: RULER_X, y1: RULER_Y, x2: 390, y2: RULER_Y }));
  for (let k = 0; k <= 15; k += 1) {
    const x = RULER_X + k * 10 * PX_PER_M;
    const long = k % 5 === 0;
    ruler.append(svgEl('line', { class: 'rl-axis', x1: x, y1: RULER_Y, x2: x, y2: RULER_Y + (long ? 10 : 6) }));
    if (long) ruler.append(svgEl('text', { class: 'rl-muted', x, y: RULER_Y + 22, 'text-anchor': 'middle' }, k === 0 ? '0' : `${k * 10} m`));
  }

  const ghost = svgEl('polygon', { class: 'rl-ghost' });
  const ghostDimension = svgEl('path', { fill: 'none', stroke: COLORS.grey, 'stroke-width': 1.5 });
  const ghostLabel = svgEl('text', { class: 'rl-text', y: 38, 'text-anchor': 'middle' });
  const shipGroup = svgEl('g');
  const ship = svgEl('polygon', { fill: COLORS.orange, stroke: '#7c2d12', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  const windows = [svgEl('ellipse', { cy: SHIP_MIDDLE, fill: '#0f172a', 'fill-opacity': 0.75 }), svgEl('ellipse', { cy: SHIP_MIDDLE, fill: '#0f172a', 'fill-opacity': 0.75 })];
  shipGroup.append(ship, ...windows);
  const shipDimension = svgEl('path', { fill: 'none', stroke: COLORS.orange, 'stroke-width': 1.5 });
  const shipLabel = svgEl('text', { class: 'rl-strong', y: 107, 'text-anchor': 'middle' });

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
    ruler,
    ghost,
    ghostDimension,
    ghostLabel,
    shipGroup,
    shipDimension,
    shipLabel,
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

  function draw(): void {
    const restWidth = values.length * PX_PER_M;
    const width = calc.contracted * PX_PER_M;
    const phase = (tau / PASS_SECONDS + 0.5) % 1; // a pass starts in the middle so the first picture is complete
    const center = restWidth / 2 + 14 + phase * (372 - restWidth);
    const x0 = center - width / 2;
    const x1 = center + width / 2;
    const opacity = Math.min(1, phase / FADE, (1 - phase) / FADE);

    ghost.setAttribute('points', shipPoints(center - restWidth / 2, center + restWidth / 2));
    ghost.setAttribute('opacity', opacity.toFixed(2));
    ghostDimension.setAttribute('d', dimensionPath(center - restWidth / 2, center + restWidth / 2, 44));
    ghostDimension.setAttribute('opacity', opacity.toFixed(2));
    ghostLabel.setAttribute('x', clamp(center, 60, 340).toFixed(1));
    ghostLabel.setAttribute('opacity', opacity.toFixed(2));
    ship.setAttribute('points', shipPoints(x0, x1));
    shipGroup.setAttribute('opacity', opacity.toFixed(2));
    const radius = Math.min(7, 0.09 * restWidth); // round windows at rest, squeezed along the motion only
    windows.forEach((window, i) => {
      window.setAttribute('cx', (x0 + width * (0.3 + 0.25 * i)).toFixed(1));
      window.setAttribute('rx', (radius / calc.gamma).toFixed(2));
      window.setAttribute('ry', radius.toFixed(2));
    });
    shipDimension.setAttribute('d', dimensionPath(x0, x1, 96));
    shipDimension.setAttribute('opacity', opacity.toFixed(2));
    shipLabel.setAttribute('x', clamp(center, 60, 340).toFixed(1));
    shipLabel.setAttribute('opacity', opacity.toFixed(2));
  }

  function layout(): void {
    const { beta, bullet } = values;
    ghostLabel.textContent = `L₀ = ${formatNumber(values.length, 0)} m`;
    shipLabel.textContent = `L = ${formatNumber(calc.contracted, 2)} m`;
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
