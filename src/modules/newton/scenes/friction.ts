// Menengah level: a block let go from rest on a (possibly flat) incline, pulled up the slope by a force, with
// static and kinetic friction. Static friction adjusts to the pull up to mu_s N; beyond that the block slides.
// Positive numbers point up the slope. Position follows s = a t^2 / 2 exactly.
import { slidingOnIncline, timeToTravel } from '../../../core/physics/newton';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { mountSvg } from './view';

export const LIMIT_M = 3.5; // the block may travel this far up or down the slope before the run ends
const SLOPE_M = 8; // drawn slope length
const PX_PER_M = 35;
const START_M = 4; // block starts at this distance along the slope
const ORIGIN = { x: 60, y: 238 };
const HALF = { length: 18, height: 12 };
const ARROW_MAX = 46;

const STATE_TEXT: Record<string, string> = { diam: 'Diam', naik: 'Meluncur naik', turun: 'Meluncur turun' };

/** Pure physics for this scene. mass kg, force N, angle degrees. Returns the incline result plus `duration` (s). */
export function computeFriction({ mass, force, angle, muS, muK }: { mass: number; force: number; angle: number; muS: number; muK: number }) {
  const result = slidingOnIncline({ mass, appliedForce: force, angleDeg: angle, muStatic: muS, muKinetic: muK });
  const duration = result.state === 'diam' ? Infinity : timeToTravel(LIMIT_M, 0, Math.abs(result.acceleration));
  return { ...result, duration };
}

export interface FrictionValues {
  mass: number;
  force: number;
  angle: number;
  muS: number;
  muK: number;
}

type Vec = { x: number; y: number };

export function createScene(host: HTMLElement): Scene<FrictionValues> {
  const { root, svg } = mountSvg(host, 'Balok di bidang miring dengan gesekan dan diagram gaya');

  const wedge = svgEl('polygon', { class: 'nw-surface' });
  const blockGroup = svgEl('g');
  blockGroup.append(svgEl('rect', { class: 'nw-block', x: -HALF.length, y: -HALF.height, width: 2 * HALF.length, height: 2 * HALF.height, rx: 2 }));
  const arrows = {
    weight: svgEl('polygon', { class: 'nw-weight' }),
    normal: svgEl('polygon', { class: 'nw-normal' }),
    applied: svgEl('polygon', { class: 'nw-applied' }),
    friction: svgEl('polygon', { class: 'nw-friction' }),
  };
  const labels = {
    weight: svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'W'),
    normal: svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'N'),
    applied: svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'F'),
    friction: svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'f'),
  };
  const info = svgEl('text', { class: 'nw-muted', x: 10, y: 18 });
  const stateLabel = svgEl('text', { class: 'nw-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const angleLabel = svgEl('text', { class: 'nw-muted' });
  const timeLabel = svgEl('text', { class: 'nw-muted', x: 390, y: 34, 'text-anchor': 'end' });

  svg.append(
    svgEl('line', { class: 'nw-floor', x1: 30, y1: ORIGIN.y, x2: 392, y2: ORIGIN.y }),
    wedge,
    info,
    stateLabel,
    timeLabel,
    angleLabel,
    blockGroup,
    arrows.weight, arrows.normal, arrows.applied, arrows.friction,
    labels.weight, labels.normal, labels.applied, labels.friction,
    svgEl('text', { class: 'nw-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'Panjang panah memakai satu skala. Positif = ke atas lereng.'),
  );

  let values: FrictionValues;
  let calc: ReturnType<typeof computeFriction>;
  let t = 0;
  let done = false;

  function slide() {
    if (calc.state === 'diam') return { time: 0, s: 0, reached: false };
    const reached = t >= calc.duration;
    const time = reached ? calc.duration : t;
    const s = reached ? Math.sign(calc.acceleration) * LIMIT_M : 0.5 * calc.acceleration * time * time;
    return { time, s, reached };
  }

  function draw() {
    const theta = (values.angle * Math.PI) / 180;
    const u = { x: Math.cos(theta), y: -Math.sin(theta) }; // up the slope
    const n = { x: -Math.sin(theta), y: -Math.cos(theta) }; // out of the surface
    const length = SLOPE_M * PX_PER_M;
    const top = { x: ORIGIN.x + length * u.x, y: ORIGIN.y + length * u.y };
    wedge.setAttribute('points', `${ORIGIN.x},${ORIGIN.y} ${top.x.toFixed(1)},${ORIGIN.y} ${top.x.toFixed(1)},${top.y.toFixed(1)}`);

    const { s, time } = slide();
    const along = (START_M + s) * PX_PER_M;
    const cx = ORIGIN.x + u.x * along + n.x * HALF.height;
    const cy = ORIGIN.y + u.y * along + n.y * HALF.height;
    blockGroup.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${(-values.angle).toFixed(1)})`);

    const scale = ARROW_MAX / Math.max(calc.weight, calc.normal, values.force, Math.abs(calc.friction), 1e-9);
    const place = (name: keyof typeof arrows, from: Vec, direction: Vec, force: number, offset = 8) => {
      const len = force * scale;
      const tip = { x: from.x + direction.x * len, y: from.y + direction.y * len };
      arrows[name].setAttribute('points', len >= 4 ? arrowPoints(from.x, from.y, tip.x, tip.y, 4) : '');
      labels[name].style.display = len >= 4 ? '' : 'none';
      // Labels stay inside the drawing and below the status text in the top corners.
      labels[name].setAttribute('x', Math.min(392, Math.max(8, tip.x + direction.x * offset)).toFixed(1));
      labels[name].setAttribute('y', Math.min(288, Math.max(46, tip.y + direction.y * offset + 4)).toFixed(1));
    };
    const center = { x: cx, y: cy };
    place('weight', center, { x: 0, y: 1 }, calc.weight);
    place('normal', center, n, calc.normal);
    place('applied', { x: cx + u.x * HALF.length, y: cy + u.y * HALF.length }, u, values.force);
    const contact = { x: cx - n.x * HALF.height, y: cy - n.y * HALF.height };
    place('friction', contact, { x: u.x * Math.sign(calc.friction || 1), y: u.y * Math.sign(calc.friction || 1) }, Math.abs(calc.friction));

    info.textContent = `m = ${formatNumber(values.mass, 1)} kg · θ = ${formatNumber(values.angle, 0)}°`;
    stateLabel.textContent = STATE_TEXT[calc.state];
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
    angleLabel.textContent = values.angle > 0 ? `θ = ${formatNumber(values.angle, 0)}°` : '';
    angleLabel.setAttribute('x', String(ORIGIN.x + 78));
    angleLabel.setAttribute('y', String(ORIGIN.y - 6));
  }

  function readout() {
    const { time, reached } = slide();
    // Nothing can move while static friction holds, so the clock is not left running for nothing.
    done = reached || calc.state === 'diam';
    const f = (n: number) => formatFixed(n, 2);
    const parts = `${f(values.force)} − ${f(calc.parallel)}`;
    const formulaHtml =
      calc.state === 'diam'
        ? `|f<sub>s</sub>| = |F − m g sin θ| = |${parts}| = <b>${f(Math.abs(calc.friction))}</b> N ≤ μ<sub>s</sub> N = ${f(calc.maxStatic)} N${calc.friction === 0 ? '' : calc.friction < 0 ? ' (ke bawah lereng)' : ' (ke atas lereng)'}`
        : `m a = F − m g sin θ ${calc.state === 'naik' ? '−' : '+'} μ<sub>k</sub> N<br>` +
          `${formatNumber(values.mass, 1)} · a = ${parts} ${calc.state === 'naik' ? '−' : '+'} ${f(calc.kineticFriction)} = ${f(calc.net)} N → a = <b>${f(calc.acceleration)}</b> m/s²`;
    let note: string;
    if (calc.state === 'diam') {
      note = 'Selisih antara gaya tarik dan komponen berat sejajar lereng masih lebih kecil daripada gesekan statis maksimum μs N, jadi balok diam. Gesekan statis menyesuaikan diri dengan gaya yang memaksanya bergerak, sama besar dan berlawanan arah, sampai batas μs N.';
    } else {
      note = `Gaya penggerak melebihi gesekan statis maksimum (${f(calc.maxStatic)} N), jadi balok meluncur ${calc.state === 'naik' ? 'naik' : 'turun'} dan gesekan kinetis μk N melawan geraknya.`;
    }
    if (calc.kineticClamped) note += ' Catatan: μk lebih besar dari μs, padahal biasanya μk ≤ μs, jadi dihitung dengan μk = μs.';
    if (reached) note = `Balok mencapai ujung lintasan ${LIMIT_M} m. ${note}`;
    else if (time === 0 && calc.state !== 'diam') note = `Tekan Mulai untuk melepas balok. ${note}`;
    return {
      formulaHtml,
      items: [
        { label: 'Berat (W = m g)', value: f(calc.weight), unit: 'N' },
        { label: 'Komponen berat sejajar lereng (m g sin θ)', value: f(calc.parallel), unit: 'N' },
        { label: 'Gaya normal (N = m g cos θ)', value: f(calc.normal), unit: 'N' },
        { label: 'Gesekan statis maksimum (μs N)', value: f(calc.maxStatic), unit: 'N' },
        { label: 'Gesekan yang bekerja (f)', value: `${f(Math.abs(calc.friction))} ${calc.friction > 0 ? '(ke atas lereng)' : calc.friction < 0 ? '(ke bawah lereng)' : ''}`.trim(), unit: 'N' },
        { label: 'Gaya total sejajar lereng (ΣF)', value: f(calc.net), unit: 'N' },
        { label: 'Percepatan (a)', value: f(calc.acceleration), unit: 'm/s²' },
        { label: 'Keadaan', value: STATE_TEXT[calc.state], unit: '' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: FrictionValues) {
      values = next;
      calc = computeFriction({ mass: values.mass, force: values.force, angle: values.angle, muS: values.muS, muK: values.muK });
      t = 0;
      done = false;
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done && calc.state !== 'diam') {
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
