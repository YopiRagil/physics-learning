// Menengah level: the one-layer model with its fluxes in W/m^2 and the two temperatures.
import { STEFAN_BOLTZMANN, absorbedSunlight, equilibriumTemperature, surfaceTemperature } from '../../../core/physics/greenhouse';
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

export interface LayerValues {
  gas: number;
  albedo: number;
  solar: number;
}

export function createScene(host: HTMLElement): Scene<LayerValues> {
  const kit = createKit(host, 'Model atmosfer satu lapis dengan besar aliran energi dalam watt per meter persegi');
  let readout: Readout;
  return {
    update({ gas, albedo, solar }) {
      const absorbed = absorbedSunlight(albedo, solar);
      const te = equilibriumTemperature(albedo, solar);
      const ts = surfaceTemperature(albedo, gas, solar);
      const up = STEFAN_BOLTZMANN * ts ** 4;
      const caught = gas * up;
      const half = caught / 2;
      const escape = up - caught;
      const w = (v: number) => `${formatFixed(v, 0)} W/m²`;
      kit.clear();
      kit.rect(20, 110, 360, 40, '#475569', '#94a3b8');
      kit.text(200, 134, `Lapisan atmosfer: menyerap ${w(caught)}`, 'k-strong', 'middle');
      kit.rect(20, 230, 360, 30, '#3f6212');
      kit.text(200, 250, `Permukaan: ${formatFixed(ts - 273.15, 1)} °C`, 'k-strong', 'middle', '#f8fafc');
      kit.line(60, 20, 60, 228, '#facc15', 3);
      kit.text(66, 40, `diserap ${w(absorbed)}`, 'k-text');
      kit.line(150, 228, 150, 152, '#f87171', 3);
      kit.text(156, 190, `naik ${w(up)}`, 'k-text');
      kit.line(270, 152, 270, 228, '#fb923c', 3);
      kit.text(276, 208, `turun ${w(half)}`, 'k-text');
      kit.line(250, 108, 250, 20, '#fb923c', 3);
      kit.text(256, 80, `atmosfer ${w(half)}`, 'k-text');
      kit.line(195, 108, 195, 20, '#f87171', 3, '6 4');
      kit.text(189, 60, `lolos ${w(escape)}`, 'k-text', 'end');
      kit.text(200, 282, `Keluar ke angkasa: ${w(escape + half)} = masuk ${w(absorbed)}`, 'k-strong', 'middle');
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
    },
    tick: () => readout,
    reset() {},
    destroy: kit.destroy,
  };
}
