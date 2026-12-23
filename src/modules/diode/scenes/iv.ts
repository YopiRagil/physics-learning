// Dasar level: a solid diode with the direction of its current, and the I-V curve of an ideal silicon diode (Shockley equation with an illustrative Is = 1 pA at 300 K, n = 1, and
// Is rising with temperature), drawn twice against the same voltage axis: on a linear current scale (0 to 50 mA, where the
// forward "knee" shows) and on a logarithmic scale of |I| (10 aA to 10 kA), because at 300 K alone the current spans about
// 13 decades (13.4 from 1 pA to 27.5 A). The learner picks V and T; the chosen point is marked on both plots. Currents come from core/physics/diode.ts; nothing here re-implements the formula.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { REFERENCE_TEMPERATURE, SATURATION_CURRENT, SILICON_BAND_GAP_EV, diodeCurrent, saturationCurrent, thermalVoltage, voltageForCurrent } from '../../../core/physics/diode';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { bar } from './board';
import { COLORS, type Box, type Pt, addText, dot, drawClipped, drawFrame, eng, engText, fixed, linear, mountSvg, xTicks, yTicks } from './view';

export interface IvValues {
  voltage: number; // V
  temperature: number; // K
}

const V_MIN = -1;
const V_MAX = 0.8;
const LINEAR_MAX = 0.05; // A, top of the linear plot
const LOG_MIN = -17; // log10 of the smallest |I| drawn, A (Is at 250 K is about 1e-16 A)
const LOG_MAX = 4; // log10 of the largest |I| drawn, A (1.44 kA at 0.8 V and 400 K)
const REFERENCE_T = REFERENCE_TEMPERATURE;
/** Current used for the "voltage at 10 mA" readout, A. */
const READOUT_CURRENT = 0.01;
/** Above this model current the screen warns that a real diode would not carry it at this voltage. */
const HIGH_CURRENT = 0.1;

const LIN: Box = { x: 64, y: 80, width: 318, height: 62 };
const LOG: Box = { x: 64, y: 158, width: 318, height: 90 };

const px = linear(V_MIN, V_MAX, LIN.x, LIN.x + LIN.width);
const pyLin = linear(0, LINEAR_MAX, LIN.y + LIN.height, LIN.y);
const pyLog = linear(LOG_MIN, LOG_MAX, LOG.y + LOG.height, LOG.y);

/** log10 |I| clamped to the bottom of the log plot (I = 0 at V = 0 sits on the bottom edge). */
function logOf(current: number): number {
  const a = Math.abs(current);
  return a > 10 ** LOG_MIN ? Math.log10(a) : LOG_MIN;
}

/** Voltages for the curves: fine steps, both ends included, and V = 0 exactly so the reverse and forward parts meet. */
const GRID: number[] = Array.from({ length: 361 }, (_, i) => Math.round((V_MIN + (i * (V_MAX - V_MIN)) / 360) * 1e6) / 1e6);

function curve(temperature: number, map: (current: number) => number, from: number, to: number): Pt[] {
  return GRID.filter((v) => v >= from && v <= to).map((v) => [px(v), map(diodeCurrent(v, temperature))] as Pt);
}

/** Scientific notation with the mantissa padded to two decimals, e.g. "−1,00 × 10⁻¹²". */
function sci(value: number): string {
  if (value === 0) return '0';
  const mantissa = Number(value.toExponential(2).split('e')[0]);
  const power = formatSci(value, 2).split(' × ')[1];
  return `${formatFixed(mantissa, 2).replace('-', '−')} × ${power}`;
}

/** The part itself: a black body with the cathode ring, its leads, the signs of the voltage and the direction of the current. */
function drawDiode(view: View3d, voltage: number): void {
  const [half, lead, radius] = [34, 84, 13];
  for (const side of [-1, 1]) bar(view, [side * half, 0, 0], [side * lead, 0, 0], 2.2, '#cbd5e1', { bias: -20 });
  bar(view, [-half, 0, 0], [half, 0, 0], radius, '#475569');
  bar(view, [18, 0, 0], [25, 0, 0], radius + 0.4, '#e2e8f0', { bias: 20 });
  view.label([-lead, 0, 0], 'dd-text', 'anoda', { dx: -6, dy: 4, anchor: 'end' });
  view.label([lead, 0, 0], 'dd-text', 'katoda (sisi cincin)', { dx: 9, dy: 4, anchor: 'start' });
  if (voltage === 0) return;
  const forward = voltage > 0;
  view.label([-half - 10, 0, 0], 'dd-strong', forward ? '+' : '−', { dy: -7 });
  view.label([half + 10, 0, 0], 'dd-strong', forward ? '−' : '+', { dy: -7 });
  const reach = forward ? 26 : -26;
  view.arrow([-reach, radius + 9, 0], [reach, radius + 9, 0], forward ? COLORS.forward : COLORS.reverse, 3, { bias: 40 });
  view.label([Math.abs(reach), radius + 9, 0], 'dd-muted', 'arah arus', { dx: 8, dy: 3, anchor: 'start' });
}

export function createScene(host: HTMLElement): Scene<IvValues> {
  const { root, svg } = mountSvg(host, 'Kurva arus terhadap tegangan dioda silikon pada skala linear dan skala logaritmik, dengan titik pada tegangan terpilih');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let voltage = 0;
  const picture = createPicture3d(svg, { cx: 200, cy: 46, scale: 1, yaw: 0.2, pitch: 0.25 }, (view) => drawDiode(view, voltage), 'dd-halo', { yaw: 0.35, pitch: [0.05, 0.5] });

  function draw(v: number, t: number, current: number): void {
    layer.replaceChildren();
    // frames, ticks and axis labels
    drawFrame(layer, LIN);
    drawFrame(layer, LOG);
    yTicks(layer, LIN, [
      { y: pyLin(0), label: '0', zero: true },
      { y: pyLin(LINEAR_MAX / 2), label: '25 mA' },
      { y: pyLin(LINEAR_MAX), label: '50 mA' },
    ]);
    yTicks(layer, LOG, [
      { y: pyLog(-15), label: '1 fA' },
      { y: pyLog(-12), label: '1 pA' },
      { y: pyLog(-9), label: '1 nA' },
      { y: pyLog(-6), label: '1 μA' },
      { y: pyLog(-3), label: '1 mA' },
      { y: pyLog(0), label: '1 A' },
      { y: pyLog(3), label: '1 kA' },
    ]);
    for (const xv of [-0.5, 0, 0.5]) {
      layer.append(svgEl('line', { class: xv === 0 ? 'dd-zero' : 'dd-tick', x1: px(xv), x2: px(xv), y1: LIN.y, y2: LIN.y + LIN.height }));
    }
    xTicks(layer, LOG, [
      { x: px(-1), label: '−1,0' },
      { x: px(-0.5), label: '−0,5' },
      { x: px(0), label: '0', zero: true },
      { x: px(0.5), label: '0,5' },
      { x: px(0.8), label: '0,8' },
    ]);
    addText(layer, 'dd-muted', LOG.x + LOG.width, LOG.y + LOG.height + 23, 'tegangan dioda V (volt)', 'end');
    addText(layer, 'dd-muted', LIN.x + 5, LIN.y + 13, 'I, skala linear');
    addText(layer, 'dd-muted', LOG.x + 5, LOG.y + 13, '|I|, skala logaritmik (tiap garis 1000×)');
    const title = svgEl('text', { class: 'dd-muted dd-halo', x: 10, y: 13 });
    title.append('Model ideal ilustratif: I', svgEl('tspan', { 'font-size': '75%', dy: 3 }, 's'), svgEl('tspan', { dy: -3 }, ' = 1 pA pada 300 K'));
    layer.append(title);

    // 300 K reference curves (dashed) when another temperature is chosen
    if (t !== REFERENCE_T) {
      drawClipped(layer, curve(REFERENCE_T, pyLin, V_MIN, V_MAX), LIN, 'dd-ghost', COLORS.ghost);
      drawClipped(layer, curve(REFERENCE_T, (i) => pyLog(logOf(i)), V_MIN, V_MAX), LOG, 'dd-ghost', COLORS.ghost);
      // legend in the linear plot, whose left part stays empty; the log plot's left part holds the reverse current at high T
      addText(layer, 'dd-muted', LIN.x + 5, LIN.y + 27, '(putus-putus: 300 K)');
    }
    // curves at the chosen temperature: reverse part blue, forward part orange
    drawClipped(layer, curve(t, pyLin, V_MIN, 0), LIN, 'dd-curve', COLORS.reverse);
    drawClipped(layer, curve(t, pyLin, 0, V_MAX), LIN, 'dd-curve', COLORS.forward);
    drawClipped(layer, curve(t, (i) => pyLog(logOf(i)), V_MIN, 0), LOG, 'dd-curve', COLORS.reverse);
    drawClipped(layer, curve(t, (i) => pyLog(logOf(i)), 0, V_MAX), LOG, 'dd-curve', COLORS.forward);
    const saturation = saturationCurrent(t);
    addText(layer, 'dd-muted', px(-0.5), pyLog(logOf(saturation)) - 9, `arah balik: hampir −${engText(saturation, 'A')}`, 'middle');

    // chosen voltage: a guide through both plots and a dot on each
    const x = px(v);
    const color = v < 0 ? COLORS.reverse : COLORS.forward;
    layer.append(svgEl('line', { class: 'dd-guide', x1: x, x2: x, y1: LIN.y, y2: LOG.y + LOG.height }));
    const yLin = pyLin(current);
    if (yLin < LIN.y) {
      dot(layer, x, LIN.y, color);
      addText(layer, 'dd-warn', x - 8, LIN.y + 26, '↑ di luar skala', 'end');
    } else {
      dot(layer, x, yLin, color);
    }
    const yLog = pyLog(logOf(current));
    dot(layer, x, yLog, color);
    const label = `I = ${engText(current, 'A')}`;
    // reverse: above-right of the dot (clear of the "arah balik" note); small forward V: below-right; high forward V: above-left
    // (the curve runs down-left from the dot), or below-left when the dot is near the top of the plot
    if (v >= 0.45) {
      const above = yLog - 9 >= LOG.y + 14;
      addText(layer, 'dd-strong', x - 8, above ? yLog - 9 : yLog + 16, label, 'end');
    } else {
      addText(layer, 'dd-strong', x + 8, Math.min(LOG.y + LOG.height - 6, v < 0 ? yLog - 22 : yLog + 16), label);
    }

    // footer: the model cannot be trusted at high currents
    if (Math.abs(current) > HIGH_CURRENT) {
      addText(layer, 'dd-warn', 200, 285, 'Dioda nyata tidak menghantar arus sebesar ini pada tegangan ini:', 'middle');
      addText(layer, 'dd-warn', 200, 297, 'hambatan seri menaikkan V-nya dan panas membatasi arusnya.', 'middle');
    } else {
      addText(layer, 'dd-muted', 200, 290, 'Oranye: arah maju (V > 0). Biru: arah balik (V < 0).', 'middle');
    }
  }

  return {
    update(values: IvValues) {
      const v = Math.round(values.voltage * 100) / 100;
      const t = values.temperature;
      const vt = thermalVoltage(t);
      const current = diodeCurrent(v, t);
      const saturation = saturationCurrent(t);
      voltage = v;
      picture.redraw();
      draw(v, t, current);
      const decade = vt * Math.LN10;
      readout = {
        formulaHtml:
          `V<sub>T</sub> = k T / q = ${formatSci(BOLTZMANN_CONSTANT, 3)} J/K × ${formatNumber(t, 0)} K / ${formatSci(ELEMENTARY_CHARGE, 3)} C = <b>${formatNumber(vt * 1000, 2)} mV</b><br>` +
          `I<sub>s</sub>(T) = 1 pA × (T / 300 K)<sup>3</sup> × e<sup>(E<sub>g</sub>/k)(1/300 K − 1/T)</sup>, E<sub>g</sub> = ${formatNumber(SILICON_BAND_GAP_EV, 2)} eV: I<sub>s</sub>(${formatNumber(t, 0)} K) = <b>${engText(saturation, 'A')}</b><br>` +
          `I = I<sub>s</sub> (e<sup>V/V<sub>T</sub></sup> − 1) = ${sci(saturation)} A × (e<sup>${fixed(v, 2)} V / ${formatNumber(vt * 1000, 2)} mV</sup> − 1) = <b>${engText(current, 'A')}</b>`,
        items: [
          { label: 'Tegangan dioda (V)', value: fixed(v, 2), unit: 'V' },
          { label: 'Suhu (T)', value: formatNumber(t, 0), unit: 'K' },
          { label: 'Tegangan termal (V_T = k T / q)', value: formatNumber(vt * 1000, 2), unit: 'mV' },
          { label: 'Arus dioda (I)', ...eng(current, 'A') },
          { label: 'Arus dioda, notasi ilmiah', value: sci(current), unit: 'A' },
          { label: 'Tambahan V agar arus maju 10 kali (V_T ln 10)', value: formatNumber(decade * 1000, 1), unit: 'mV' },
          { label: 'Arus jenuh balik pada suhu ini (Iₛ)', ...eng(saturation, 'A') },
          { label: 'Tegangan maju untuk arus 10 mA', value: fixed(voltageForCurrent(READOUT_CURRENT, t), 3), unit: 'V' },
        ],
        note:
          `Iₛ = ${engText(SATURATION_CURRENT, 'A')} pada 300 K adalah nilai ilustratif untuk dioda silikon kecil, bukan komponen tertentu. Iₛ naik tajam bila suhu naik (E_g = 1,12 eV adalah nilai buku teks untuk silikon), jauh lebih kuat daripada kenaikan V_T, sehingga pada tegangan yang sama arus naik dan kurva bergeser ke kiri. ` +
          'Dioda nyata tidak menghantar arus ratusan miliampere atau lebih pada tegangan setinggi ini: hambatan seri membuat V-nya lebih tinggi, dan arusnya dibatasi panas. Angka sebesar itu hanya hasil rumus model ideal.',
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
