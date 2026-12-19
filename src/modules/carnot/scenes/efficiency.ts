// Dasar level: the Carnot limit eta = 1 - Tc/Th for a hot and a cold reservoir (kelvin). Static scene: on the left the energy
// flow of an ideal (Carnot) engine for every 100 J of heat taken in (arrow widths proportional to the energy), on the right a
// vertical efficiency bar from 0 to 100 percent. The ideal refrigerator COP Tc/(Th - Tc) is shown in the readout.
import { formatFixed } from '../../../core/format';
import { carnotCop, carnotEfficiency, engineFlow } from '../../../core/physics/carnot';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, arrowEl, celsius, joule, mountSvg, percent, px, setArrow } from './view';

const EXAMPLE_HEAT = 100; // J of heat taken in, for the flow diagram
const ENGINE = { x: 90, y: 137, r: 26 };
const HOT = { y0: 24, y1: 62 };
const COLD = { y0: 212, y1: 250 };
const FLOW_WIDTH = 18; // arrow thickness for 100 J, px
const BAR = { x0: 262, x1: 296, top: 44, bottom: 232 };

export interface EfficiencyValues {
  /** Hot reservoir temperature, K. */
  hot: number;
  /** Cold reservoir temperature, K. */
  cold: number;
}

/** Pure physics for this scene (core/physics/carnot.ts). */
export function computeEfficiency({ hot, cold }: EfficiencyValues) {
  const efficiency = carnotEfficiency(hot, cold);
  const flow = engineFlow(hot, cold, EXAMPLE_HEAT, 1);
  return { efficiency, cop: carnotCop(hot, cold), work: flow.work, heatOut: flow.heatOut };
}

export function createScene(host: HTMLElement): Scene<EfficiencyValues> {
  const { root, svg } = mountSvg(host, 'Mesin kalor ideal di antara reservoir panas dan dingin, dengan aliran energi dan batang efisiensi');

  const hotBox = svgEl('rect', { x: 10, y: HOT.y0, width: 170, height: HOT.y1 - HOT.y0, rx: 4, fill: COLORS.hot, 'fill-opacity': 0.25, stroke: COLORS.hot });
  const coldBox = svgEl('rect', { x: 10, y: COLD.y0, width: 170, height: COLD.y1 - COLD.y0, rx: 4, fill: COLORS.cold, 'fill-opacity': 0.25, stroke: COLORS.cold });
  const hotText = svgEl('text', { class: 'cn-strong', x: 95, y: HOT.y0 + 16, 'text-anchor': 'middle' });
  const hotC = svgEl('text', { class: 'cn-muted', x: 95, y: HOT.y0 + 31, 'text-anchor': 'middle' });
  const coldText = svgEl('text', { class: 'cn-strong', x: 95, y: COLD.y0 + 16, 'text-anchor': 'middle' });
  const coldC = svgEl('text', { class: 'cn-muted', x: 95, y: COLD.y0 + 31, 'text-anchor': 'middle' });

  const inArrow = arrowEl(COLORS.hot);
  const workArrow = arrowEl(COLORS.work);
  const outArrow = arrowEl(COLORS.cold);
  const inLabel = svgEl('text', { class: 'cn-text', x: ENGINE.x + 16, y: 92 });
  const workLabel = svgEl('text', { class: 'cn-text', x: 186, y: ENGINE.y - 16, 'text-anchor': 'end' });
  const outLabel = svgEl('text', { class: 'cn-text', x: ENGINE.x + 16, y: 192 });

  const barFill = svgEl('rect', { x: BAR.x0, width: BAR.x1 - BAR.x0, fill: COLORS.work });
  const barLabel = svgEl('text', { class: 'cn-strong', x: BAR.x1 + 6 });
  const formula = svgEl('text', { class: 'cn-text', x: 200, y: 272, 'text-anchor': 'middle' });

  svg.append(
    svgEl('text', { class: 'cn-muted', x: 10, y: 14 }, 'Mesin Carnot (ideal), tiap 100 J kalor masuk'),
    hotBox, coldBox, hotText, hotC, coldText, coldC,
    inArrow, workArrow, outArrow,
    svgEl('circle', { class: 'cn-engine', cx: ENGINE.x, cy: ENGINE.y, r: ENGINE.r }),
    svgEl('text', { class: 'cn-strong', x: ENGINE.x, y: ENGINE.y + 4, 'text-anchor': 'middle' }, 'Mesin'),
    inLabel, workLabel, outLabel,
    svgEl('text', { class: 'cn-muted', x: (BAR.x0 + BAR.x1) / 2, y: BAR.top - 18, 'text-anchor': 'middle' }, 'Efisiensi maksimum'),
    svgEl('rect', { class: 'cn-frame', x: BAR.x0, y: BAR.top, width: BAR.x1 - BAR.x0, height: BAR.bottom - BAR.top }),
    barFill, barLabel, formula,
    svgEl('text', { class: 'cn-muted', x: 200, y: 290, 'text-anchor': 'middle' }, 'Suhu harus dalam kelvin: T(K) = T(°C) + 273,15. 100 % tidak tercapai.'),
  );
  for (let p = 0; p <= 100; p += 25) {
    const y = BAR.bottom - (p / 100) * (BAR.bottom - BAR.top);
    svg.append(
      svgEl('line', { class: 'cn-axis', x1: BAR.x0 - 5, x2: BAR.x0, y1: y, y2: y }),
      svgEl('text', { class: 'cn-muted', x: BAR.x0 - 8, y: y + 3.5, 'text-anchor': 'end' }, `${p} %`),
    );
  }

  let readout: Readout;

  function update(values: EfficiencyValues): Readout {
    const { hot, cold } = values;
    const r = computeEfficiency(values);

    hotText.textContent = `Reservoir panas: Th = ${formatFixed(hot, 0)} K`;
    hotC.textContent = `(= ${celsius(hot)} °C)`;
    coldText.textContent = `Reservoir dingin: Tc = ${formatFixed(cold, 0)} K`;
    coldC.textContent = `(= ${celsius(cold)} °C)`;

    const width = (energy: number) => (FLOW_WIDTH * energy) / EXAMPLE_HEAT;
    setArrow(inArrow, ENGINE.x, HOT.y1, ENGINE.x, ENGINE.y - ENGINE.r - 1, FLOW_WIDTH);
    setArrow(workArrow, ENGINE.x + ENGINE.r, ENGINE.y, 186, ENGINE.y, Math.max(1, width(r.work)));
    setArrow(outArrow, ENGINE.x, ENGINE.y + ENGINE.r, ENGINE.x, COLD.y0 - 1, Math.max(1, width(r.heatOut)));
    inLabel.textContent = `Qh = ${formatFixed(EXAMPLE_HEAT, 0)} J`;
    workLabel.textContent = `W = ${joule(r.work)} J`;
    outLabel.textContent = `Qc = ${joule(r.heatOut)} J`;

    const top = BAR.bottom - r.efficiency * (BAR.bottom - BAR.top);
    barFill.setAttribute('y', px(top));
    barFill.setAttribute('height', px(BAR.bottom - top));
    barLabel.setAttribute('y', px(Math.min(BAR.bottom - 4, Math.max(BAR.top + 8, top + 4))));
    barLabel.textContent = `η = ${percent(r.efficiency)} %`;
    formula.textContent = `η = 1 − Tc/Th = 1 − ${formatFixed(cold, 0)}/${formatFixed(hot, 0)} = ${percent(r.efficiency)} %`;

    readout = {
      formulaHtml:
        `η<sub>Carnot</sub> = 1 − T<sub>c</sub> / T<sub>h</sub> = 1 − ${formatFixed(cold, 0)} K / ${formatFixed(hot, 0)} K = <b>${percent(r.efficiency)} %</b><br>` +
        `Tiap ${formatFixed(EXAMPLE_HEAT, 0)} J kalor masuk: W = η Q<sub>h</sub> = <b>${joule(r.work)} J</b>, Q<sub>c</sub> = Q<sub>h</sub> − W = <b>${joule(r.heatOut)} J</b><br>` +
        `COP pendingin Carnot antara T<sub>h</sub> dan T<sub>c</sub> yang sama = T<sub>c</sub> / (T<sub>h</sub> − T<sub>c</sub>) = ${formatFixed(cold, 0)} / ${formatFixed(hot - cold, 0)} = <b>${formatFixed(r.cop, 2)}</b>`,
      items: [
        { label: 'Suhu reservoir panas (Th)', value: formatFixed(hot, 0), unit: 'K' },
        { label: 'Th dalam Celsius (Th − 273,15)', value: celsius(hot), unit: '°C' },
        { label: 'Suhu reservoir dingin (Tc)', value: formatFixed(cold, 0), unit: 'K' },
        { label: 'Tc dalam Celsius (Tc − 273,15)', value: celsius(cold), unit: '°C' },
        { label: 'Efisiensi Carnot (η = 1 − Tc/Th)', value: percent(r.efficiency), unit: '%' },
        { label: 'Kerja tiap 100 J kalor masuk (W)', value: joule(r.work), unit: 'J' },
        { label: 'Kalor buang tiap 100 J kalor masuk (Qc)', value: joule(r.heatOut), unit: 'J' },
        { label: 'COP pendingin Carnot di antara Th dan Tc yang sama', value: formatFixed(r.cop, 2) },
      ],
      note:
        'Efisiensi Carnot adalah batas atas untuk mesin kalor apa pun di antara dua suhu ini dan hanya bergantung pada Th dan Tc dalam kelvin. Suhu dalam derajat Celsius harus diubah dulu ke kelvin. Kalor buang Qc tidak pernah nol karena Tc tidak bisa 0 K.',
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
