// Dasar level: the I-V curve of an ideal silicon diode (Shockley equation with an illustrative Is = 1 pA, n = 1), drawn twice
// against the same voltage axis: on a linear current scale (0 to 50 mA, where the forward "knee" shows) and on a logarithmic
// scale of |I| (1 pA to 1 kA and beyond), because the current spans more than twelve decades. The learner picks V and T; the
// chosen point is marked on both plots. Currents come from core/physics/diode.ts; nothing here re-implements the formula.
import { formatNumber, formatSci } from '../../../core/format';
import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { SATURATION_CURRENT, diodeCurrent, thermalVoltage } from '../../../core/physics/diode';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, type Box, type Pt, addText, dot, drawClipped, drawFrame, eng, engText, fixed, linear, mountSvg, xTicks, yTicks } from './view';

export interface IvValues {
  voltage: number; // V
  temperature: number; // K
}

const V_MIN = -1;
const V_MAX = 0.8;
const LINEAR_MAX = 0.05; // A, top of the linear plot
const LOG_MIN = -13; // log10 of the smallest |I| drawn, A
const LOG_MAX = 5; // log10 of the largest |I| drawn, A
const REFERENCE_T = 300;
/** Above this model current the screen warns that a real diode cannot get there. */
const HIGH_CURRENT = 0.1;

const LIN: Box = { x: 64, y: 24, width: 318, height: 88 };
const LOG: Box = { x: 64, y: 132, width: 318, height: 112 };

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

export function createScene(host: HTMLElement): Scene<IvValues> {
  const { root, svg } = mountSvg(host, 'Kurva arus terhadap tegangan dioda silikon pada skala linear dan skala logaritmik, dengan titik pada tegangan terpilih');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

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
    addText(layer, 'dd-muted', LOG.x + LOG.width, LOG.y + LOG.height + 25, 'tegangan dioda V (volt)', 'end');
    addText(layer, 'dd-muted', LIN.x + 5, LIN.y + 13, 'I, skala linear');
    addText(layer, 'dd-muted', LOG.x + 5, LOG.y + 13, '|I|, skala logaritmik');
    addText(layer, 'dd-muted', LOG.x + 5, LOG.y + 26, '(tiap garis = 1000 kali)');
    const title = svgEl('text', { class: 'dd-muted dd-halo', x: LIN.x, y: 14 });
    title.append('Model ideal, I', svgEl('tspan', { 'font-size': '75%', dy: 3 }, 's'), svgEl('tspan', { dy: -3 }, ' = 1 pA ilustratif (bukan komponen tertentu)'));
    layer.append(title);

    // 300 K reference curves (dashed) when another temperature is chosen
    if (t !== REFERENCE_T) {
      drawClipped(layer, curve(REFERENCE_T, pyLin, V_MIN, V_MAX), LIN, 'dd-ghost', COLORS.ghost);
      drawClipped(layer, curve(REFERENCE_T, (i) => pyLog(logOf(i)), V_MIN, V_MAX), LOG, 'dd-ghost', COLORS.ghost);
      addText(layer, 'dd-muted', LOG.x + 5, LOG.y + 39, '(putus-putus: 300 K)');
    }
    // curves at the chosen temperature: reverse part blue, forward part orange
    drawClipped(layer, curve(t, pyLin, V_MIN, 0), LIN, 'dd-curve', COLORS.reverse);
    drawClipped(layer, curve(t, pyLin, 0, V_MAX), LIN, 'dd-curve', COLORS.forward);
    drawClipped(layer, curve(t, (i) => pyLog(logOf(i)), V_MIN, 0), LOG, 'dd-curve', COLORS.reverse);
    drawClipped(layer, curve(t, (i) => pyLog(logOf(i)), 0, V_MAX), LOG, 'dd-curve', COLORS.forward);
    addText(layer, 'dd-muted', px(-0.5), pyLog(-12) - 6, 'arah balik: hampir −1 pA', 'middle');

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
      addText(layer, 'dd-warn', 200, 284, 'Arus sebesar ini tidak dapat dicapai: dioda nyata punya hambatan', 'middle');
      addText(layer, 'dd-warn', 200, 296, 'seri dan batas arus. Di sini hanya hasil rumus model ideal.', 'middle');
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
      draw(v, t, current);
      const decade = vt * Math.LN10;
      readout = {
        formulaHtml:
          `V<sub>T</sub> = k T / q = ${formatSci(BOLTZMANN_CONSTANT, 3)} J/K × ${formatNumber(t, 0)} K / ${formatSci(ELEMENTARY_CHARGE, 3)} C = <b>${formatNumber(vt * 1000, 2)} mV</b><br>` +
          `I = I<sub>s</sub> (e<sup>V/V<sub>T</sub></sup> − 1) = ${formatSci(SATURATION_CURRENT, 0)} A × (e<sup>${fixed(v, 2)} V / ${formatNumber(vt * 1000, 2)} mV</sup> − 1) = <b>${engText(current, 'A')}</b>`,
        items: [
          { label: 'Tegangan dioda (V)', value: fixed(v, 2), unit: 'V' },
          { label: 'Suhu (T)', value: formatNumber(t, 0), unit: 'K' },
          { label: 'Tegangan termal (V_T = k T / q)', value: formatNumber(vt * 1000, 2), unit: 'mV' },
          { label: 'Arus dioda (I)', ...eng(current, 'A') },
          { label: 'Arus dioda, notasi ilmiah', value: current === 0 ? '0' : formatSci(current, 2).replace('-', '−'), unit: 'A' },
          { label: 'Tambahan V agar arus maju 10 kali (V_T ln 10)', value: formatNumber(decade * 1000, 1), unit: 'mV' },
          { label: 'Arus jenuh balik (Iₛ, ilustratif)', ...eng(SATURATION_CURRENT, 'A') },
        ],
        note:
          'Iₛ = 1 pA adalah nilai ilustratif untuk dioda silikon kecil, bukan komponen tertentu, dan model ini menahannya tetap pada semua suhu. ' +
          'Model ideal tidak punya hambatan seri: arus ratusan miliampere atau lebih pada V tinggi tidak dapat dicapai dioda nyata tanpa hambatan seri yang membatasinya. ' +
          'Pada dioda nyata Iₛ naik tajam bila suhu naik, sehingga arus pada tegangan yang sama justru naik; di sini hanya pengaruh V_T yang terlihat.',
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
