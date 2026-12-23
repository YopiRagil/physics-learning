// Lanjut level: constant-volume gas thermometer. Left: a rigid bulb of gas with its pressure reading. Right: pressure against Celsius
// temperature for the chosen p0 (solid) and for the other reference pressures (faint); every line reaches zero pressure at -273.15
// deg C, absolute zero. Physics from core/physics/temperature-scales.ts.
import {
  ABSOLUTE_ZERO_CELSIUS,
  celsiusToKelvin,
  gasPressure,
  gasPressureSlope,
  gasThermometerCelsius,
} from '../../../core/physics/temperature-scales';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { COLORS, fixed, mountSvg, px, rich, sig, stageSpace } from './view';

export interface GasValues {
  /** Pressure at 0 deg C, kPa. */
  p0: number;
  /** Temperature, deg C. */
  temperature: number;
}

const CHART = { x0: 164, x1: 368, y0: 200, y1: 30, tMin: -300, tMax: 350, pMax: 350 };
/** Lowest slider temperature, deg C: below it the lines are only an extrapolation (dashed). */
const LOWEST_CELSIUS = -250;
const REFERENCE_P0 = [50, 100, 150];
const BULB = { x: 66, y: 148, r: 40 };
/** Fixed gas particles in the bulb (offsets from its centre, seen from the front): the amount of gas does not change. */
const PARTICLES: [number, number][] = [
  [0, -4], [-15, -17], [13, -20], [-25, 2], [23, -3], [-11, 14], [10, 12], [-3, 29], [-21, 20], [22, 19], [-2, -30], [27, -17],
];

/** Pressure in kPa: two decimals, three below 10 kPa. */
const kPa = (p: number): string => fixed(p, p < 10 ? 3 : 2);

export function createScene(host: HTMLElement): Scene<GasValues> {
  const { root, svg } = mountSvg(
    host,
    'Tabung gas bervolume tetap dengan penunjuk tekanan, dan grafik tekanan terhadap suhu; semua garis bertemu di tekanan nol pada −273,15 °C',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const space = stageSpace(BULB.x, 120, -0.1);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'ts-halo', { yaw: 1.2, pitch: [0.1, 0.8] });
  let readout: Readout;

  return {
    update(values: GasValues) {
      const { p0, temperature: T } = values;
      const p = gasPressure(p0, T);
      const kelvin = celsiusToKelvin(T);
      const slope = gasPressureSlope(p0);
      layer.replaceChildren();

      // ---- gas bulb with pressure reading
      paint = (view) => {
        const { at, column, text } = space;
        const neck = BULB.y - BULB.r + 2;
        view.box(at(BULB.x, 35), [92, 26, 22], '#334155', { bias: 100 });
        column(view, BULB.x, neck, 48, 5, COLORS.glass, { opacity: 0.5 });
        view.ball(at(BULB.x, BULB.y), BULB.r, COLORS.custom, { opacity: 0.25, bias: -200 });
        view.line(arc(at(BULB.x, BULB.y), BULB.r, 0, 2 * Math.PI, 'level'), COLORS.glass, 0.8, { opacity: 0.4, bias: -100 });
        PARTICLES.forEach(([dx, dy], i) => {
          // the particles fill the ball: every other one sits in the back half
          const z = (i % 2 ? -0.75 : 0.75) * Math.sqrt(Math.max(0, 36 * 36 - dx * dx - dy * dy));
          view.ball(at(BULB.x + dx, BULB.y + dy, z), 2.6, COLORS.custom);
        });
        text(view, 'ts-strong', BULB.x, 40, `${kPa(p)} kPa`, 'middle', COLORS.line);
      };
      picture.redraw();
      rich(layer, 'ts-muted', BULB.x, 14, 'Penunjuk tekanan', 'middle');
      rich(layer, 'ts-muted', BULB.x, 204, 'volume dan', 'middle');
      rich(layer, 'ts-muted', BULB.x, 216, 'jumlah gas tetap', 'middle');

      // ---- p-T chart
      const cx = (t: number) => CHART.x0 + ((t - CHART.tMin) / (CHART.tMax - CHART.tMin)) * (CHART.x1 - CHART.x0);
      const cy = (v: number) => CHART.y0 - (v / CHART.pMax) * (CHART.y0 - CHART.y1);
      rich(layer, 'ts-muted', CHART.x0 - 24, 14, 'Tekanan p (kPa) terhadap suhu T');
      for (const v of [0, 100, 200, 300]) {
        layer.append(svgEl('line', { class: 'ts-tick', x1: CHART.x0, x2: CHART.x1, y1: px(cy(v)), y2: px(cy(v)) }));
        rich(layer, 'ts-muted', CHART.x0 - 5, cy(v) + 3.5, String(v), 'end');
      }
      for (const t of [-200, -100, 0, 100, 200, 300]) {
        layer.append(svgEl('line', { class: 'ts-tick', x1: px(cx(t)), x2: px(cx(t)), y1: CHART.y0, y2: CHART.y1 }));
        rich(layer, 'ts-muted', cx(t), CHART.y0 + 14, fixed(t, 0), 'middle');
      }
      layer.append(svgEl('path', { class: 'ts-axis', d: `M${CHART.x0} ${CHART.y1}V${CHART.y0}H${CHART.x1}` }));
      rich(layer, 'ts-muted', CHART.x1, CHART.y0 + 28, 'T (°C)', 'end');

      const zeroX = cx(ABSOLUTE_ZERO_CELSIUS);
      const drawLine = (ref: number, chosen: boolean): void => {
        const end = gasPressure(ref, CHART.tMax);
        const segment = (from: number, to: number, extrapolated: boolean): SVGLineElement =>
          svgEl('line', {
            class: 'ts-curve',
            stroke: chosen ? COLORS.line : COLORS.other,
            style: (chosen ? '' : 'stroke-width:1.3;opacity:0.6;') + (extrapolated ? 'stroke-dasharray:2 2;stroke-linecap:butt' : ''),
            x1: px(cx(from)),
            y1: px(cy(gasPressure(ref, from))),
            x2: px(cx(to)),
            y2: px(cy(gasPressure(ref, to))),
          });
        layer.append(segment(ABSOLUTE_ZERO_CELSIUS, LOWEST_CELSIUS, true), segment(LOWEST_CELSIUS, CHART.tMax, false));
        rich(layer, chosen ? 'ts-text' : 'ts-muted', CHART.x1 + 8, cy(end) + 3.5, String(ref), 'start', chosen ? COLORS.line : undefined);
      };
      for (const ref of REFERENCE_P0) if (ref !== p0) drawLine(ref, false);
      drawLine(p0, true);
      rich(layer, 'ts-muted', CHART.x1 + 8, 20, 'p_{0}:');

      layer.append(
        svgEl('path', { class: 'ts-guide', stroke: COLORS.level, d: `M${px(cx(T))} ${CHART.y0}V${px(cy(p))}H${CHART.x0}` }),
        svgEl('line', { stroke: COLORS.fixedPoint, x1: px(zeroX), x2: px(zeroX), y1: CHART.y0, y2: CHART.y0 + 18 }),
        svgEl('circle', { cx: px(zeroX), cy: CHART.y0, r: 3, fill: COLORS.fixedPoint, stroke: '#ffffff' }),
        svgEl('circle', { cx: px(cx(T)), cy: px(cy(p)), r: 4.5, fill: COLORS.level, stroke: '#ffffff' }),
      );
      rich(layer, 'ts-muted', zeroX - 6, CHART.y0 + 28, 'nol mutlak: −273,15 °C', 'start', COLORS.fixedPoint);

      // ---- numbers
      rich(layer, 'ts-text', 8, 246, `T = ${fixed(T, 0)} °C = ${fixed(kelvin, 2)} K`, 'start', COLORS.level);
      rich(layer, 'ts-text', 200, 246, `p/p_{0} = ${sig(p / p0)}`, 'start', COLORS.line);
      rich(layer, 'ts-text', 8, 262, `Setiap suhu naik 1 K, tekanan naik ${sig(slope)} kPa.`, 'start', COLORS.line);
      rich(layer, 'ts-muted', 8, 277, 'Angka di kanan: p_{0} (kPa). Hijau putus-putus: perpanjangan garis.');
      rich(layer, 'ts-muted', 8, 291, 'Model gas ideal. Gas nyata mencair sebelum mencapai nol mutlak.');

      readout = {
        formulaHtml:
          `T<sub>K</sub> = T + 273,15 = ${fixed(T, 0)} + 273,15 = <b>${fixed(kelvin, 2)} K</b>` +
          `<br>p = p<sub>0</sub> × T<sub>K</sub>/273,15 K = ${p0} kPa × ${fixed(kelvin, 2)} K/273,15 K = <b>${kPa(p)} kPa</b>` +
          `<br>kemiringan = p<sub>0</sub>/273,15 K = ${p0} kPa/273,15 K = <b>${sig(slope)} kPa/K</b>`,
        items: [
          { label: 'Tekanan pada 0 °C (p₀)', value: fixed(p0, 0), unit: 'kPa' },
          { label: 'Suhu Celsius (T)', value: fixed(T, 0), unit: '°C' },
          { label: 'Suhu mutlak (T dalam kelvin)', value: fixed(kelvin, 2), unit: 'K' },
          { label: 'Tekanan gas (p)', value: kPa(p), unit: 'kPa' },
          { label: 'Perbandingan tekanan (p/p₀)', value: sig(p / p0) },
          { label: 'Kemiringan garis', value: sig(slope), unit: 'kPa/K' },
          { label: 'Suhu yang dibaca dari tekanan', value: fixed(gasThermometerCelsius(p0, p), 0), unit: '°C' },
          { label: 'Suhu saat garis mencapai p = 0', value: fixed(gasThermometerCelsius(p0, 0), 2), unit: '°C' },
        ],
        note: 'Tekanan di sini adalah tekanan mutlak. Garis lurus sampai p = 0 berlaku untuk gas ideal. Gas nyata menyimpang pada suhu sangat rendah dan mencair sebelum −273,15 °C, jadi titik nol mutlak diperoleh dengan memperpanjang garis, bukan dengan mengukur di sana.',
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
