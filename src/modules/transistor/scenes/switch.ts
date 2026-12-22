// Menengah level: the transistor as a switch. An input voltage Vin drives the base through Rb (Vbe = 0.7 V constant, so
// Ib = (Vin - 0.7 V) / Rb), and a lamp modelled as a fixed 1 kOhm load sits in the collector (Vcc = 10 V). fromInputVoltage()
// in core/physics/transistor.ts gives the region; the lamp glows with the power share (Ic / Ic,sat)^2 and is fully lit in
// saturation.
import { formatNumber } from '../../../core/format';
import { BASE_EMITTER_VOLTAGE, SATURATION_VOLTAGE, fromInputVoltage } from '../../../core/physics/transistor';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, REGION_COLOR, REGION_NAME, type Box, dot, drawArrow, drawBattery, drawGround, drawLamp, drawLoadLine, drawNpn, drawResistor, drawWire, eng, engText, fixed, mountSvg, rich, sig3 } from './view';

export interface SwitchValues {
  input: number; // V
  resistor: number; // kOhm
  beta: number;
}

const SUPPLY = 10; // V
const COLLECTOR_RESISTOR = 1000; // ohm (the lamp, modelled as a fixed resistance)
const PLOT: Box = { x: 58, y: 134, width: 322, height: 118 };

const LAMP_TEXT = { cutoff: 'padam', active: 'menyala sebagian', saturation: 'menyala penuh' } as const;

export function createScene(host: HTMLElement): Scene<SwitchValues> {
  const { root, svg } = mountSvg(host, 'Transistor NPN sebagai saklar: tegangan masukan lewat resistor basis menyalakan lampu di kolektor, serta grafik garis beban dengan titik kerja');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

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

      // circuit
      const t = drawNpn(layer, 140, 80);
      const cx = t.collector[0];
      drawWire(layer, [[130, 16], [166, 16]]);
      drawWire(layer, [[cx, 16], [cx, 23]]);
      drawLamp(layer, cx, 34, share * share);
      drawWire(layer, [[cx, 45], t.collector]);
      drawWire(layer, [t.emitter, [cx, 112]]);
      drawGround(layer, cx, 112);
      drawBattery(layer, 30, 96);
      drawWire(layer, [[30, 91], [30, 80], [44, 80]]);
      drawResistor(layer, 44, 90, 80);
      drawWire(layer, [[90, 80], t.base]);
      drawWire(layer, [[30, 101], [30, 112]]);
      drawGround(layer, 30, 112);
      rich(layer, 'tr-text', 126, 20, `V_{cc} = ${formatNumber(SUPPLY, 0)} V`, 'end');
      rich(layer, 'tr-text', cx - 16, 40, 'lampu, R_{c} = 1 kΩ', 'end');
      rich(layer, 'tr-text', 67, 70, `R_{b} = ${formatNumber(values.resistor, 0)} kΩ`, 'middle');
      rich(layer, 'tr-text', 44, 104, `V_{in} = ${fixed(vin, 1)} V`);
      if (ib > 0) drawArrow(layer, 94, 80, 110, 80, COLORS.base);
      if (op.collectorCurrent > 0) drawArrow(layer, cx + 22, 26, cx + 22, 44, COLORS.collector);
      rich(layer, 'tr-text', cx + 12, 100, `V_{ce} = ${fixed(op.collectorVoltage, 2)} V`);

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
