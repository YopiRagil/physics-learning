// Menengah level: the non-inverting amplifier in the ideal model, A = 1 + Rf / Rg with Rg = 10 kOhm fixed (Rf = 0 gives
// the voltage follower, A = 1). The output the ideal equation asks for, A Vin, is limited to +/- 10.5 V (supply rails
// +/- 12 V, illustrative values). Formulas come from core/physics/op-amp.ts. The stage shows the schematic, the numbers,
// and the transfer graph Vout against Vin: a line of slope A clipped at +/- 10.5 V with the operating point.
import { OUTPUT_LIMIT, SUPPLY_VOLTAGE, nonInvertingGain, output } from '../../../core/physics/op-amp';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, type Box, type Pt, dot, drawArrow, drawDcSource, drawFrame, drawGround, drawJunction, drawOpAmp, drawResistor, drawResistorV, drawTerminal, drawWire, fixed, linear, mountSvg, pointsAttr, rich, ring, sig3, signedVolts, xTicks, yTicks } from './view';

export interface NonInvertingValues {
  feedback: number; // kOhm
  input: number; // V
}

const GROUND_RESISTOR = 10e3; // ohm, fixed
const INPUT_MAX = 5; // V, slider range
const PLOT: Box = { x: 250, y: 20, width: 135, height: 230 };
const SAMPLES = 200;

export function createScene(host: HTMLElement): Scene<NonInvertingValues> {
  const { root, svg } = mountSvg(host, 'Penguat tak membalik dengan op-amp: rangkaian dengan R_f dan R_g, serta grafik tegangan keluaran terhadap tegangan masukan yang terpotong di batas keluaran');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: NonInvertingValues) {
      const rf = values.feedback * 1000;
      const vin = values.input;
      const gain = nonInvertingGain(rf, GROUND_RESISTOR);
      const out = output(gain, vin);
      const follower = rf === 0;
      layer.replaceChildren();

      // circuit: inverting input on top (to the Rf / Rg divider), non-inverting input at the bottom (from the source)
      const pins = drawOpAmp(layer, 120, 70, 130, 170, '−', SUPPLY_VOLTAGE, 140);
      const nx = 80;
      const ny = pins.top[1];
      drawWire(layer, [[nx, ny], pins.top]);
      drawWire(layer, [[nx, ny], [nx, 98]]);
      drawResistorV(layer, nx, 98, 138);
      drawWire(layer, [[nx, 138], [nx, 146]]);
      drawGround(layer, nx, 146);
      drawWire(layer, [[nx, ny], [nx, 40], [95, 40]]);
      if (follower) drawWire(layer, [[95, 40], [155, 40]]);
      else drawResistor(layer, 95, 155, 40, 5);
      drawWire(layer, [[155, 40], [185, 40], [185, pins.out[1]]]);
      drawWire(layer, [pins.out, [200, pins.out[1]]]);
      drawJunction(layer, 185, pins.out[1]);
      drawTerminal(layer, 203, pins.out[1]);
      drawJunction(layer, nx, ny);
      drawWire(layer, [pins.bottom, [105, pins.bottom[1]], [105, 129]]);
      drawDcSource(layer, 105, 140, 11);
      drawWire(layer, [[105, 151], [105, 160]]);
      drawGround(layer, 105, 160);

      rich(layer, 'oa-text', 125, 28, follower ? 'R_{f} = 0 (kawat)' : `R_{f} = ${values.feedback} kΩ`, 'middle');
      rich(layer, 'oa-text', 72, 122, 'R_{g} = 10 kΩ', 'end');
      rich(layer, 'oa-text', 105, 182, `V_{in} = ${signedVolts(vin)}`, 'middle', COLORS.input);
      rich(layer, 'oa-text', 203, 88, 'V_{out}', 'middle', COLORS.output);

      // numbers
      rich(layer, 'oa-strong', 10, 206, `A = 1 + R_{f} / R_{g} = ${sig3(gain)}${follower ? ' (pengikut)' : ''}`);
      rich(layer, 'oa-text', 10, 222, `diminta: A V_{in} = ${signedVolts(out.ideal)}`, 'start', COLORS.ghost);
      rich(layer, 'oa-strong', 10, 238, `tercapai: V_{out} = ${signedVolts(out.actual)}`, 'start', COLORS.output);
      if (out.clipped) rich(layer, 'oa-warn', 10, 254, `terpotong (saturasi) di ${signedVolts(out.actual)}`);
      else rich(layer, 'oa-muted', 10, 254, 'tidak terpotong');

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
