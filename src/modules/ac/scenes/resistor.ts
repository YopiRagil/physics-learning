// Dasar level: an AC source v = Vmax sin(wt) across one resistor. A 3D circuit shows the
// swinging charges, the present current and the heating of the resistor; the plots show v and i (in phase), the instantaneous
// power p = v i (never negative, its average is half its peak), and Vrms, Irms and the average power. The cursor sweeps
// across two periods at a slowed-down rate; the numbers come from core/physics/ac.ts, never from integration.
import { currentAt, resistorOnly, voltageAt } from '../../../core/physics/ac';
import { createPicture3d, floor } from '../../../core/picture3d';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { drum, wire } from './solids';
import type { Box } from './view';
import { COLORS, PERIODS, addLegend, addText, advanceSweep, amps, createCurve, createCursor, createPlot, createTimeAxis, mountSvg, ms, num, sample, slowLine, slowNote } from './view';

export interface ResistorValues {
  vmax: number;
  frequency: number;
  resistance: number;
}

const BOX_V: Box = { x: 50, y: 136, width: 290, height: 56 };
const BOX_P: Box = { x: 50, y: 216, width: 290, height: 42 };
const MARGIN = 1.12; // the plot range is this much larger than the peak, so the curves do not touch the frame

// circuit on a board, world px: positive current leaves the source at the back, runs right through the resistor and returns in front
const SOURCE_X = -128;
const RIGHT_X = 140;
const BACK_Z = -26;
const FRONT_Z = 26;
const WIRE_Y = 5;
const LOOP: Vec3[] = [[SOURCE_X, WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, FRONT_Z], [SOURCE_X, WIRE_Y, FRONT_Z]];
const SWING = 9; // px, how far the drawn charges swing to either side (not to scale)
const CHARGES = 22;

/** Point at a distance along the open wire LOOP, px. */
function onLoop(distance: number): Vec3 {
  let rest = distance;
  for (let k = 1; k < LOOP.length; k += 1) {
    const [a, b] = [LOOP[k - 1], LOOP[k]];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (rest <= length || k === LOOP.length - 1) {
      const f = rest / length;
      return [a[0] + (b[0] - a[0]) * f, WIRE_Y, a[2] + (b[2] - a[2]) * f];
    }
    rest -= length;
  }
  return LOOP[0];
}
const LOOP_LENGTH = 2 * (RIGHT_X - SOURCE_X) + FRONT_Z - BACK_Z;

/** Dull to bright orange for a share of the peak power from 0 to 1. */
function glow(share: number): string {
  const mix = (from: number, to: number) => Math.round(from + (to - from) * share).toString(16).padStart(2, '0');
  return `#${mix(0x7a, 0xff)}${mix(0x52, 0x8a)}${mix(0x3c, 0x2a)}`;
}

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
  addText(svg, 'ca-muted', 200, 116, 'Panah i: arus sesaat. Resistor makin terang saat dayanya makin besar.', 'middle');
  addText(svg, 'ca-muted', 8, 283, 'Kurva i digambar setinggi v (skala sumbu kiri V, sumbu kanan A)');
  const slowText = addText(svg, 'ca-muted', 8, 295, '');

  let values!: ResistorValues;
  let calc!: ReturnType<typeof resistorOnly>;
  let omega = 0;
  let u = 0;
  let started = false;

  const picture = createPicture3d(svg, { cx: 200, cy: 76, scale: 1, yaw: 0.05, pitch: 0.55 }, (view) => {
    const phase = 2 * Math.PI * PERIODS * u;
    const share = Math.sin(phase); // i / I maks, in phase with v
    floor(view, -170, 170, 0, 78, '#27405c');
    wire(view, LOOP);
    view.box([SOURCE_X, 12, 0], [40, 24, 62], '#334155');
    view.line(Array.from({ length: 17 }, (_, i): Vec3 => [SOURCE_X - 12 + (24 * i) / 16, 12 + 7 * Math.sin((2 * Math.PI * i) / 16), 31.5]), COLORS.voltage, 2, { bias: 60 });
    view.label([SOURCE_X, 24, -31], 'ca-text', 'sumber AC', { dy: -5 });
    drum(view, [-32, 12, BACK_Z], [52, 12, BACK_Z], 10, glow(share * share), { bias: 12 });
    view.label([10, 24, BACK_Z], 'ca-text', `R = ${num(values.resistance)} Ω`, { dy: -6 });
    // the charges swing: their displacement is the integral of the current, proportional to 1 - cos(wt)
    const shift = -SWING * Math.cos(phase);
    for (let k = 0; k < CHARGES; k += 1) {
      const p = onLoop(((k + 0.5) * LOOP_LENGTH) / CHARGES + shift);
      if (p[0] > SOURCE_X + 20) view.ball(p, 3, '#fde68a', { bias: 3 });
    }
    // positive current runs to the left in the front wire
    if (Math.abs(share) > 0.03) view.arrow([10, WIRE_Y + 9, FRONT_Z], [10 - 48 * share, WIRE_Y + 9, FRONT_Z], COLORS.current, 5, { bias: 80 });
    view.label([10, WIRE_Y, FRONT_Z], 'ca-strong', 'i', { dx: 12 * Math.sign(share || 1), dy: -4, fill: COLORS.current });
  }, 'ca-halo', { yaw: 0.08, pitch: [0.35, 0.6] });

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
    picture.redraw();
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
      picture.resetView();
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
