// Menengah level: a real heat engine that reaches a chosen fraction of the Carnot efficiency. Static scene: a simple Sankey
// diagram (band widths proportional to the energy in joules) splits the heat taken in, Qh, into the work W = eta Qh and the heat
// given to the cold reservoir, Qc = Qh - W. Two bars compare the real efficiency with the Carnot limit.
import { formatFixed } from '../../../core/format';
import { carnotEfficiency, engineFlow } from '../../../core/physics/carnot';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, joule, mountSvg, percent, px } from './view';

const PX_PER_J = 0.03; // band width scale: 2000 J -> 60 px
const CENTER_X = 110; // centre line of the incoming band
const SPLIT_Y = 120; // where the band splits
const TURN_Y = 160; // height of the horizontal work band
const WORK_END = 300;
const HOT = { y0: 24, y1: 56 };
const COLD = { y0: 232, y1: 262 };
const BARS = { x0: 218, x1: 384, rows: [42, 78] };

export interface EngineValues {
  /** Hot reservoir temperature, K. */
  hot: number;
  /** Cold reservoir temperature, K. */
  cold: number;
  /** Heat taken in per cycle, J. */
  heatIn: number;
  /** Fraction of the Carnot efficiency, percent. */
  fraction: number;
}

/** Pure physics for this scene (core/physics/carnot.ts). */
export function computeEngine({ hot, cold, heatIn, fraction }: EngineValues) {
  return { carnot: carnotEfficiency(hot, cold), ...engineFlow(hot, cold, heatIn, fraction / 100) };
}

export function createScene(host: HTMLElement): Scene<EngineValues> {
  const { root, svg } = mountSvg(host, 'Diagram aliran energi mesin kalor: kalor masuk terbagi menjadi kerja dan kalor buang, serta perbandingan efisiensi nyata dan efisiensi Carnot');

  const hotText = svgEl('text', { class: 'cn-text', x: 110, y: HOT.y0 + 20, 'text-anchor': 'middle' });
  const coldText = svgEl('text', { class: 'cn-text', x: 110, y: COLD.y0 + 19, 'text-anchor': 'middle' });
  const inBand = svgEl('polyline', { fill: 'none', stroke: COLORS.hot, 'stroke-linejoin': 'miter' });
  const workBand = svgEl('polyline', { fill: 'none', stroke: COLORS.work, 'stroke-linejoin': 'miter' });
  const outBand = svgEl('polyline', { fill: 'none', stroke: COLORS.cold, 'stroke-linejoin': 'miter' });
  const workHead = svgEl('polygon', { fill: COLORS.work });
  const outHead = svgEl('polygon', { fill: COLORS.cold });
  const inLabel = svgEl('text', { class: 'cn-strong cn-halo', y: 104 });
  const workLabel = svgEl('text', { class: 'cn-strong cn-halo', x: WORK_END, 'text-anchor': 'end' });
  const outLabel = svgEl('text', { class: 'cn-strong cn-halo', y: 224 });
  const barLayer = BARS.rows.map((y, i) => ({
    label: svgEl('text', { class: 'cn-text', x: BARS.x0, y: y - 6 }),
    fill: svgEl('rect', { x: BARS.x0, y, height: 10, fill: i === 0 ? '#94a3b8' : COLORS.work }),
  }));
  const workLine = svgEl('text', { class: 'cn-text', x: 390, y: 200, 'text-anchor': 'end' });
  const outLine = svgEl('text', { class: 'cn-text', x: 390, y: 216, 'text-anchor': 'end' });
  const status = svgEl('text', { class: 'cn-muted', x: 200, y: 288, 'text-anchor': 'middle' });

  svg.append(
    svgEl('text', { class: 'cn-muted', x: 10, y: 14 }, 'Aliran energi satu siklus (lebar pita sebanding energi)'),
    svgEl('rect', { x: 20, y: HOT.y0, width: 180, height: HOT.y1 - HOT.y0, rx: 4, fill: COLORS.hot, 'fill-opacity': 0.25, stroke: COLORS.hot }),
    svgEl('rect', { x: 20, y: COLD.y0, width: 180, height: COLD.y1 - COLD.y0, rx: 4, fill: COLORS.cold, 'fill-opacity': 0.25, stroke: COLORS.cold }),
    hotText, coldText, inBand, outBand, workBand, workHead, outHead, inLabel, workLabel, outLabel,
    ...barLayer.flatMap((b, i) => [
      b.label,
      svgEl('rect', { class: 'cn-frame', x: BARS.x0, y: BARS.rows[i], width: BARS.x1 - BARS.x0, height: 10 }),
      b.fill,
    ]),
    svgEl('text', { class: 'cn-muted', x: BARS.x1, y: BARS.rows[1] + 24, 'text-anchor': 'end' }, 'Batang penuh = 100 %'),
    workLine, outLine, status,
  );

  let readout: Readout;

  function update(values: EngineValues): Readout {
    const { hot, cold, heatIn, fraction } = values;
    const r = computeEngine(values);
    hotText.textContent = `Reservoir panas: Th = ${formatFixed(hot, 0)} K`;
    coldText.textContent = `Reservoir dingin: Tc = ${formatFixed(cold, 0)} K`;

    // Bands: the incoming band (width H) splits into the work band on its right and the heat-out band on its left.
    const total = heatIn * PX_PER_J;
    const w = Math.max(1, r.work * PX_PER_J);
    const c = Math.max(1, r.heatOut * PX_PER_J);
    const left = CENTER_X - total / 2;
    const right = CENTER_X + total / 2;
    inBand.setAttribute('points', `${px(CENTER_X)},${HOT.y1} ${px(CENTER_X)},${SPLIT_Y}`);
    inBand.setAttribute('stroke-width', px(total));
    const wx = right - w / 2;
    workBand.setAttribute('points', `${px(wx)},${SPLIT_Y - 0.5} ${px(wx)},${TURN_Y} ${WORK_END},${TURN_Y}`);
    workBand.setAttribute('stroke-width', px(w));
    const headHalf = w / 2 + 5;
    workHead.setAttribute('points', `${WORK_END},${px(TURN_Y - headHalf)} ${WORK_END + 14},${TURN_Y} ${WORK_END},${px(TURN_Y + headHalf)}`);
    const cx = left + c / 2;
    const outEnd = COLD.y0 - 12;
    outBand.setAttribute('points', `${px(cx)},${SPLIT_Y - 0.5} ${px(cx)},${outEnd}`);
    outBand.setAttribute('stroke-width', px(c));
    const outHalf = c / 2 + 5;
    outHead.setAttribute('points', `${px(cx - outHalf)},${outEnd} ${px(cx)},${COLD.y0} ${px(cx + outHalf)},${outEnd}`);
    inLabel.setAttribute('x', px(right + 8));
    inLabel.textContent = `Qh = ${joule(heatIn)} J`;
    workLabel.setAttribute('y', px(TURN_Y - Math.max(w / 2, headHalf) - 6));
    workLabel.textContent = `W = ${joule(r.work)} J`;
    outLabel.setAttribute('x', px(left + c + 8));
    outLabel.textContent = `Qc = ${joule(r.heatOut)} J`;

    barLayer[0].label.textContent = `Batas Carnot: ${percent(r.carnot)} %`;
    barLayer[1].label.textContent = `Mesin ini: ${percent(r.efficiency)} %`;
    barLayer[0].fill.setAttribute('width', px(r.carnot * (BARS.x1 - BARS.x0)));
    barLayer[1].fill.setAttribute('width', px(r.efficiency * (BARS.x1 - BARS.x0)));
    workLine.textContent = `W = η Qh = ${joule(r.work)} J`;
    outLine.textContent = `Qc = Qh − W = ${joule(r.heatOut)} J`;
    status.textContent =
      fraction >= 100
        ? 'Fraksi 100 %: mesin Carnot ideal, tidak dicapai mesin nyata.'
        : 'Mesin nyata selalu di bawah batas Carnot (gesekan, aliran kalor tak ideal).';

    readout = {
      formulaHtml:
        `η<sub>Carnot</sub> = 1 − T<sub>c</sub> / T<sub>h</sub> = 1 − ${formatFixed(cold, 0)} K / ${formatFixed(hot, 0)} K = <b>${percent(r.carnot)} %</b><br>` +
        `η = ${formatFixed(fraction, 0)} % × ${percent(r.carnot)} % = <b>${percent(r.efficiency)} %</b><br>` +
        `W = η Q<sub>h</sub> = ${percent(r.efficiency)} % × ${joule(heatIn)} J = <b>${joule(r.work)} J</b><br>` +
        `Q<sub>c</sub> = Q<sub>h</sub> − W = ${joule(heatIn)} J − ${joule(r.work)} J = <b>${joule(r.heatOut)} J</b>`,
      items: [
        { label: 'Suhu reservoir panas (Th)', value: formatFixed(hot, 0), unit: 'K' },
        { label: 'Suhu reservoir dingin (Tc)', value: formatFixed(cold, 0), unit: 'K' },
        { label: 'Efisiensi Carnot (batas atas)', value: percent(r.carnot), unit: '%' },
        { label: 'Efisiensi mesin (η)', value: percent(r.efficiency), unit: '%' },
        { label: 'Kalor masuk (Qh)', value: joule(heatIn), unit: 'J' },
        { label: 'Kerja (W = η Qh)', value: joule(r.work), unit: 'J' },
        { label: 'Kalor buang (Qc = Qh − W)', value: joule(r.heatOut), unit: 'J' },
      ],
      note:
        'Kerja selalu lebih kecil dari kalor masuk: sebagian kalor pasti dibuang ke reservoir dingin. Bahkan mesin Carnot ideal (fraksi 100 %) membuang Qc = Qh Tc/Th. Suhu dihitung dalam kelvin, bukan derajat Celsius.',
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
