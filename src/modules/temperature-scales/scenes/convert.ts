// Dasar level: one temperature on four thermometers side by side (Celsius, Reamur, Fahrenheit, Kelvin). The liquid stands at the same
// height in all of them because the height is computed from the Celsius temperature; only the printed scale differs. Horizontal guide
// lines mark melting ice and boiling water. Physics from core/physics/temperature-scales.ts.
import {
  BOILING_POINT_CELSIUS,
  ICE_POINT_CELSIUS,
  allScales,
  celsiusToFahrenheit,
  celsiusToKelvin,
  celsiusToReamur,
  fahrenheitToCelsius,
  kelvinToCelsius,
  reamurToCelsius,
} from '../../../core/physics/temperature-scales';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { fixed, guides, mountSvg, paren, rich, scaleMarks, short, thermometer } from './view';
import type { HeightScale } from './view';

export interface ConvertValues {
  /** Temperature, deg C. */
  celsius: number;
}

const SCALE: HeightScale = { min: -40, max: 120, yMin: 232, yMax: 42 };
const FIRST = 76;
const SPACING = 85;
const same = (v: number): number => v;

const THERMOMETERS = [
  { name: 'Celsius', unit: '°C', step: 20, digits: 0, from: same, to: same },
  { name: 'Reamur', unit: '°R', step: 20, digits: 1, from: celsiusToReamur, to: reamurToCelsius },
  { name: 'Fahrenheit', unit: '°F', step: 20, digits: 1, from: celsiusToFahrenheit, to: fahrenheitToCelsius },
  { name: 'Kelvin', unit: 'K', step: 20, digits: 2, from: celsiusToKelvin, to: kelvinToCelsius },
];

export function createScene(host: HTMLElement): Scene<ConvertValues> {
  const { root, svg } = mountSvg(
    host,
    'Empat termometer berskala Celsius, Reamur, Fahrenheit, dan Kelvin dengan tinggi cairan yang sama; garis acuan menandai titik es melebur dan air mendidih',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: ConvertValues) {
      const C = values.celsius;
      const all = allScales(C);
      const equal = all.celsius === all.fahrenheit;
      layer.replaceChildren();

      guides(layer, SCALE, 58, 396, C, ICE_POINT_CELSIUS, BOILING_POINT_CELSIUS);
      THERMOMETERS.forEach((t, i) => {
        const x = FIRST + i * SPACING;
        thermometer(layer, x, SCALE, C);
        scaleMarks(layer, x, SCALE, {
          step: t.step,
          toCelsius: t.to,
          fromCelsius: t.from,
          fixedPoints: [ICE_POINT_CELSIUS, BOILING_POINT_CELSIUS].map((p) => ({ reading: t.from(p), text: short(t.from(p), 2) })),
        });
        rich(layer, 'ts-muted', x - 8, 12, t.name);
        rich(layer, 'ts-strong', x - 8, 28, `${short(t.from(C), t.digits)} ${t.unit}`);
      });

      rich(
        layer,
        'ts-text',
        8,
        273,
        equal ? 'Pada −40 °C, angka Celsius dan Fahrenheit sama: −40.' : 'Tinggi cairan sama karena suhunya sama. Skalanya yang berbeda.',
      );
      rich(layer, 'ts-muted', 8, 290, 'Garis kuning: dua titik tetap. Garis merah muda: tinggi cairan sekarang.');

      const c = paren(fixed(C, 0));
      readout = {
        formulaHtml:
          `R = 4/5 × C = 4/5 × ${c} = <b>${short(all.reamur)} °R</b>` +
          `<br>F = 9/5 × C + 32 = 9/5 × ${c} + 32 = <b>${short(all.fahrenheit)} °F</b>` +
          `<br>K = C + 273,15 = ${fixed(C, 0)} + 273,15 = <b>${fixed(all.kelvin, 2)} K</b>`,
        items: [
          { label: 'Celsius (C)', value: fixed(all.celsius, 0), unit: '°C' },
          { label: 'Reamur (R)', value: short(all.reamur), unit: '°R' },
          { label: 'Fahrenheit (F)', value: short(all.fahrenheit), unit: '°F' },
          { label: 'Kelvin (K)', value: fixed(all.kelvin, 2), unit: 'K' },
        ],
        note:
          (equal ? 'Di −40 °C, skala Celsius dan Fahrenheit menunjukkan angka yang sama: −40 °C = −40 °F. ' : '') +
          'Titik didih 100 °C berlaku pada tekanan atmosfer standar. Kelvin ditulis K saja, tanpa tanda derajat.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
