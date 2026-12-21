// Dasar level: the inverting amplifier in the ideal model (infinite open-loop gain, no input current, virtual short).
// Gain A = -Rf / Rin, the inverting input sits at a virtual ground (0 V), and the input current Vin / Rin flows on through
// Rf. The output is limited to +/- 10.5 V (supply rails +/- 12 V, illustrative values). Formulas come from
// core/physics/op-amp.ts. The stage shows the schematic and a voltage line from -12 V to +12 V with Vin and Vout.
import { OUTPUT_LIMIT, SUPPLY_VOLTAGE, invertingClipped, invertingGain, invertingInputCurrent, output } from '../../../core/physics/op-amp';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, clamp, dot, drawArrow, drawDcSource, drawGround, drawJunction, drawOpAmp, drawResistor, drawTerminal, drawWire, eng, engText, fixed, linear, mountSvg, rich, ring, sig3, signedVolts } from './view';

export interface InvertingValues {
  feedback: number; // kOhm
  input: number; // kOhm
  voltage: number; // V
}

const LINE_Y = 248;
const LINE_X0 = 30;
const LINE_X1 = 370;

export function createScene(host: HTMLElement): Scene<InvertingValues> {
  const { root, svg } = mountSvg(host, 'Penguat membalik dengan op-amp: rangkaian dengan R_in, R_f, dan bumi maya, serta garis tegangan yang membandingkan tegangan masukan dan keluaran');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: InvertingValues) {
      const rf = values.feedback * 1000;
      const rin = values.input * 1000;
      const vin = values.voltage;
      const gain = invertingGain(rf, rin);
      const out = output(gain, vin);
      // ideal: I = Vin / Rin with the inverting input at 0 V; clipped: Rin and Rf divide between Vin and the held output
      const node = invertingClipped(vin, rf, rin, out.actual);
      const current = out.clipped ? node.inputCurrent : invertingInputCurrent(vin, rin);
      const nodeVoltage = out.clipped ? node.invertingNodeVoltage : 0;
      layer.replaceChildren();

      // circuit
      const pins = drawOpAmp(layer, 210, 78, 158, 280, '−', SUPPLY_VOLTAGE, 240);
      const nx = 180;
      const ny = pins.top[1];
      drawWire(layer, [[nx, ny], pins.top]);
      drawWire(layer, [[160, ny], [nx, ny]]);
      drawResistor(layer, 95, 160, ny);
      drawDcSource(layer, 50, 138, 12);
      drawWire(layer, [[50, 126], [50, ny], [95, ny]]);
      drawWire(layer, [[50, 150], [50, 170]]);
      drawGround(layer, 50, 170);
      drawWire(layer, [pins.bottom, [192, pins.bottom[1]], [192, 158]]);
      drawGround(layer, 192, 158);
      drawWire(layer, [[nx, ny], [nx, 45], [195, 45]]);
      drawResistor(layer, 195, 265, 45, 5);
      drawWire(layer, [[265, 45], [310, 45], [310, pins.out[1]]]);
      drawWire(layer, [pins.out, [350, pins.out[1]]]);
      drawJunction(layer, 310, pins.out[1]);
      drawTerminal(layer, 353, pins.out[1]);
      drawJunction(layer, nx, ny, out.clipped ? COLORS.warn : COLORS.ground);

      rich(layer, 'oa-text', 127, 86, `R_{in} = ${values.input} kΩ`, 'middle');
      rich(layer, 'oa-text', 230, 33, `R_{f} = ${values.feedback} kΩ`, 'middle');
      rich(layer, 'oa-text', 50, 192, `V_{in} = ${signedVolts(vin)}`, 'middle', COLORS.input);
      rich(layer, 'oa-text', 353, 106, 'V_{out}', 'middle', COLORS.output);
      rich(layer, 'oa-strong', 353, 136, signedVolts(out.actual), 'middle', COLORS.output);
      rich(layer, 'oa-text', 245, 190, `A = −R_{f} / R_{in} = ${sig3(gain)}`, 'middle');
      if (out.clipped) {
        rich(layer, 'oa-warn', 174, 62, 'bumi maya hilang', 'end');
        rich(layer, 'oa-warn', 174, 74, `V(−) = ${signedVolts(nodeVoltage)}`, 'end');
      } else {
        rich(layer, 'oa-muted', 174, 62, 'bumi maya', 'end', COLORS.ground);
        rich(layer, 'oa-text', 174, 74, 'V(−) = 0 V', 'end', COLORS.ground);
      }
      rich(layer, 'oa-text', 127, 126, `I = ${engText(current, 'A')}`, 'middle', COLORS.current);
      // the same current flows on through Rf (no current enters the op-amp): left to right for positive I
      if (current !== 0) {
        const s = current > 0 ? 1 : -1;
        drawArrow(layer, 127 - 22 * s, 111, 127 + 22 * s, 111, COLORS.current);
        drawArrow(layer, 230 - 22 * s, 58, 230 + 22 * s, 58, COLORS.current);
      }

      // voltage line from -12 V to +12 V: unreachable zones beyond the output limit, Vin and Vout markers
      const px = linear(-SUPPLY_VOLTAGE, SUPPLY_VOLTAGE, LINE_X0, LINE_X1);
      for (const s of [-1, 1]) {
        const a = px(s * OUTPUT_LIMIT);
        const b = px(s * SUPPLY_VOLTAGE);
        layer.append(svgEl('rect', { x: Math.min(a, b).toFixed(1), y: LINE_Y - 6, width: Math.abs(b - a).toFixed(1), height: 12, fill: COLORS.warn, opacity: 0.22 }));
        layer.append(svgEl('line', { class: 'oa-guide', style: `stroke:${COLORS.warn}`, x1: a.toFixed(1), x2: a.toFixed(1), y1: LINE_Y - 9, y2: LINE_Y + 9 }));
      }
      layer.append(svgEl('line', { class: 'oa-zero', x1: LINE_X0, x2: LINE_X1, y1: LINE_Y, y2: LINE_Y }));
      for (let v = -12; v <= 12; v += 4) {
        layer.append(svgEl('line', { class: 'oa-zero', x1: px(v).toFixed(1), x2: px(v).toFixed(1), y1: LINE_Y - 3, y2: LINE_Y + 3 }));
        rich(layer, 'oa-muted', px(v), LINE_Y + 14, `${v < 0 ? '−' : ''}${Math.abs(v)} V`, 'middle');
      }
      // label above a marker at x: centered, or pinned to the line's end near the edges so it never leaves the stage
      const label = (cls: string, x: number, y: number, text: string, fill: string) => {
        if (x < 130) rich(layer, cls, Math.max(LINE_X0 - 20, x - 8), y, text, 'start', fill);
        else if (x > 270) rich(layer, cls, Math.min(LINE_X1 + 20, x + 8), y, text, 'end', fill);
        else rich(layer, cls, x, y, text, 'middle', fill);
      };
      if (out.clipped) {
        if (Math.abs(out.ideal) <= SUPPLY_VOLTAGE) {
          ring(layer, px(out.ideal), LINE_Y, COLORS.ghost, 5);
        } else {
          const s = out.ideal > 0 ? 1 : -1;
          drawArrow(layer, px(s * 11.2), LINE_Y, px(s * 12) + s * 10, LINE_Y, COLORS.ghost);
        }
        label('oa-muted', px(clamp(out.ideal, -SUPPLY_VOLTAGE, SUPPLY_VOLTAGE)), 208, `diminta ${signedVolts(out.ideal)}${Math.abs(out.ideal) > SUPPLY_VOLTAGE ? ' (di luar garis)' : ''}`, COLORS.ghost);
      }
      dot(layer, px(out.actual), LINE_Y, COLORS.output, 6);
      dot(layer, px(vin), LINE_Y, COLORS.input, 4);
      label('oa-text', px(out.actual), 222, `V_{out} = ${signedVolts(out.actual)}${out.clipped ? ' (terpotong)' : ''}`, out.clipped ? COLORS.warn : COLORS.output);
      label('oa-text', px(vin), 236, `V_{in} = ${signedVolts(vin)}`, COLORS.input);
      rich(layer, 'oa-small', 200, 290, 'Model ideal. Rel ±12 V dan batas keluaran ±10,5 V: nilai ilustratif.', 'middle');

      const ratio = `−${values.feedback} kΩ / ${values.input} kΩ`;
      readout = {
        formulaHtml:
          `A = −R<sub>f</sub> / R<sub>in</sub> = ${ratio} = <b>${sig3(gain)}</b><br>` +
          `V<sub>out</sub> = A V<sub>in</sub> = ${sig3(gain)} × ${vin < 0 ? `(${fixed(vin, 2)} V)` : `${fixed(vin, 2)} V`} = ${out.clipped ? `${fixed(out.ideal, 2)} V → dibatasi <b>${fixed(out.actual, 2)} V</b> (terpotong)` : `<b>${fixed(out.actual, 2)} V</b>`}<br>` +
          (out.clipped
            ? `Keluaran tertahan di batas, jadi bumi maya hilang. R<sub>in</sub> dan R<sub>f</sub> menjadi pembagi tegangan antara V<sub>in</sub> dan V<sub>out</sub>: ` +
              `I = (V<sub>in</sub> − V<sub>out</sub>) / (R<sub>in</sub> + R<sub>f</sub>) = ${fixed(vin - out.actual, 2)} V / ${values.input + values.feedback} kΩ = <b>${engText(current, 'A')}</b>, ` +
              `V(−) = V<sub>in</sub> − I R<sub>in</sub> = <b>${signedVolts(nodeVoltage)}</b>`
            : `I = V<sub>in</sub> / R<sub>in</sub> = ${fixed(vin, 2)} V / ${values.input} kΩ = <b>${engText(current, 'A')}</b>`),
        items: [
          { label: 'Penguatan (A = −R_f / R_in)', value: sig3(gain) },
          { label: 'Tegangan masukan (V_in)', value: fixed(vin, 2), unit: 'V' },
          { label: 'Keluaran yang diminta rumus (A V_in)', value: fixed(out.ideal, 2), unit: 'V' },
          { label: 'Keluaran yang tercapai (V_out)', value: fixed(out.actual, 2), unit: 'V' },
          out.clipped
            ? { label: 'Tegangan kaki − (V(−), bumi maya hilang)', value: fixed(nodeVoltage, 2), unit: 'V' }
            : { label: 'Tegangan kaki − (V(−))', value: '0 V (bumi maya)' },
          out.clipped
            ? { label: 'Arus lewat R_in dan R_f ((V_in − V_out) / (R_in + R_f))', ...eng(current, 'A') }
            : { label: 'Arus lewat R_in dan R_f (V_in / R_in)', ...eng(current, 'A') },
          { label: 'Keadaan', value: out.clipped ? `terpotong di ${signedVolts(out.actual)}` : 'tidak terpotong' },
        ],
        note:
          'Model ideal: penguatan terbuka op-amp dianggap tak hingga dan tidak ada arus yang masuk ke kaki masukan, sehingga kaki − ikut bertegangan 0 V seperti kaki + (bumi maya). ' +
          'Rel catu ±12 V dan batas keluaran ±10,5 V adalah nilai ilustratif, bukan satu komponen tertentu. Saat keluaran terpotong, op-amp tidak lagi bisa menjaga V(−) = 0 V. Arus tetap mengalir lewat R_in dan R_f, tetapi besarnya (V_in − V_out) / (R_in + R_f), bukan V_in / R_in.',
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
