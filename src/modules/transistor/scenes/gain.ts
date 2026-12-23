// Dasar level: an NPN transistor in a common-emitter circuit (Vcc = 10 V, Rc = 1 kOhm fixed) driven by a base current Ib.
// fromBaseCurrent() in core/physics/transistor.ts decides the region (cutoff, active Ic = beta Ib, or saturation with
// Vce = Vce(sat) = 0.2 V) and the scene draws the circuit as solid parts on a board and the load line Ic against Vce with the operating point.
import { formatNumber } from '../../../core/format';
import { SATURATION_VOLTAGE, fromBaseCurrent } from '../../../core/physics/transistor';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { createBoard, type Spot } from './board';
import { COLORS, REGION_COLOR, REGION_NAME, type Box, dot, drawLoadLine, eng, engText, fixed, mountSvg, rich, sig3 } from './view';

export interface GainValues {
  base: number; // μA
  beta: number;
}

const SUPPLY = 10; // V
const COLLECTOR_RESISTOR = 1000; // ohm
const MIDDLE: Spot = [112, 63]; // the board turns about this point
const PLOT: Box = { x: 58, y: 134, width: 322, height: 118 };

export function createScene(host: HTMLElement): Scene<GainValues> {
  const { root, svg } = mountSvg(host, 'Rangkaian transistor NPN emitor bersama dengan arus basis, serta grafik garis beban arus kolektor terhadap tegangan kolektor-emitor dengan titik kerja');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let shown: { ib: number; op: ReturnType<typeof fromBaseCurrent> };
  const picture = createPicture3d(svg, { cx: MIDDLE[0], cy: MIDDLE[1], scale: 1, yaw: 0.12, pitch: 0.2 }, (view) => drawCircuit(view), 'tr-halo', { yaw: 0.25, pitch: [0.05, 0.35] });

  function drawCircuit(view: View3d): void {
    const { ib, op } = shown;
    const board = createBoard(view, MIDDLE);
    board.slab(8, 6, 214, 120);
    const t = board.npn(110, 76);
    const cx = t.collector[0];
    board.wire([[100, 16], [136, 16]]);
    board.resistor([cx, 14], [cx, 50]);
    board.wire([t.emitter, [cx, 104]]);
    board.ground(cx, 104);
    board.wire([[36, 90], [36, 76], t.base]);
    board.wire([[36, 90], [36, 104]]);
    board.currentSource(36, 91);
    board.ground(36, 108);
    board.label(140, 20, 'tr-text', `V_{cc} = ${formatNumber(SUPPLY, 0)} V`, 'start');
    board.label(cx - 12, 36, 'tr-text', 'R_{c} = 1 kΩ', 'end');
    if (ib > 0) board.arrow([46, 76], [72, 76], COLORS.base);
    board.label(58, 65, 'tr-text', `I_{b} = ${engText(ib, 'A')}`, 'middle', COLORS.base);
    if (op.collectorCurrent > 0) board.arrow([cx + 16, 26], [cx + 16, 48], COLORS.collector);
    board.label(cx + 24, 42, 'tr-text', 'I_{c}', 'start', COLORS.collector);
    board.label(cx + 16, 80, 'tr-text', `V_{ce} = ${fixed(op.collectorVoltage, 2)} V`, 'start');
  }

  return {
    update(values: GainValues) {
      const ib = values.base * 1e-6;
      const beta = values.beta;
      const op = fromBaseCurrent(ib, beta, SUPPLY, COLLECTOR_RESISTOR);
      const wanted = beta * ib;
      layer.replaceChildren();

      shown = { ib, op };
      picture.redraw();

      // results on the right
      const regionLabel = svgEl('text', { class: 'tr-big tr-halo', x: 222, y: 26 });
      regionLabel.append('Daerah: ', svgEl('tspan', { fill: REGION_COLOR[op.region] }, REGION_NAME[op.region]));
      layer.append(regionLabel);
      const icText =
        op.region === 'active' ? `I_{c} = β I_{b} = ${engText(op.collectorCurrent, 'A')}` : op.region === 'saturation' ? `I_{c} = ${engText(op.collectorCurrent, 'A')} (dibatasi)` : `I_{c} = 0 A (I_{b} = 0)`;
      rich(layer, 'tr-strong', 222, 46, icText, 'start', COLORS.collector);
      rich(layer, 'tr-strong', 222, 64, `V_{ce} = ${fixed(op.collectorVoltage, 2)} V`);
      rich(layer, 'tr-muted', 222, 82, `I_{c} jenuh = ${engText(op.saturationCurrent, 'A')}`);
      rich(layer, 'tr-muted', 222, 98, `V_{ce}(jenuh) = ${formatNumber(SATURATION_VOLTAGE, 1)} V (konstan)`);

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

      const ibHtml = `${engText(ib, 'A')}`;
      let formulaHtml: string;
      if (op.region === 'cutoff') {
        formulaHtml = `I<sub>b</sub> = 0 → transistor <b>mati</b>: I<sub>c</sub> = 0, V<sub>ce</sub> = V<sub>cc</sub> = <b>${fixed(op.collectorVoltage, 2)} V</b>`;
      } else if (op.region === 'active') {
        formulaHtml =
          `β I<sub>b</sub> = ${formatNumber(beta, 0)} × ${ibHtml} = ${engText(wanted, 'A')} &lt; I<sub>c,jenuh</sub> = ${engText(op.saturationCurrent, 'A')} → <b>aktif</b><br>` +
          `I<sub>c</sub> = <b>${engText(op.collectorCurrent, 'A')}</b>, V<sub>ce</sub> = V<sub>cc</sub> − I<sub>c</sub> R<sub>c</sub> = 10 V − ${engText(op.collectorCurrent, 'A')} × 1 kΩ = <b>${fixed(op.collectorVoltage, 2)} V</b>`;
      } else {
        formulaHtml =
          `β I<sub>b</sub> = ${formatNumber(beta, 0)} × ${ibHtml} = ${engText(wanted, 'A')} ≥ I<sub>c,jenuh</sub> → <b>jenuh</b><br>` +
          `I<sub>c</sub> = (V<sub>cc</sub> − V<sub>ce(jenuh)</sub>) / R<sub>c</sub> = (10 V − 0,2 V) / 1 kΩ = <b>${engText(op.collectorCurrent, 'A')}</b>, V<sub>ce</sub> = <b>${fixed(op.collectorVoltage, 2)} V</b>`;
      }
      readout = {
        formulaHtml,
        items: [
          { label: 'Daerah kerja', value: REGION_NAME[op.region] },
          { label: 'Arus basis (I_b)', ...eng(ib, 'A') },
          { label: 'β × I_b (arus yang "diminta")', ...eng(wanted, 'A') },
          { label: 'Arus kolektor (I_c)', ...eng(op.collectorCurrent, 'A') },
          { label: 'Tegangan kolektor-emitor (V_ce)', value: fixed(op.collectorVoltage, 2), unit: 'V' },
          { label: 'Arus kolektor jenuh (V_cc − 0,2 V) / R_c', ...eng(op.saturationCurrent, 'A') },
          { label: 'β efektif (I_c / I_b)', value: op.region === 'cutoff' ? '–' : sig3(op.effectiveGain) },
        ],
        note:
          'Model sederhana: V_cc = 10 V dan R_c = 1 kΩ tetap, V_ce(jenuh) = 0,2 V dianggap konstan (nilai tipikal buku teks; transistor nyata berbeda-beda). ' +
          'Garis beban memuat semua pasangan (V_ce, I_c) yang diizinkan baterai dan R_c; titik kerja selalu berada di garis ini.',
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
