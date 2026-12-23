// Menengah level: the same AC source across a resistor, an inductor and a capacitor, one row each. Every row
// shows the component in 3D and plots v and i
// (both drawn with the same height so the phase is easy to compare) and the phase relation: the current is in phase with the
// voltage across a resistor, lags it by 90 degrees across an inductor, and leads it by 90 degrees across a capacitor.
// Reactances and peak currents come from core/physics/ac.ts; the curves are steady-state formulas, never integrated.
import { capacitiveReactance, currentAt, inductiveReactance, voltageAt } from '../../../core/physics/ac';
import { createPicture3d } from '../../../core/picture3d';
import { subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { coil, drum, wire } from './solids';
import type { Box } from './view';
import { COLORS, PERIODS, addLegend, addText, advanceSweep, amps, createCurve, createCursor, createPlot, createTimeAxis, mountSvg, ms, num, sample, slowLine, slowNote } from './view';

export interface ComponentsValues {
  vmax: number;
  frequency: number;
  resistance: number;
  inductance: number; // mH
  capacitance: number; // uF
}

type Kind = 'resistor' | 'inductor' | 'capacitor';

interface RowSpec {
  kind: Kind;
  name: string;
  /** Phase by which the voltage leads the current, rad. */
  phi: number;
  phase: string;
  top: number;
}

const ROWS: RowSpec[] = [
  { kind: 'resistor', name: 'Resistor', phi: 0, phase: 'Sefase: i dan v naik dan turun bersamaan', top: 22 },
  { kind: 'inductor', name: 'Induktor', phi: Math.PI / 2, phase: 'Arus tertinggal 90° dari tegangan', top: 102 },
  { kind: 'capacitor', name: 'Kapasitor', phi: -Math.PI / 2, phase: 'Arus mendahului tegangan 90°', top: 182 },
];
const PART_X = 128; // screen x of the drawn components
const PLOT_X = 164;
const PLOT_WIDTH = 226;
const PLOT_HEIGHT = 52;
const MARGIN = 1.15;
const LEFT = 8;

export function createScene(host: HTMLElement): Scene<ComponentsValues> {
  const { root, svg } = mountSvg(host, 'Grafik tegangan dan arus pada resistor, induktor, dan kapasitor yang dihubungkan ke sumber bolak-balik yang sama');
  addText(svg, 'ca-strong', 8, 14, 'Satu sumber AC, tiga komponen');
  const timeLabel = addText(svg, 'ca-strong', 392, 14, '', 'end');

  const rows = ROWS.map((spec) => {
    const box: Box = { x: PLOT_X, y: spec.top + 14, width: PLOT_WIDTH, height: PLOT_HEIGHT };
    const plot = createPlot(svg, box, PERIODS);
    plot.setRange(-MARGIN, MARGIN);
    const curveV = createCurve(svg, COLORS.voltage, true);
    const curveI = createCurve(svg, COLORS.current);
    const cursor = createCursor(svg, plot, [COLORS.voltage, COLORS.current]);
    addText(svg, 'ca-text', PLOT_X, spec.top + 10, spec.phase);
    addText(svg, 'ca-strong', LEFT, spec.top + 26, spec.name);
    const parameter = addText(svg, 'ca-muted', LEFT, spec.top + 40, '');
    const reactance = svgEl('g');
    const peak = addText(svg, 'ca-muted', LEFT, spec.top + (spec.kind === 'resistor' ? 54 : 68), '');
    svg.append(reactance);
    return { spec, plot, curveV, curveI, cursor, parameter, reactance, peak };
  });
  const axis = createTimeAxis(svg, rows[2].plot);
  const slowText = addText(svg, 'ca-muted', 8, 275, '');
  addLegend(svg, 8, 289, [{ text: 'v', color: COLORS.voltage }, { text: 'biru,' }, { text: 'i', color: COLORS.current }, { text: 'oranye (panah: i sesaat). Tinggi kurva disamakan.' }]);

  let values!: ComponentsValues;
  let xl = 0;
  let xc = 0;
  let omega = 0;
  let u = 0;
  let started = false;

  // One solid component per row, beside its plot, with an arrow for the present current (positive to the right).
  const camera = { cx: PART_X, cy: 142, scale: 1, yaw: 0.25, pitch: 0.2 };
  const picture = createPicture3d(svg, camera, (view) => {
    for (const { spec } of rows) {
      const y = (camera.cy - (spec.top + 14 + PLOT_HEIGHT / 2)) / Math.cos(camera.pitch);
      const lead = (from: number, to: number) => wire(view, [[from, y, 0], [to, y, 0]], -5);
      lead(-30, -17);
      lead(17, 30);
      if (spec.kind === 'resistor') drum(view, [-19, y, 0], [19, y, 0], 9, '#d97706');
      else if (spec.kind === 'inductor') coil(view, [-19, y, 0], [19, y, 0], 10, 6, '#f59e0b');
      else {
        lead(-18, -5);
        lead(5, 18);
        for (const x of [-5, 5]) view.box([x, y, 0], [3, 28, 24], '#cbd5e1');
      }
      const share = currentAt(1, omega, spec.phi, (u * PERIODS) / values.frequency);
      if (Math.abs(share) > 0.03) view.arrow([0, y + 21, 0], [26 * share, y + 21, 0], COLORS.current, 4, { bias: 100 });
    }
  }, 'ca-halo', { yaw: 0.6, pitch: [0.1, 0.5] });

  const peakCurrent = (kind: Kind): number => values.vmax / (kind === 'resistor' ? values.resistance : kind === 'inductor' ? xl : xc);

  function readout(): Readout {
    const { vmax, frequency, resistance, inductance, capacitance } = values;
    const t = (u * PERIODS) / frequency;
    const iR = amps(peakCurrent('resistor'));
    const iL = amps(peakCurrent('inductor'));
    const iC = amps(peakCurrent('capacitor'));
    let note =
      'Resistor: arus sefase dengan tegangan. Induktor: arus tertinggal 90° (seperempat periode di belakang tegangan). Kapasitor: arus mendahului tegangan 90°. Reaktansi X_L naik bila f naik, X_C turun bila f naik, sehingga arus di induktor mengecil dan arus di kapasitor membesar pada f yang lebih tinggi. Arus maksimum dihitung dari V maks / X; rumus v = i X hanya berlaku untuk nilai puncak (atau rms), tidak untuk tiap saat, karena v dan i tidak sefase.';
    if (!started) note = `Tekan Mulai untuk menggerakkan garis penunjuk waktu. ${note}`;
    note = `${note} ${slowNote(frequency)}`;
    return {
      formulaHtml:
        `X<sub>L</sub> = 2π f L = 2π × ${num(frequency)} Hz × ${num(inductance / 1000)} H = <b>${num(xl)}</b> Ω<br>` +
        `X<sub>C</sub> = 1 / (2π f C) = 1 / (2π × ${num(frequency)} Hz × ${num(capacitance)} μF) = <b>${num(xc)}</b> Ω<br>` +
        `I<sub>maks</sub> = V<sub>maks</sub> / R,&nbsp; V<sub>maks</sub> / X<sub>L</sub>,&nbsp; V<sub>maks</sub> / X<sub>C</sub> = ${iR.value} ${iR.unit},&nbsp; ${iL.value} ${iL.unit},&nbsp; ${iC.value} ${iC.unit}`,
      items: [
        { label: 'Tegangan maksimum (V maks)', value: num(vmax), unit: 'V' },
        { label: 'Frekuensi (f)', value: num(frequency), unit: 'Hz' },
        { label: 'Periode (T = 1/f)', value: ms(1 / frequency), unit: 'ms' },
        { label: 'Resistor: hambatan (R)', value: num(resistance), unit: 'Ω' },
        { label: 'Resistor: arus maksimum (V maks / R)', value: iR.value, unit: iR.unit },
        { label: 'Induktor: reaktansi (X_L = 2π f L)', value: num(xl), unit: 'Ω' },
        { label: 'Induktor: arus maksimum (V maks / X_L)', value: iL.value, unit: iL.unit },
        { label: 'Kapasitor: reaktansi (X_C = 1 / (2π f C))', value: num(xc), unit: 'Ω' },
        { label: 'Kapasitor: arus maksimum (V maks / X_C)', value: iC.value, unit: iC.unit },
        { label: 'Waktu pada garis penunjuk (t)', value: ms(t), unit: 'ms' },
      ],
      note,
    };
  }

  function draw(): void {
    picture.redraw();
    const t = (u * PERIODS) / values.frequency;
    for (const row of rows) row.cursor.place(u, [voltageAt(1, omega, t), currentAt(1, omega, row.spec.phi, t)]);
    timeLabel.textContent = `t = ${ms(t)} ms`;
  }

  function layout(): void {
    const { frequency, resistance, inductance, capacitance } = values;
    omega = 2 * Math.PI * frequency;
    xl = inductiveReactance(frequency, inductance / 1000);
    xc = capacitiveReactance(frequency, capacitance * 1e-6);
    const at = (uu: number): number => (uu * PERIODS) / frequency;
    for (const row of rows) {
      row.curveV.set(row.plot, sample((uu) => voltageAt(1, omega, at(uu))));
      row.curveI.set(row.plot, sample((uu) => currentAt(1, omega, row.spec.phi, at(uu))));
      const peak = amps(peakCurrent(row.spec.kind));
      row.peak.textContent = `I maks = ${peak.value} ${peak.unit}`;
    }
    rows[0].parameter.textContent = `R = ${num(resistance)} Ω`;
    rows[1].parameter.textContent = `L = ${num(inductance)} mH`;
    rows[2].parameter.textContent = `C = ${num(capacitance)} μF`;
    rows[1].reactance.replaceChildren(subLabel('X', 'L', { class: 'ca-muted ca-halo', x: LEFT, y: rows[1].spec.top + 54 }, ` = ${num(xl)} Ω`));
    rows[2].reactance.replaceChildren(subLabel('X', 'C', { class: 'ca-muted ca-halo', x: LEFT, y: rows[2].spec.top + 54 }, ` = ${num(xc)} Ω`));
    axis.setPeriod(1 / frequency);
    slowText.textContent = slowLine(frequency);
  }

  return {
    update(next: ComponentsValues) {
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
