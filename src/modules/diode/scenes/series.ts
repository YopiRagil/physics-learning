// Menengah level: a battery E in series with a resistor R and a forward silicon diode (ideal Shockley model, Is = 1 pA, 300 K).
// The operating point is where the load line I = (E - V) / R meets the diode curve; it is found by operatingPoint() in
// core/physics/diode.ts and drawn on a plot of I against the diode voltage, together with the circuit as solid parts on a board.
import { formatNumber } from '../../../core/format';
import { diodeCurrent, operatingPoint } from '../../../core/physics/diode';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { createBoard } from './board';
import { COLORS, type Box, type Pt, addText, dot, drawClipped, drawFrame, eng, engText, linear, mountSvg, xTicks, yTicks } from './view';

export interface SeriesValues {
  source: number; // V
  resistance: number; // ohm
}

const TEMPERATURE = 300;
/** Diode voltage used for the quick hand estimate I = (E - 0.6 V) / R. */
const ROUGH_DROP = 0.6;
const PLOT: Box = { x: 66, y: 112, width: 316, height: 136 };

export function createScene(host: HTMLElement): Scene<SeriesValues> {
  const { root, svg } = mountSvg(host, 'Rangkaian baterai, resistor, dan dioda, serta grafik garis beban yang memotong kurva dioda di titik kerja');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  let shown: { e: number; r: number; current: number };
  const picture = createPicture3d(svg, { cx: 111, cy: 48, scale: 1, yaw: 0.15, pitch: 0.25 }, (view) => drawCircuit(view), 'dd-halo', { yaw: 0.25, pitch: [0.05, 0.4] });

  function drawCircuit(view: View3d): void {
    const { e, r, current } = shown;
    const board = createBoard(view, [111, 48]);
    const [left, right, top, bottom] = [36, 190, 28, 84];
    const mid = (top + bottom) / 2;
    board.slab(16, 3, 206, 94);
    board.wire([[left, mid], [left, top], [70, top]]);
    board.resistor([66, top], [130, top]);
    board.wire([[130, top], [right, top], [right, bottom], [left, bottom], [left, mid]]);
    board.diode(162, top);
    board.battery(left, mid);
    // round the loop from + to −: to the left along the bottom wire
    view.arrow(board.at(150, bottom), board.at(80, bottom), '#facc15', 2.5, { bias: 100 });
    board.label(left + 16, mid + 2, 'dd-strong', `E = ${formatNumber(e, 0)} V`, 'start');
    board.label(98, top - 12, 'dd-text', `R = ${formatNumber(r, 0)} Ω`);
    board.label(162, top - 14, 'dd-text', 'dioda');
    board.label(130, bottom - 9, 'dd-text', `arus I = ${engText(current, 'A')}`);
  }

  function drawResults(vd: number, vr: number, current: number): void {
    // the three results on the right of the circuit
    for (const [cls, y, sub, rest] of [['dd-strong', 32, 'd', `${formatNumber(vd, 3)} V`], ['dd-text', 50, 'R', engText(vr, 'V')]] as const) {
      const text = svgEl('text', { class: `${cls} dd-halo`, x: 214, y });
      text.append('V', svgEl('tspan', { 'font-size': '75%', dy: 3 }, sub), svgEl('tspan', { dy: -3 }, ` = ${rest}`));
      layer.append(text);
    }
    addText(layer, 'dd-text', 214, 68, `I = ${engText(current, 'A')}`);
    const note = svgEl('text', { class: 'dd-muted dd-halo', x: 214, y: 85 });
    note.append('model ideal, 300 K, I', svgEl('tspan', { 'font-size': '75%', dy: 3 }, 's'), svgEl('tspan', { dy: -3 }, ' = 1 pA'));
    layer.append(note);
  }

  function drawPlot(e: number, r: number, vd: number, current: number): void {
    const iShort = e / r; // current if the diode were a plain wire: where the load line meets the I axis
    const iMax = iShort * 1.15;
    const px = linear(0, e, PLOT.x, PLOT.x + PLOT.width);
    const py = linear(0, iMax, PLOT.y + PLOT.height, PLOT.y);
    drawFrame(layer, PLOT);
    yTicks(layer, PLOT, [
      { y: py(0), label: '0', zero: true },
      { y: py(iShort / 2), label: engText(iShort / 2, 'A') },
      { y: py(iShort), label: engText(iShort, 'A') },
    ]);
    xTicks(layer, PLOT, [
      { x: px(0), label: '0', zero: true },
      { x: px(e / 2), label: formatNumber(e / 2, 1) },
      { x: px(e), label: `${formatNumber(e, 0)} V` },
    ]);
    addText(layer, 'dd-muted', PLOT.x + PLOT.width / 2, PLOT.y + PLOT.height + 25, 'tegangan dioda V (volt)', 'middle');

    // load line from (0, E/R) to (E, 0)
    layer.append(svgEl('line', { class: 'dd-curve', stroke: COLORS.load, x1: px(0), y1: py(iShort), x2: px(e), y2: py(0) }));
    // diode curve, fine steps so the knee is smooth even when E is large
    const points: Pt[] = [];
    const n = 600;
    for (let i = 0; i <= n; i += 1) {
      const v = (e * i) / n;
      points.push([px(v), py(diodeCurrent(v, TEMPERATURE))]);
    }
    drawClipped(layer, points, PLOT, 'dd-curve', COLORS.forward);
    // operating point with guides to both axes
    const x = px(vd);
    const y = py(current);
    layer.append(
      svgEl('line', { class: 'dd-guide', x1: x, x2: x, y1: y, y2: PLOT.y + PLOT.height }),
      svgEl('line', { class: 'dd-guide', x1: PLOT.x, x2: x, y1: y, y2: y }),
    );
    dot(layer, x, y, '#facc15', 5.5);
    const opLabel = `titik kerja (${formatNumber(vd, 3)} V; ${engText(current, 'A')})`;
    if (vd / e < 0.5) addText(layer, 'dd-strong', x + 10, y - 8, opLabel);
    else addText(layer, 'dd-strong', x - 10, y + 16, opLabel, 'end');
    // legend under the plot
    const ly = 290;
    layer.append(
      svgEl('line', { class: 'dd-curve', stroke: COLORS.forward, x1: 60, x2: 76, y1: ly - 4, y2: ly - 4 }),
      svgEl('line', { class: 'dd-curve', stroke: COLORS.load, x1: 160, x2: 176, y1: ly - 4, y2: ly - 4 }),
    );
    addText(layer, 'dd-text', 82, ly, 'kurva dioda');
    addText(layer, 'dd-text', 182, ly, 'garis beban');
    dot(layer, 268, ly - 4, '#facc15', 4.5);
    addText(layer, 'dd-text', 278, ly, 'titik kerja');
  }

  return {
    update(values: SeriesValues) {
      const e = values.source;
      const r = values.resistance;
      const op = operatingPoint(e, r, TEMPERATURE);
      const rough = (e - ROUGH_DROP) / r;
      layer.replaceChildren();
      shown = { e, r, current: op.current };
      picture.redraw();
      drawResults(op.voltage, op.resistorVoltage, op.current);
      drawPlot(e, r, op.voltage, op.current);
      readout = {
        formulaHtml:
          `Titik kerja: I<sub>s</sub> (e<sup>V<sub>d</sub>/V<sub>T</sub></sup> − 1) = (E − V<sub>d</sub>) / R  →  V<sub>d</sub> = <b>${formatNumber(op.voltage, 3)} V</b><br>` +
          `I = (E − V<sub>d</sub>) / R = (${formatNumber(e, 0)} V − ${formatNumber(op.voltage, 3)} V) / ${formatNumber(r, 0)} Ω = <b>${engText(op.current, 'A')}</b>, V<sub>R</sub> = I R = <b>${engText(op.resistorVoltage, 'V')}</b>`,
        items: [
          { label: 'Tegangan dioda di titik kerja (V_d)', value: formatNumber(op.voltage, 3), unit: 'V' },
          { label: 'Arus rangkaian (I)', ...eng(op.current, 'A') },
          { label: 'Tegangan resistor (V_R = I R)', ...eng(op.resistorVoltage, 'V') },
          { label: 'Perkiraan cepat I ≈ (E − 0,6 V) / R', ...eng(rough, 'A') },
          { label: 'Arus bila dioda diganti kabel (E / R)', ...eng(e / r, 'A') },
        ],
        note:
          'Garis beban memuat semua pasangan (V, I) yang diizinkan baterai dan resistor; kurva dioda memuat semua pasangan yang diizinkan dioda. Rangkaian bekerja di perpotongan keduanya. ' +
          'Iₛ = 1 pA ilustratif (bukan komponen tertentu), suhu 300 K, hambatan seri dioda diabaikan.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      if (shown) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
