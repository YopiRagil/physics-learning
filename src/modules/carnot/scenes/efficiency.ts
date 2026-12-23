// Dasar level: the Carnot limit eta = 1 - Tc/Th for a hot and a cold reservoir (kelvin). Static 3D scene: on the left the
// energy flow of an ideal (Carnot) engine between two solid reservoirs for every 100 J of heat taken in (arrow widths proportional to
// the energy), on the right a glass column that fills up to the efficiency, 0 to 100 percent. The ideal refrigerator COP Tc/(Th - Tc) is shown in the readout.
import { formatFixed } from '../../../core/format';
import { carnotCop, carnotEfficiency, engineFlow } from '../../../core/physics/carnot';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, celsius, joule, mountSvg, percent } from './view';

const EXAMPLE_HEAT = 100; // J of heat taken in, for the flow diagram
// Picture in px around the middle of the stage.
const FLOW_X = -100; // middle of the reservoirs and the engine
const ENGINE = { y: 13, radius: 25, thickness: 30 };
const RESERVOIR = { width: 184, height: 36, depth: 40, hotY: 105, coldY: -81 };
const WORK_END = -6;
const FLOW_WIDTH = 18; // arrow thickness for 100 J, px
const COLUMN = { x: 82, width: 34, bottom: -84, height: 188 };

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

  const formula = svgEl('text', { class: 'cn-text', x: 200, y: 272, 'text-anchor': 'middle' });

  svg.append(
    svgEl('text', { class: 'cn-muted', x: 10, y: 14 }, 'Mesin Carnot (ideal), tiap 100 J kalor masuk'),
    formula,
    svgEl('text', { class: 'cn-muted', x: 200, y: 290, 'text-anchor': 'middle' }, 'Suhu harus dalam kelvin: T(K) = T(°C) + 273,15. 100 % tidak tercapai.'),
  );
  const picture = createPicture3d(svg, { cx: 200, cy: 150, scale: 1, yaw: 0.14, pitch: 0.2 }, (view) => {
    const { hot, cold } = values;
    const r = computeEfficiency(values);
    const reservoir = (y: number, color: string, title: string, kelvin: number) => {
      const front = RESERVOIR.depth / 2;
      view.box([FLOW_X, y, 0], [RESERVOIR.width, RESERVOIR.height, RESERVOIR.depth], color);
      view.label([FLOW_X, y, front], 'cn-strong', `${title} = ${formatFixed(kelvin, 0)} K`, { dy: -2 });
      view.label([FLOW_X, y, front], 'cn-text', `(= ${celsius(kelvin)} °C)`, { dy: 12 });
    };
    reservoir(RESERVOIR.hotY, '#a83a3a', 'Reservoir panas: Th', hot);
    reservoir(RESERVOIR.coldY, '#1f6f99', 'Reservoir dingin: Tc', cold);

    const width = (energy: number) => Math.max(1, (FLOW_WIDTH * energy) / EXAMPLE_HEAT);
    const top = ENGINE.y + ENGINE.radius;
    const bottom = ENGINE.y - ENGINE.radius;
    view.wheel([FLOW_X, ENGINE.y, 0], ENGINE.radius, ENGINE.thickness, '#64748b');
    view.label([FLOW_X, ENGINE.y, ENGINE.thickness / 2], 'cn-strong', 'Mesin', { dy: 4 });
    view.arrow([FLOW_X, RESERVOIR.hotY - RESERVOIR.height / 2, 0], [FLOW_X, top + 1, 0], COLORS.hot, FLOW_WIDTH);
    view.arrow([FLOW_X + ENGINE.radius, ENGINE.y, 0], [WORK_END, ENGINE.y, 0], COLORS.work, width(r.work));
    view.arrow([FLOW_X, bottom, 0], [FLOW_X, RESERVOIR.coldY + RESERVOIR.height / 2 + 6, 0], COLORS.cold, width(r.heatOut));
    view.label([FLOW_X, top + 24, 0], 'cn-text', `Qh = ${formatFixed(EXAMPLE_HEAT, 0)} J`, { dx: 17, dy: 3, anchor: 'start' });
    view.label([WORK_END, ENGINE.y, 0], 'cn-text', `W = ${joule(r.work)} J`, { dy: -17, anchor: 'end' });
    view.label([FLOW_X, bottom - 20, 0], 'cn-text', `Qc = ${joule(r.heatOut)} J`, { dx: 17, dy: 3, anchor: 'start' });

    // glass column with the efficiency as its filling
    const { x, width: side, bottom: low, height } = COLUMN;
    const level = height * r.efficiency;
    view.label([x, low + height, 0], 'cn-muted', 'Efisiensi maksimum', { dy: -16 });
    view.box([x, low - 3, 0], [side + 10, 6, side + 10], '#64748b', { bias: -100 });
    view.box([x, low + level / 2, 0], [side, level, side], COLORS.work);
    view.box([x, low + height / 2, 0], [side, height, side], '#cbd5e1', { bias: 100, opacity: 0.16 });
    for (let p = 0; p <= 100; p += 25) {
      const y = low + (p / 100) * height;
      view.line([[x - side / 2 - 6, y, side / 2], [x - side / 2, y, side / 2]], '#94a3b8', 1.2);
      view.label([x - side / 2 - 6, y, side / 2], 'cn-muted', `${p} %`, { dx: -3, dy: 3.5, anchor: 'end' });
    }
    view.label([x + side / 2, low + level, side / 2], 'cn-strong', `η = ${percent(r.efficiency)} %`, { dx: 12, dy: 4, anchor: 'start' });
  }, 'cn-halo', { yaw: 0.14, pitch: [0.1, 0.28] });

  let values: EfficiencyValues;
  let readout: Readout;

  function update(next: EfficiencyValues): Readout {
    values = next;
    const { hot, cold } = values;
    const r = computeEfficiency(values);

    picture.redraw();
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
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
