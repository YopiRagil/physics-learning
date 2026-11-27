// Lanjut level: block m1 on a table with friction, pulled by a hanging block m2 over a massless pulley.
// a = (m2 g - mu m1 g) / (m1 + m2), T = m2 (g - a). Both blocks move the same distance s = a t^2 / 2.
import { connectedBlocks, timeToTravel } from '../../../core/physics/newton';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { mountSvg } from './view';

export const DROP_M = 1.5; // distance m2 may fall before the run ends
const PX_PER_M = 45;
const TABLE = { x0: 30, x1: 282, top: 106, bottom: 130 };
const PULLEY = { x: 290, y: 102, r: 10 }; // top of the pulley is at the height of the rope on the table
const STRING_X = PULLEY.x + PULLEY.r;
const M2_TOP_START = 130;
const M1_RIGHT_START = 140;
const ARROW_MAX = 56;

/** Pure physics for this scene: masses in kg, mu (no unit). Returns connectedBlocks() plus `duration` (s). */
export function computeAtwood({ m1, m2, mu }: { m1: number; m2: number; mu: number }) {
  const result = connectedBlocks({ m1, m2, mu });
  return { ...result, duration: result.moves ? timeToTravel(DROP_M, 0, result.acceleration) : Infinity };
}

export interface AtwoodValues {
  m1: number;
  m2: number;
  mu: number;
}

export function createScene(host: HTMLElement): Scene<AtwoodValues> {
  const { root, svg } = mountSvg(host, 'Balok di meja ditarik beban yang menggantung lewat tali dan katrol');

  const block1 = svgEl('rect', { class: 'nw-block', y: TABLE.top - 28, width: 44, height: 28, rx: 3 });
  const block2 = svgEl('rect', { class: 'nw-block-b', width: 36, height: 36, rx: 3 });
  const rope = svgEl('path', { class: 'nw-string' });
  const label1 = svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' });
  label1.style.fill = '#0b1220'; // dark text on the orange block
  const label2 = svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' });
  const arrows = {
    tension1: svgEl('polygon', { class: 'nw-tension' }),
    friction: svgEl('polygon', { class: 'nw-friction' }),
    tension2: svgEl('polygon', { class: 'nw-tension' }),
    weight2: svgEl('polygon', { class: 'nw-weight' }),
  };
  const labels = {
    tension1: svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'T'),
    friction: svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'f'),
    tension2: svgEl('text', { class: 'nw-strong' }, 'T'),
    weight2: svgEl('text', { class: 'nw-strong' }, 'W₂'),
  };
  const stateLabel = svgEl('text', { class: 'nw-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const timeLabel = svgEl('text', { class: 'nw-muted', x: 390, y: 34, 'text-anchor': 'end' });
  const info = svgEl('text', { class: 'nw-muted', x: 10, y: 18 });

  svg.append(
    svgEl('rect', { x: TABLE.x0, y: TABLE.top, width: TABLE.x1 - TABLE.x0, height: TABLE.bottom - TABLE.top, class: 'nw-surface' }),
    svgEl('rect', { x: TABLE.x0 + 14, y: TABLE.bottom, width: 10, height: 142, class: 'nw-surface' }),
    svgEl('rect', { x: TABLE.x1 - 24, y: TABLE.bottom, width: 10, height: 142, class: 'nw-surface' }),
    svgEl('line', { class: 'nw-floor', x1: 20, y1: 272, x2: 392, y2: 272 }),
    svgEl('line', { x1: TABLE.x1, y1: TABLE.top, x2: PULLEY.x, y2: PULLEY.y, stroke: 'var(--c-stage-muted)', 'stroke-width': 2 }),
    svgEl('circle', { cx: PULLEY.x, cy: PULLEY.y, r: PULLEY.r, fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 2 }),
    rope,
    block1,
    block2,
    label1,
    label2,
    info,
    stateLabel,
    timeLabel,
    arrows.tension1, arrows.friction, arrows.tension2, arrows.weight2,
    labels.tension1, labels.friction, labels.tension2, labels.weight2,
    svgEl('text', { class: 'nw-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'Tali dan katrol tak bermassa. Satu skala untuk semua panah.'),
  );

  let values: AtwoodValues;
  let calc: ReturnType<typeof computeAtwood>;
  let t = 0;
  let done = false;

  function motion() {
    if (!calc.moves) return { time: 0, s: 0, v: 0, reached: false };
    const reached = t >= calc.duration;
    const time = reached ? calc.duration : t;
    return { time, s: reached ? DROP_M : 0.5 * calc.acceleration * time * time, v: calc.acceleration * time, reached };
  }

  function draw() {
    const { s, time } = motion();
    const right = M1_RIGHT_START + s * PX_PER_M;
    const top2 = M2_TOP_START + s * PX_PER_M;
    block1.setAttribute('x', String(right - 44));
    block2.setAttribute('x', String(STRING_X - 18));
    block2.setAttribute('y', String(top2));
    rope.setAttribute('d', `M${right},${TABLE.top - 14} H${PULLEY.x} A${PULLEY.r} ${PULLEY.r} 0 0 1 ${STRING_X},${PULLEY.y} V${top2}`);
    label1.setAttribute('x', String(right - 22));
    label1.setAttribute('y', String(TABLE.top - 9));
    label1.textContent = `${formatNumber(values.m1, 0)} kg`;
    label2.setAttribute('x', String(STRING_X));
    label2.setAttribute('y', String(top2 + 22));
    label2.textContent = `${formatNumber(values.m2, 0)} kg`;

    const scale = ARROW_MAX / Math.max(calc.tension, calc.friction, calc.pull, 1e-9);
    const show = (name: keyof typeof arrows, points: string, force: number) => {
      arrows[name].setAttribute('points', force * scale >= 4 ? points : '');
      labels[name].style.display = force * scale >= 4 ? '' : 'none';
    };
    const lenT = calc.tension * scale;
    const lenF = calc.friction * scale;
    const lenW = calc.pull * scale;
    // m1: tension pulls right (toward the pulley), friction acts left from the table contact.
    show('tension1', arrowPoints(right, TABLE.top - 20, right + lenT, TABLE.top - 20, 4), calc.tension);
    labels.tension1.setAttribute('x', String(right + lenT / 2));
    labels.tension1.setAttribute('y', String(TABLE.top - 28));
    show('friction', arrowPoints(right - 44, TABLE.top - 4, right - 44 - lenF, TABLE.top - 4, 4), calc.friction);
    labels.friction.setAttribute('x', String(right - 44 - lenF / 2));
    labels.friction.setAttribute('y', String(TABLE.top - 10));
    // m2: tension pulls up, weight pulls down, both from the block's center.
    const c2 = top2 + 18;
    show('tension2', arrowPoints(STRING_X + 24, c2, STRING_X + 24, c2 - lenT, 4), calc.tension);
    labels.tension2.setAttribute('x', String(STRING_X + 30));
    labels.tension2.setAttribute('y', String(c2 - lenT / 2 + 4));
    show('weight2', arrowPoints(STRING_X + 24, c2, STRING_X + 24, c2 + lenW, 4), calc.pull);
    labels.weight2.setAttribute('x', String(STRING_X + 30));
    labels.weight2.setAttribute('y', String(c2 + lenW / 2 + 4));

    info.textContent = `μ = ${formatFixed(values.mu, 2)}`;
    stateLabel.textContent = calc.moves ? 'Bergerak' : 'Diam';
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const { time, s, v, reached } = motion();
    done = reached || !calc.moves; // a system held by friction has nothing to animate
    const f = (n: number) => formatFixed(n, 2);
    const g = formatFixed(STANDARD_GRAVITY, 5);
    const formulaHtml = calc.moves
      ? 'a = (m<sub>2</sub> g − μ m<sub>1</sub> g) / (m<sub>1</sub> + m<sub>2</sub>)<br>' +
        `a = (${formatNumber(values.m2, 0)} · ${g} − ${formatFixed(values.mu, 2)} · ${formatNumber(values.m1, 0)} · ${g}) / (${formatNumber(values.m1, 0)} + ${formatNumber(values.m2, 0)}) = <b>${f(calc.acceleration)}</b> m/s²`
      : `m<sub>2</sub> g = ${f(calc.pull)} N ≤ μ m<sub>1</sub> g = ${f(calc.maxFriction)} N → <b>diam</b>, a = 0`;
    let note: string = calc.moves
      ? 'Tali yang sama menarik kedua balok dengan tegangan T. Balok m₁ dipercepat oleh T dikurangi gesekan, balok m₂ oleh berat dikurangi T. Menjumlahkan kedua persamaan, T saling menghilang dan memberi a. Pasangan aksi-reaksi: tali menarik balok dan balok menarik tali dengan gaya sama besar.'
      : 'Berat m₂ belum cukup untuk mengalahkan gesekan statis maksimum pada m₁, jadi sistem diam. Gesekan statis sebesar berat m₂ menahan balok, dan tali menegang dengan T = m₂ g.';
    if (reached) note = `Balok m₂ turun ${DROP_M} m dan mencapai batas. ${note}`;
    else if (calc.moves && time === 0) note = `Tekan Mulai untuk melepas sistem. ${note}`;
    return {
      formulaHtml,
      items: [
        { label: 'Percepatan (a)', value: f(calc.acceleration), unit: 'm/s²' },
        { label: 'Tegangan tali (T)', value: f(calc.tension), unit: 'N' },
        { label: 'Berat m₂ (W₂ = m₂ g)', value: f(calc.pull), unit: 'N' },
        { label: 'Gesekan pada m₁ (f)', value: f(calc.friction), unit: 'N' },
        { label: 'Gesekan maksimum (μ m₁ g)', value: f(calc.maxFriction), unit: 'N' },
        { label: 'Kecepatan (v)', value: f(v), unit: 'm/s' },
        { label: 'Jarak tempuh (s)', value: f(s), unit: 'm' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: AtwoodValues) {
      values = next;
      calc = computeAtwood(values);
      t = 0;
      done = false;
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done && calc.moves) {
        t += dt;
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
