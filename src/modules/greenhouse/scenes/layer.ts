// Menengah level: the one-layer model with its fluxes in W/m^2 and the two temperatures, on the 3D land and atmosphere of the Dasar level.
// All arrows are equally thick; the numbers give the size of each flux.
import { STEFAN_BOLTZMANN, absorbedSunlight, equilibriumTemperature, surfaceTemperature } from '../../../core/physics/greenhouse';
import { formatFixed } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type LineOptions } from '../../../core/view3d';
import { AIR_HEIGHT, AIR_Y, CAMERA, LIMITS, drawAir, drawLand } from './view';

export interface LayerValues {
  gas: number;
  albedo: number;
  solar: number;
}

export function createScene(host: HTMLElement): Scene<LayerValues> {
  const camera = { ...CAMERA };
  const { kit, view, svg } = stage(host, 'Model atmosfer satu lapis dengan besar aliran energi dalam watt per meter persegi', camera);
  let values: LayerValues;
  let readout: Readout;

  const draw = (): Readout => {
    const { gas, albedo, solar } = values;
    const absorbed = absorbedSunlight(albedo, solar);
    const te = equilibriumTemperature(albedo, solar);
    const ts = surfaceTemperature(albedo, gas, solar);
    const up = STEFAN_BOLTZMANN * ts ** 4;
    const caught = gas * up;
    const half = caught / 2;
    const escape = up - caught;
    const w = (v: number) => `${formatFixed(v, 0)} W/m²`;
    kit.clear();
    drawLand(view, `Permukaan: ${formatFixed(ts - 273.15, 1)} °C`);
    drawAir(view, 0.75, `Lapisan atmosfer: menyerap ${w(caught)}`);
    const flux = (x: number, from: number, to: number, color: string, text: string, textY: number, options: LineOptions = {}) => {
      view.arrow([x, from, 0], [x, to, 0], color, 3, { bias: 100, ...options });
      view.label([x, textY, 0], 'k-text', text, { dx: 8, anchor: 'start' });
    };
    const [under, over] = [AIR_Y - AIR_HEIGHT / 2 - 2, AIR_Y + AIR_HEIGHT / 2 + 2];
    flux(-160, 216, 2, '#facc15', `diserap ${w(absorbed)}`, 198);
    flux(-60, 2, under, '#f87171', `naik ${w(up)}`, 70);
    flux(66, under, 2, '#fb923c', `turun ${w(half)}`, 50);
    flux(-30, over, 212, '#f87171', `lolos ${w(escape)}`, 174, { dash: '5 3' });
    flux(76, over, 212, '#fb923c', `atmosfer ${w(half)}`, 190);
    view.paint(kit.layer);
    kit.text(200, 292, `Keluar ke angkasa: ${w(escape + half)} = masuk ${w(absorbed)}`, 'k-strong', 'middle');
    readout = {
      formulaHtml:
        `T<sub>e</sub> = [S(1−α)/(4σ)]<sup>¼</sup> = <b>${formatFixed(te, 1)} K</b>` +
        `<br>T<sub>s</sub> = T<sub>e</sub> × [2/(2−ε)]<sup>¼</sup> = <b>${formatFixed(ts, 1)} K</b> = ${formatFixed(ts - 273.15, 1)} °C`,
      items: [
        { label: 'Suhu setimbang tanpa gas (Te)', value: formatFixed(te, 1), unit: 'K' },
        { label: 'Suhu permukaan (Ts)', value: formatFixed(ts, 1), unit: 'K' },
        { label: 'Inframerah dari permukaan', value: formatFixed(up, 1), unit: 'W/m²' },
        { label: 'Dikembalikan ke permukaan', value: formatFixed(half, 1), unit: 'W/m²' },
      ],
      note: 'Permukaan menerima cahaya yang diserap ditambah inframerah dari atmosfer, dan memancarkan jumlah yang sama.',
    };
    return readout;
  };
  const orbit = attachOrbit(svg, camera, () => draw(), LIMITS);

  return {
    update(next) {
      values = next;
      return draw();
    },
    tick: () => readout,
    reset() {
      orbit.reset();
      if (values) draw();
    },
    destroy: kit.destroy,
  };
}
