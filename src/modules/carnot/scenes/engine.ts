// Menengah level: a real heat engine that reaches a chosen fraction of the Carnot efficiency. Static scene: solid 3D
// bands (widths proportional to the energy in joules, as in a Sankey diagram) split the heat taken in, Qh, into the work W = eta Qh and the heat
// given to the cold reservoir, Qc = Qh - W. Two flat bars compare the real efficiency with the Carnot limit.
import { formatFixed } from '../../../core/format';
import { carnotEfficiency, engineFlow } from '../../../core/physics/carnot';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, joule, mountSvg, percent, px } from './view';

const PX_PER_J = 0.03; // band width scale: 2000 J -> 60 px
// Picture in px around the middle of the stage.
const CENTER_X = -90; // middle of the incoming band
const SPLIT_Y = 30; // where the band splits
const TURN_Y = -10; // height of the horizontal work band
const WORK_END = 100;
const HEAD = 14; // length of the arrowheads
const BAND_DEPTH = 24;
const RESERVOIR = { width: 180, height: 32, depth: 44, hotY: 108, coldY: -98 };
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

  const barLayer = BARS.rows.map((y, i) => ({
    label: svgEl('text', { class: 'cn-text', x: BARS.x0, y: y - 6 }),
    fill: svgEl('rect', { x: BARS.x0, y, height: 10, fill: i === 0 ? '#94a3b8' : COLORS.work }),
  }));
  const workLine = svgEl('text', { class: 'cn-text', x: 390, y: 200, 'text-anchor': 'end' });
  const outLine = svgEl('text', { class: 'cn-text', x: 390, y: 216, 'text-anchor': 'end' });
  const status = svgEl('text', { class: 'cn-muted', x: 200, y: 288, 'text-anchor': 'middle' });

  svg.append(
    svgEl('text', { class: 'cn-muted', x: 10, y: 14 }, 'Aliran energi satu siklus (lebar pita sebanding energi)'),
    ...barLayer.flatMap((b, i) => [
      b.label,
      svgEl('rect', { class: 'cn-frame', x: BARS.x0, y: BARS.rows[i], width: BARS.x1 - BARS.x0, height: 10 }),
      b.fill,
    ]),
    svgEl('text', { class: 'cn-muted', x: BARS.x1, y: BARS.rows[1] + 24, 'text-anchor': 'end' }, 'Batang penuh = 100 %'),
    workLine, outLine, status,
  );

  const picture = createPicture3d(svg, { cx: 200, cy: 150, scale: 1, yaw: 0.14, pitch: 0.2 }, (view) => {
    const { hot, cold, heatIn } = values;
    const r = computeEngine(values);
    const { width, height, depth, hotY, coldY } = RESERVOIR;
    view.box([CENTER_X, hotY, 0], [width, height, depth], '#a83a3a', { bias: 300 });
    view.box([CENTER_X, coldY, 0], [width, height, depth], '#1f6f99', { bias: -300 });
    view.label([CENTER_X, hotY, depth / 2], 'cn-strong', `Reservoir panas: Th = ${formatFixed(hot, 0)} K`, { dy: 4 });
    view.label([CENTER_X, coldY, depth / 2], 'cn-strong', `Reservoir dingin: Tc = ${formatFixed(cold, 0)} K`, { dy: 4 });

    // The incoming band (width Qh) splits into the work band on its right and the heat-out band on its left.
    const total = heatIn * PX_PER_J;
    const w = Math.max(1, r.work * PX_PER_J);
    const c = Math.max(1, r.heatOut * PX_PER_J);
    const [left, right] = [CENTER_X - total / 2, CENTER_X + total / 2];
    const band = (x0: number, x1: number, y0: number, y1: number, color: string, bias: number) =>
      view.box([(x0 + x1) / 2, (y0 + y1) / 2, 0], [x1 - x0, y1 - y0, BAND_DEPTH], color, { bias });
    band(left, right, SPLIT_Y, hotY - height / 2, COLORS.hot, 200);
    band(right - w, right, TURN_Y + w / 2, SPLIT_Y, COLORS.work, 100);
    band(right - w, WORK_END, TURN_Y - w / 2, TURN_Y + w / 2, COLORS.work, 0);
    view.prism([[WORK_END, TURN_Y - w / 2 - 5], [WORK_END + HEAD, TURN_Y], [WORK_END, TURN_Y + w / 2 + 5]], 0, BAND_DEPTH, COLORS.work, { bias: 20 });
    const outEnd = coldY + height / 2 + 6; // the tip stays clear of the reservoir's top side
    band(left, left + c, outEnd + HEAD, SPLIT_Y, COLORS.cold, 0);
    view.prism([[left - 5, outEnd + HEAD], [left + c / 2, outEnd], [left + c + 5, outEnd + HEAD]], 0, BAND_DEPTH, COLORS.cold, { bias: -20 });
    const front = BAND_DEPTH / 2;
    view.label([right, 58, front], 'cn-strong', `Qh = ${joule(heatIn)} J`, { dx: 9, anchor: 'start' });
    view.label([WORK_END, TURN_Y + w / 2, -front], 'cn-strong', `W = ${joule(r.work)} J`, { dy: -11, anchor: 'end' });
    view.label([left + c, outEnd + HEAD, front], 'cn-strong', `Qc = ${joule(r.heatOut)} J`, { dx: 12, dy: 2, anchor: 'start' });
  }, 'cn-halo', { yaw: 0.14, pitch: [0.1, 0.28] });

  let values: EngineValues;
  let readout: Readout;

  function update(next: EngineValues): Readout {
    values = next;
    const { hot, cold, heatIn, fraction } = values;
    const r = computeEngine(values);
    picture.redraw();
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
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
