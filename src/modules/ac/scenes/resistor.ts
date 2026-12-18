// Dasar level: an AC source v = Vmax sin(wt) across one resistor. The screen shows v and i (in phase), the instantaneous
// power p = v i (never negative, its average is half its peak), and Vrms, Irms and the average power. The cursor sweeps
// across two periods at a slowed-down rate; the numbers come from core/physics/ac.ts, never from integration.
import { currentAt, resistorOnly, voltageAt } from '../../../core/physics/ac';
import type { Readout, Scene } from '../../../core/types';
import type { Box } from './view';
import { COLORS, PERIODS, addLegend, addText, advanceSweep, amps, createCurve, createCursor, createPlot, createTimeAxis, mountSvg, ms, num, sample, slowLine, slowNote } from './view';

export interface ResistorValues {
  vmax: number;
  frequency: number;
  resistance: number;
}

const BOX_V: Box = { x: 50, y: 34, width: 290, height: 100 };
const BOX_P: Box = { x: 50, y: 162, width: 290, height: 80 };
const MARGIN = 1.12; // the plot range is this much larger than the peak, so the curves do not touch the frame

export function createScene(host: HTMLElement): Scene<ResistorValues> {
  const { root, svg } = mountSvg(host, 'Grafik tegangan, arus, dan daya sesaat pada satu resistor yang dihubungkan ke sumber bolak-balik');
  const plotV = createPlot(svg, BOX_V, PERIODS);
  const plotP = createPlot(svg, BOX_P, PERIODS);
  const axis = createTimeAxis(svg, plotP);
  const curveV = createCurve(svg, COLORS.voltage, true);
  const curveI = createCurve(svg, COLORS.current);
  const curveP = createCurve(svg, COLORS.power);
  const cursorV = createCursor(svg, plotV, [COLORS.voltage, COLORS.current]);
  const cursorP = createCursor(svg, plotP, [COLORS.power]);
  addText(svg, 'ca-strong', 8, 16, 'Sumber AC pada satu resistor');
  const timeLabel = addText(svg, 'ca-strong', 392, 16, '', 'end');
  addLegend(svg, BOX_V.x, BOX_V.y - 5, [{ text: 'v (V)', color: COLORS.voltage }, { text: 'i (A)', color: COLORS.current }, { text: 'sefase: puncak dan nol bersamaan' }]);
  addLegend(svg, BOX_P.x, BOX_P.y - 5, [{ text: 'p = v · i (W)', color: COLORS.power }, { text: 'tidak pernah negatif' }]);
  addText(svg, 'ca-muted', 8, 276, 'Kurva i digambar setinggi v (skala sumbu kiri V, sumbu kanan A)');
  const slowText = addText(svg, 'ca-muted', 8, 290, '');

  let values!: ResistorValues;
  let calc!: ReturnType<typeof resistorOnly>;
  let omega = 0;
  let u = 0;
  let started = false;

  function readout(): Readout {
    const { vmax, frequency, resistance } = values;
    const t = (u * PERIODS) / frequency;
    const v = voltageAt(vmax, omega, t);
    const i = currentAt(calc.imax, omega, 0, t);
    const imax = amps(calc.imax);
    const irms = amps(calc.irms);
    const iNow = amps(i);
    let note =
      'Arus dan tegangan sefase: keduanya mencapai puncak dan nol pada saat yang sama. Daya sesaat p = v · i tidak pernah negatif, karena v dan i selalu bertanda sama: resistor menerima energi pada kedua arah arus. Rata-rata v dan i selama satu periode nol, tetapi rata-rata p tidak: garis putus-putus kuning tepat di setengah puncak p. Angka "220 V" di colokan rumah adalah V rms, bukan V maks.';
    if (!started) note = `Tekan Mulai untuk menggerakkan garis penunjuk waktu. ${note}`;
    note = `${note} ${slowNote(frequency)}`;
    return {
      formulaHtml:
        'v = V<sub>maks</sub> sin(2π f t),&nbsp; i = v / R,&nbsp; V<sub>rms</sub> = V<sub>maks</sub> / √2<br>' +
        `V<sub>rms</sub> = ${num(vmax)} V / √2 = <b>${num(calc.vrms)}</b> V,&nbsp; I<sub>maks</sub> = ${num(vmax)} V / ${num(resistance)} Ω = ${imax.value} ${imax.unit}<br>` +
        `P<sub>rata-rata</sub> = V<sub>rms</sub> I<sub>rms</sub> = ${num(calc.vrms)} V × ${irms.value} ${irms.unit} = <b>${num(calc.average)}</b> W = ½ V<sub>maks</sub> I<sub>maks</sub>`,
      items: [
        { label: 'Tegangan maksimum (V maks)', value: num(vmax), unit: 'V' },
        { label: 'Frekuensi (f)', value: num(frequency), unit: 'Hz' },
        { label: 'Periode (T = 1/f)', value: ms(1 / frequency), unit: 'ms' },
        { label: 'Hambatan (R)', value: num(resistance), unit: 'Ω' },
        { label: 'Tegangan efektif (V rms = V maks / √2)', value: num(calc.vrms), unit: 'V' },
        { label: 'Arus maksimum (I maks = V maks / R)', value: imax.value, unit: imax.unit },
        { label: 'Arus efektif (I rms = I maks / √2)', value: irms.value, unit: irms.unit },
        { label: 'Daya rata-rata (P = V rms × I rms)', value: num(calc.average), unit: 'W' },
        { label: 'Daya puncak (V maks × I maks)', value: num(calc.peak), unit: 'W' },
        { label: 'Waktu pada garis penunjuk (t)', value: ms(t), unit: 'ms' },
        { label: 'Tegangan sesaat (v)', value: num(v), unit: 'V' },
        { label: 'Arus sesaat (i)', value: iNow.value, unit: iNow.unit },
        { label: 'Daya sesaat (p = v · i)', value: num(v * i), unit: 'W' },
      ],
      note,
    };
  }

  function draw(): void {
    const t = (u * PERIODS) / values.frequency;
    const v = voltageAt(values.vmax, omega, t);
    const i = currentAt(calc.imax, omega, 0, t);
    cursorV.place(u, [v, i * values.resistance]);
    cursorP.place(u, [v * i]);
    timeLabel.textContent = `t = ${ms(t)} ms`;
  }

  function layout(): void {
    const { vmax, frequency, resistance } = values;
    omega = 2 * Math.PI * frequency;
    calc = resistorOnly(vmax, resistance);
    const at = (uu: number): number => (uu * PERIODS) / frequency;
    plotV.setRange(-vmax * MARGIN, vmax * MARGIN);
    plotV.label(vmax, num(vmax), 'left', true);
    plotV.label(0, '0', 'left');
    plotV.label(-vmax, num(-vmax), 'left', true);
    plotV.label(vmax, num(calc.imax), 'right');
    plotV.label(0, '0', 'right');
    plotV.label(-vmax, num(-calc.imax), 'right');
    plotP.setRange(-calc.peak * 0.06, calc.peak * MARGIN);
    plotP.label(calc.peak, num(calc.peak), 'left', true);
    plotP.label(calc.average, num(calc.average), 'left');
    plotP.label(0, '0', 'left', true);
    plotP.guide(calc.average, COLORS.power);
    plotP.label(calc.average, 'rata-rata', 'right');
    plotP.label(calc.peak, 'puncak', 'right');
    curveV.set(plotV, sample((uu) => voltageAt(vmax, omega, at(uu))));
    curveI.set(plotV, sample((uu) => currentAt(calc.imax, omega, 0, at(uu)) * resistance));
    curveP.set(plotP, sample((uu) => voltageAt(vmax, omega, at(uu)) * currentAt(calc.imax, omega, 0, at(uu))));
    axis.setPeriod(1 / frequency);
    slowText.textContent = slowLine(frequency);
  }

  return {
    update(next: ResistorValues) {
      values = next;
      u = 0;
      layout();
      draw();
      return readout();
    },
    tick(dt: number) {
      started = true;
      u = advanceSweep(u, dt);
      draw();
      return readout();
    },
    reset() {
      u = 0;
      started = false;
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
