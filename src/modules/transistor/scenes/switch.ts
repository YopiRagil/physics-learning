// Menengah level: the transistor as a switch. An input voltage Vin drives the base through Rb (Vbe = 0.7 V constant, so
// Ib = (Vin - 0.7 V) / Rb), and a lamp modelled as a fixed 1 kOhm load sits in the collector (Vcc = 10 V). fromInputVoltage()
// in core/physics/transistor.ts gives the region. The circuit is drawn as solid parts on a board; the lamp glows with the power share (Ic / Ic,sat)^2 and is fully lit in
// saturation.
import { formatNumber } from '../../../core/format';
import { BASE_EMITTER_VOLTAGE, SATURATION_VOLTAGE, fromInputVoltage } from '../../../core/physics/transistor';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { createBoard, type Spot } from './board';
import { COLORS, REGION_COLOR, REGION_NAME, type Box, dot, drawLoadLine, eng, engText, fixed, mountSvg, rich, sig3 } from './view';

export interface SwitchValues {
  input: number; // V
  resistor: number; // kOhm
  beta: number;
}

const SUPPLY = 10; // V
const COLLECTOR_RESISTOR = 1000; // ohm (the lamp, modelled as a fixed resistance)
const MIDDLE: Spot = [118, 63]; // the board turns about this point
const PLOT: Box = { x: 58, y: 134, width: 322, height: 118 };

const LAMP_TEXT = { cutoff: 'padam', active: 'menyala sebagian', saturation: 'menyala penuh' } as const;

export function createScene(host: HTMLElement): Scene<SwitchValues> {
  const { root, svg } = mountSvg(host, 'Transistor NPN sebagai saklar: tegangan masukan lewat resistor basis menyalakan lampu di kolektor, serta grafik garis beban dengan titik kerja');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let shown: { values: SwitchValues; op: ReturnType<typeof fromInputVoltage>; glow: number };
  const picture = createPicture3d(svg, { cx: MIDDLE[0], cy: MIDDLE[1], scale: 1, yaw: 0.12, pitch: 0.2 }, (view) => drawCircuit(view), 'tr-halo', { yaw: 0.22, pitch: [0.05, 0.35] });

  function drawCircuit(view: View3d): void {
    const { values, op, glow } = shown;
    const board = createBoard(view, MIDDLE);
    board.slab(6, 5, 232, 121);
    const t = board.npn(140, 77);
    const cx = t.collector[0];
    board.wire([[130, 14], [166, 14]]);
    board.wire([[cx, 14], t.collector]);
    board.lamp(cx, 32, glow);
    board.wire([t.emitter, [cx, 105]]);
    board.ground(cx, 105);
    board.wire([[26, 90], [26, 77], [44, 77]]);
    board.resistor([42, 77], [92, 77]);
    board.wire([[92, 77], t.base]);
    board.battery(26, 95);
    board.ground(26, 111);
    board.label(126, 18, 'tr-text', `V_{cc} = ${formatNumber(SUPPLY, 0)} V`, 'end');
    board.label(cx - 16, 38, 'tr-text', 'lampu, R_{c} = 1 kΩ', 'end');
    board.label(66, 66, 'tr-text', `R_{b} = ${formatNumber(values.resistor, 0)} kΩ`);
    board.label(40, 102, 'tr-text', `V_{in} = ${fixed(values.input, 1)} V`, 'start');
    if (op.baseCurrent > 0) board.arrow([94, 77], [118, 77], COLORS.base);
    if (op.collectorCurrent > 0) board.arrow([cx + 26, 24], [cx + 26, 46], COLORS.collector);
    board.label(cx + 12, 98, 'tr-text', `V_{ce} = ${fixed(op.collectorVoltage, 2)} V`, 'start');
  }

  return {
    update(values: SwitchValues) {
      const vin = values.input;
      const rb = values.resistor * 1000;
      const beta = values.beta;
      const op = fromInputVoltage(vin, rb, beta, SUPPLY, COLLECTOR_RESISTOR);
      const ib = op.baseCurrent;
      const wanted = beta * ib;
      const ibNeeded = op.saturationCurrent / beta;
      const vinNeeded = BASE_EMITTER_VOLTAGE + ibNeeded * rb;
      const share = op.collectorCurrent / op.saturationCurrent;
      layer.replaceChildren();

      shown = { values, op, glow: share * share };
      picture.redraw();

      // results on the right
      const regionLabel = svgEl('text', { class: 'tr-big tr-halo', x: 240, y: 26 });
      regionLabel.append('Daerah: ', svgEl('tspan', { fill: REGION_COLOR[op.region] }, REGION_NAME[op.region]));
      layer.append(regionLabel);
      rich(layer, 'tr-strong', 240, 45, `I_{b} = ${engText(ib, 'A')}`, 'start', COLORS.base);
      rich(layer, 'tr-strong', 240, 63, `I_{c} = ${engText(op.collectorCurrent, 'A')}`, 'start', COLORS.collector);
      rich(layer, 'tr-strong', 240, 81, `V_{ce} = ${fixed(op.collectorVoltage, 2)} V`);
      rich(layer, 'tr-text', 240, 99, `Lampu: ${LAMP_TEXT[op.region]}`);
      rich(layer, 'tr-muted', 240, 116, `V_{be} = ${formatNumber(BASE_EMITTER_VOLTAGE, 1)} V (konstan)`);

      // load line plot
      rich(layer, 'tr-muted', PLOT.x, PLOT.y - 6, 'I_{c} (ampere)');
      drawLoadLine(layer, PLOT, { supply: SUPPLY, collectorResistor: COLLECTOR_RESISTOR, op, wanted });
      rich(layer, 'tr-muted', PLOT.x + PLOT.width / 2, PLOT.y + PLOT.height + 25, 'V_{ce} (volt)', 'middle');
      const ly = 292;
      layer.append(
        svgEl('line', { class: 'tr-curve', stroke: COLORS.load, x1: 44, x2: 60, y1: ly - 4, y2: ly - 4 }),
        svgEl('line', { class: 'tr-dash', stroke: COLORS.base, x1: 150, x2: 166, y1: ly - 4, y2: ly - 4 }),
      );
      rich(layer, 'tr-text', 66, ly, 'garis beban');
      rich(layer, 'tr-text', 172, ly, 'I_{c} = β I_{b}');
      dot(layer, 262, ly - 4, COLORS.point, 4.5);
      rich(layer, 'tr-text', 272, ly, 'titik kerja');

      const vinText = `${fixed(vin, 1)} V`;
      const rbText = `${formatNumber(values.resistor, 0)} kΩ`;
      let formulaHtml: string;
      if (op.region === 'cutoff') {
        formulaHtml =
          `V<sub>in</sub> = ${vinText} ≤ V<sub>be</sub> = 0,7 V → I<sub>b</sub> = 0, transistor <b>mati</b><br>` +
          `I<sub>c</sub> = 0, V<sub>ce</sub> = V<sub>cc</sub> = <b>${fixed(op.collectorVoltage, 2)} V</b>, lampu padam`;
      } else {
        const ibLine = `I<sub>b</sub> = (V<sub>in</sub> − V<sub>be</sub>) / R<sub>b</sub> = (${vinText} − 0,7 V) / ${rbText} = <b>${engText(ib, 'A')}</b><br>`;
        formulaHtml =
          op.region === 'active'
            ? ibLine +
              `β I<sub>b</sub> = ${engText(wanted, 'A')} &lt; I<sub>c,jenuh</sub> = ${engText(op.saturationCurrent, 'A')} → <b>aktif</b>: I<sub>c</sub> = <b>${engText(op.collectorCurrent, 'A')}</b>, V<sub>ce</sub> = <b>${fixed(op.collectorVoltage, 2)} V</b>`
            : ibLine +
              `β I<sub>b</sub> = ${engText(wanted, 'A')} ≥ I<sub>c,jenuh</sub> → <b>jenuh</b>: I<sub>c</sub> = <b>${engText(op.collectorCurrent, 'A')}</b>, V<sub>ce</sub> = V<sub>ce(jenuh)</sub> = <b>${fixed(SATURATION_VOLTAGE, 2)} V</b>`;
      }
      readout = {
        formulaHtml,
        items: [
          { label: 'Daerah kerja', value: REGION_NAME[op.region] },
          { label: 'Arus basis (I_b)', ...eng(ib, 'A') },
          { label: 'β × I_b', ...eng(wanted, 'A') },
          { label: 'Arus kolektor (I_c)', ...eng(op.collectorCurrent, 'A') },
          { label: 'Tegangan kolektor-emitor (V_ce)', value: fixed(op.collectorVoltage, 2), unit: 'V' },
          { label: 'I_b minimum untuk jenuh (I_c jenuh / β)', ...eng(ibNeeded, 'A') },
          { label: 'V_in minimum untuk jenuh (0,7 V + I_b R_b)', value: fixed(vinNeeded, 2), unit: 'V' },
          { label: 'β efektif (I_c / I_b)', value: op.region === 'cutoff' ? '–' : sig3(op.effectiveGain) },
        ],
        note:
          'Model sederhana: V_be = 0,7 V dan V_ce(jenuh) = 0,2 V dianggap konstan (nilai tipikal buku teks; transistor nyata berbeda-beda). ' +
          'Lampu dimodelkan sebagai hambatan tetap 1 kΩ; hambatan lampu nyata berubah dengan suhu filamennya. Terang lampu di gambar mengikuti daya relatif (I_c / I_c jenuh)².',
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
