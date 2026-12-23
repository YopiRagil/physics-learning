// Menengah level: the non-inverting amplifier in the ideal model, A = 1 + Rf / Rg with Rg = 10 kOhm fixed (Rf = 0 gives
// the voltage follower, A = 1). The output the ideal equation asks for, A Vin, is limited to +/- 10.5 V (supply rails
// +/- 12 V, illustrative values). Formulas come from core/physics/op-amp.ts. The stage shows the circuit as solid parts on a board, the numbers,
// and the transfer graph Vout against Vin: a line of slope A clipped at +/- 10.5 V with the operating point.
import { OUTPUT_LIMIT, SUPPLY_VOLTAGE, nonInvertingGain, output } from '../../../core/physics/op-amp';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { createBoard, type Spot } from './board';
import { COLORS, type Box, type Pt, dot, drawArrow, drawFrame, fixed, linear, mountSvg, pointsAttr, rich, ring, sig3, signedVolts, xTicks, yTicks } from './view';

export interface NonInvertingValues {
  feedback: number; // kOhm
  input: number; // V
}

const GROUND_RESISTOR = 10e3; // ohm, fixed
const INPUT_MAX = 5; // V, slider range
const MIDDLE: Spot = [112, 98]; // the board turns about this point
const PLOT: Box = { x: 250, y: 20, width: 135, height: 230 };
const SAMPLES = 200;

export function createScene(host: HTMLElement): Scene<NonInvertingValues> {
  const { root, svg } = mountSvg(host, 'Penguat tak membalik dengan op-amp: rangkaian dengan R_f dan R_g, serta grafik tegangan keluaran terhadap tegangan masukan yang terpotong di batas keluaran');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let shown: NonInvertingValues;
  const picture = createPicture3d(svg, { cx: MIDDLE[0], cy: MIDDLE[1], scale: 1, yaw: 0.12, pitch: 0.2 }, (view) => drawCircuit(view), 'oa-halo', { yaw: 0.25, pitch: [0.05, 0.4] });

  // inverting input on top (to the Rf / Rg divider), non-inverting input at the bottom (from the source)
  function drawCircuit(view: View3d): void {
    const follower = shown.feedback === 0;
    const board = createBoard(view, MIDDLE);
    board.slab(6, 14, 219, 190);
    const pins = board.opAmp(124, 74, 138, 176, SUPPLY_VOLTAGE, 144);
    const [nx, ny] = [84, pins.top[1]];
    board.wire([[nx, 46], [nx, 162]]);
    board.wire([[nx, ny], pins.top]);
    board.resistor([nx, 104], [nx, 148]);
    board.ground(nx, 162);
    board.wire([[nx, 46], [190, 46], [190, pins.out[1]]]);
    if (!follower) board.resistor([104, 46], [164, 46]);
    board.wire([pins.out, [204, pins.out[1]]]);
    board.junction(190, pins.out[1]);
    board.terminal(206, pins.out[1]);
    board.junction(nx, ny);
    board.wire([[124, pins.bottom[1]], [112, pins.bottom[1]], [112, 166]]);
    board.dcSource(112, 146, 11);
    board.ground(112, 166);

    board.label(134, 33, 'oa-text', follower ? 'R_{f} = 0 (kawat)' : `R_{f} = ${shown.feedback} kΩ`);
    board.label(74, 124, 'oa-text', 'R_{g} =', 'end');
    board.label(74, 138, 'oa-text', '10 kΩ', 'end');
    board.label(128, 162, 'oa-text', `V_{in} = ${signedVolts(shown.input)}`, 'start', COLORS.input);
    board.label(203, 94, 'oa-text', 'V_{out}', 'middle', COLORS.output);
  }

  return {
    update(values: NonInvertingValues) {
      const rf = values.feedback * 1000;
      const vin = values.input;
      const gain = nonInvertingGain(rf, GROUND_RESISTOR);
      const out = output(gain, vin);
      const follower = rf === 0;
      layer.replaceChildren();

      shown = values;
      picture.redraw();

      // numbers
      rich(layer, 'oa-strong', 10, 210, `A = 1 + R_{f} / R_{g} = ${sig3(gain)}${follower ? ' (pengikut)' : ''}`);
      rich(layer, 'oa-text', 10, 226, `diminta: A V_{in} = ${signedVolts(out.ideal)}`, 'start', COLORS.ghost);
      rich(layer, 'oa-strong', 10, 242, `tercapai: V_{out} = ${signedVolts(out.actual)}`, 'start', COLORS.output);
      if (out.clipped) rich(layer, 'oa-warn', 10, 258, `terpotong (saturasi) di ${signedVolts(out.actual)}`);
      else rich(layer, 'oa-muted', 10, 258, 'tidak terpotong');

      // transfer graph
      // padded by 0.5 V on both sides so a point at the end of the range does not cover the tick labels
      const px = linear(-INPUT_MAX - 0.5, INPUT_MAX + 0.5, PLOT.x, PLOT.x + PLOT.width);
      const py = linear(-SUPPLY_VOLTAGE, SUPPLY_VOLTAGE, PLOT.y + PLOT.height, PLOT.y);
      drawFrame(layer, PLOT);
      yTicks(layer, PLOT, [
        { y: py(SUPPLY_VOLTAGE), label: '12' },
        { y: py(OUTPUT_LIMIT), label: '10,5', fill: COLORS.warn },
        { y: py(0), label: '0', zero: true },
        { y: py(-OUTPUT_LIMIT), label: '−10,5', fill: COLORS.warn },
        { y: py(-SUPPLY_VOLTAGE), label: '−12' },
      ]);
      xTicks(layer, PLOT, [
        { x: px(-INPUT_MAX), label: '−5' },
        { x: px(0), label: '0', zero: true },
        { x: px(INPUT_MAX), label: '5' },
      ]);
      for (const s of [-1, 1]) {
        layer.append(svgEl('line', { class: 'oa-guide', style: `stroke:${COLORS.warn}`, x1: PLOT.x, x2: PLOT.x + PLOT.width, y1: py(s * OUTPUT_LIMIT).toFixed(1), y2: py(s * OUTPUT_LIMIT).toFixed(1) }));
      }
      rich(layer, 'oa-muted', PLOT.x - 30, 12, 'V_{out} (V)');
      rich(layer, 'oa-muted', PLOT.x + PLOT.width, PLOT.y + PLOT.height + 26, 'V_{in} (V) →', 'end');

      // ideal line A Vin (dashed) where it stays inside the graph
      const v0 = Math.max(-INPUT_MAX, -SUPPLY_VOLTAGE / gain);
      const v1 = Math.min(INPUT_MAX, SUPPLY_VOLTAGE / gain);
      layer.append(svgEl('line', { class: 'oa-dash', stroke: COLORS.ghost, x1: px(v0).toFixed(1), y1: py(output(gain, v0).ideal).toFixed(1), x2: px(v1).toFixed(1), y2: py(output(gain, v1).ideal).toFixed(1) }));
      // reached output, with the two corners added exactly
      const vs: number[] = [];
      for (let i = 0; i <= SAMPLES; i += 1) vs.push(-INPUT_MAX + (2 * INPUT_MAX * i) / SAMPLES);
      for (const corner of [-OUTPUT_LIMIT / gain, OUTPUT_LIMIT / gain]) if (Math.abs(corner) < INPUT_MAX) vs.push(corner);
      vs.sort((a, b) => a - b);
      const curve: Pt[] = vs.map((v) => [px(v), py(output(gain, v).actual)]);
      layer.append(svgEl('polyline', { class: 'oa-curve', stroke: COLORS.gain, points: pointsAttr(curve) }));

      // operating point; when clipped, the ideal point (ring, or an arrow when it is above or below the graph)
      const x = px(vin);
      if (out.clipped) {
        const s = out.ideal > 0 ? 1 : -1;
        if (Math.abs(out.ideal) <= SUPPLY_VOLTAGE) {
          layer.append(svgEl('line', { class: 'oa-guide', x1: x.toFixed(1), x2: x.toFixed(1), y1: py(out.actual).toFixed(1), y2: py(out.ideal).toFixed(1) }));
          ring(layer, x, py(out.ideal), COLORS.ghost, 5);
        } else {
          layer.append(svgEl('line', { class: 'oa-guide', x1: x.toFixed(1), x2: x.toFixed(1), y1: py(out.actual).toFixed(1), y2: py(s * SUPPLY_VOLTAGE).toFixed(1) }));
          drawArrow(layer, x, py(s * 11), x, py(s * SUPPLY_VOLTAGE) - s * 2, COLORS.ghost);
        }
      }
      dot(layer, x, py(out.actual), out.clipped ? COLORS.warn : COLORS.point, 5.5);

      rich(layer, 'oa-small', 200, 290, 'Model ideal. Rel ±12 V dan batas keluaran ±10,5 V: nilai ilustratif.', 'middle');

      readout = {
        formulaHtml:
          `A = 1 + R<sub>f</sub> / R<sub>g</sub> = 1 + ${values.feedback} kΩ / 10 kΩ = <b>${sig3(gain)}</b>${follower ? ' (pengikut tegangan)' : ''}<br>` +
          `V<sub>out</sub> = A V<sub>in</sub> = ${sig3(gain)} × ${vin < 0 ? `(${fixed(vin, 2)} V)` : `${fixed(vin, 2)} V`} = ` +
          (out.clipped ? `${fixed(out.ideal, 2)} V → dibatasi <b>${fixed(out.actual, 2)} V</b> (terpotong)` : `<b>${fixed(out.actual, 2)} V</b>`),
        items: [
          { label: 'Penguatan (A = 1 + R_f / R_g, R_g = 10 kΩ)', value: sig3(gain) },
          { label: 'Tegangan masukan (V_in)', value: fixed(vin, 2), unit: 'V' },
          { label: 'Keluaran yang diminta rumus (A V_in)', value: fixed(out.ideal, 2), unit: 'V' },
          { label: 'Keluaran yang tercapai (V_out)', value: fixed(out.actual, 2), unit: 'V' },
          { label: 'Batas keluaran', value: `±${fixed(OUTPUT_LIMIT, 2)}`, unit: 'V' },
          { label: 'Keadaan', value: out.clipped ? `terpotong (saturasi) di ${signedVolts(out.actual)}` : 'tidak terpotong' },
        ],
        note:
          'Model ideal: penguatan terbuka op-amp dianggap tak hingga dan tidak ada arus yang masuk ke kaki masukan, sehingga kaki − bertegangan sama dengan kaki + (hubung singkat maya). ' +
          'Rel catu ±12 V dan batas keluaran ±10,5 V adalah nilai ilustratif, bukan satu komponen tertentu; op-amp nyata berbeda-beda.',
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
