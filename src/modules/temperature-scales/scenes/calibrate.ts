// Menengah level: a Celsius thermometer next to a thermometer with its own scale X, which reads `low` at melting ice and `high` at
// boiling water. The liquid stands equally high in both, so the reached share of the ice-to-boiling interval is equal on both scales.
// Right: that proportion in numbers and the size of ten degrees of each scale. Physics from core/physics/temperature-scales.ts.
import {
  BOILING_POINT_CELSIUS,
  ICE_POINT_CELSIUS,
  customDegreeInCelsius,
  customReading,
  customToCelsius,
} from '../../../core/physics/temperature-scales';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { COLORS, fixed, guides, heightOf, mountSvg, paren, rich, scaleMarks, short, sig, stageSpace, thermometer } from './view';
import type { HeightScale } from './view';

export interface CalibrateValues {
  /** Reading at the ice point, deg X. */
  low: number;
  /** Reading at the boiling point, deg X. */
  high: number;
  /** Temperature, deg C. */
  celsius: number;
}

const SCALE: HeightScale = { min: -20, max: 120, yMin: 232, yMax: 42 };
const X_CELSIUS = 78;
const X_CUSTOM = 164;
const PANEL = 240;

export function createScene(host: HTMLElement): Scene<CalibrateValues> {
  const { root, svg } = mountSvg(
    host,
    'Termometer Celsius dan termometer berskala X dengan tinggi cairan yang sama; titik es dan titik didih ditandai, disertai perbandingan kedua skala',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const space = stageSpace(140, 140, 0, 0.18);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'ts-halo', { yaw: 0.25, pitch: [0.1, 0.24] });
  let readout: Readout;

  return {
    update(values: CalibrateValues) {
      const { low, high, celsius: C } = values;
      const X = customReading(low, high, C);
      const degree = customDegreeInCelsius(low, high);
      const span = high - low;
      const share = (X - low) / span;
      const back = customToCelsius(low, high, X);
      layer.replaceChildren();

      paint = (view) => {
        guides(view, space, SCALE, 58, 226, C, ICE_POINT_CELSIUS, BOILING_POINT_CELSIUS);

        // ---- the two thermometers
        thermometer(view, space, X_CELSIUS, SCALE, C);
        scaleMarks(view, space, X_CELSIUS, SCALE, {
          step: 20,
          toCelsius: (v) => v,
          fromCelsius: (v) => v,
          fixedPoints: [ICE_POINT_CELSIUS, BOILING_POINT_CELSIUS].map((p) => ({ reading: p, text: `${p} °C` })),
        });
        space.text(view, 'ts-muted', X_CELSIUS - 8, 12, 'Celsius');
        space.text(view, 'ts-strong', X_CELSIUS - 8, 28, `${fixed(C, 0)} °C`);

        const perCelsius = heightOf(SCALE, 0) - heightOf(SCALE, 1);
        const step = [10, 20, 50].find((s) => s * degree * perCelsius >= 16) ?? 50;
        thermometer(view, space, X_CUSTOM, SCALE, C);
        scaleMarks(view, space, X_CUSTOM, SCALE, {
          step,
          toCelsius: (v) => customToCelsius(low, high, v),
          fromCelsius: (v) => customReading(low, high, v),
          fixedPoints: [low, high].map((p) => ({ reading: p, text: `${short(p)} °X` })),
        });
        space.text(view, 'ts-muted', X_CUSTOM - 8, 12, 'Termometer X');
        space.text(view, 'ts-strong', X_CUSTOM - 8, 28, `${short(X, 2)} °X`, 'start', COLORS.custom);

        // ---- size of ten degrees, at the scale of the thermometers
        const base = 196;
        const bars: [number, number, string, string][] = [
          [PANEL + 12, 10 * perCelsius, '10 °C', COLORS.liquid],
          [PANEL + 72, 10 * degree * perCelsius, '10 °X', COLORS.custom],
        ];
        space.text(view, 'ts-muted', PANEL, 158, 'Tinggi 10 derajat:');
        for (const [x, h, label, color] of bars) {
          view.box(space.at(x + 4, base - h / 2), [8, h, 8], color);
          space.text(view, 'ts-muted', x + 13, base - 3, label);
        }
      };
      picture.redraw();

      // ---- proportion
      rich(layer, 'ts-muted', PANEL, 46, 'Perbandingan dari titik es');
      rich(layer, 'ts-muted', PANEL, 58, 'terhadap jarak es–didih:');
      rich(layer, 'ts-text', PANEL, 80, `Celsius: ${fixed(C, 0)}/100 = ${fixed(C / 100, 2)}`);
      rich(layer, 'ts-text', PANEL, 100, 'Skala X:', 'start', COLORS.custom);
      rich(layer, 'ts-muted', PANEL, 115, `(${short(X, 2)} − ${paren(short(low))}) / (${high} − ${paren(short(low))})`);
      rich(layer, 'ts-text', PANEL, 131, `= ${short(X - low, 2)}/${short(span)} = ${fixed(share, 2)}`, 'start', COLORS.custom);

      rich(layer, 'ts-strong', PANEL, 218, `Langkah 1 °X = ${sig(degree)} °C`, 'start', COLORS.custom);

      rich(layer, 'ts-text', 8, 273, 'Tinggi cairan sama, jadi perbandingan di kedua skala juga sama.');
      rich(layer, 'ts-muted', 8, 290, 'Garis kuning: dua titik tetap. Garis merah muda: tinggi cairan sekarang.');

      const lowP = paren(short(low));
      readout = {
        formulaHtml:
          `(X − X<sub>es</sub>)/(X<sub>didih</sub> − X<sub>es</sub>) = C/100 = <b>${fixed(share, 2)}</b>` +
          `<br>X = X<sub>es</sub> + (X<sub>didih</sub> − X<sub>es</sub>) × C/100 = ${short(low)} + (${high} − ${lowP}) × ${paren(fixed(C, 0))}/100 = <b>${short(X, 2)} °X</b>` +
          `<br>C = 100 × (X − X<sub>es</sub>)/(X<sub>didih</sub> − X<sub>es</sub>) = 100 × (${short(X, 2)} − ${lowP})/(${high} − ${lowP}) = <b>${short(back)} °C</b>` +
          `<br>Langkah 1 °X = 100/(X<sub>didih</sub> − X<sub>es</sub>) °C = 100/${short(span)} °C = <b>${sig(degree)} °C</b>`,
        items: [
          { label: 'Suhu pada skala Celsius (C)', value: fixed(C, 0), unit: '°C' },
          { label: 'Pembacaan termometer X (X)', value: short(X, 2), unit: '°X' },
          { label: 'Dihitung balik dari X ke Celsius', value: short(back), unit: '°C' },
          { label: 'Jarak titik es ke titik didih pada skala X', value: short(span), unit: '°X' },
          { label: 'Perbandingan dari titik es', value: fixed(share, 2) },
          { label: 'Besar langkah 1 °X', value: sig(degree), unit: '°C' },
        ],
        note:
          (C < 0
            ? 'Suhu di bawah titik es memberi perbandingan negatif. '
            : C > 100
              ? 'Suhu di atas titik didih memberi perbandingan lebih dari 1. '
              : '') + 'Termometer X adalah termometer rekaan. Cairannya dianggap naik secara merata terhadap suhu, dan titik didih berlaku pada tekanan atmosfer standar.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
