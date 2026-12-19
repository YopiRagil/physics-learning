// Lanjut level: a transmission line of total resistance R (both wires) carries power P at line voltage V. The current is
// I = P / V (power factor 1), the line loses I^2 R as heat, and the voltage drops by I R along the line. A bar chart compares
// the loss for the same P and R at every line voltage of the choice slider, so 1/V^2 becomes visible. Static scene.
import { formatNumber } from '../../../core/format';
import { transmission } from '../../../core/physics/transformer';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, addText, createBar, inUnitOf, inUnitOfParts, setRich, mountSvg, prefixed, sig3, sig4, withPrefix } from './view';

/** Line voltages of the choice slider, kV. */
export const LINE_VOLTAGES_KV = [50, 100, 220, 500];

export interface GridValues {
  /** MW, passed as a string by the choice slider, e.g. '10'. */
  power: string | number;
  /** kV, passed as a string by the choice slider, e.g. '100'. */
  voltage: string | number;
  /** ohm, both wires together */
  resistance: number;
}

/** Pure physics for this scene in SI units (W, V, A); `compare` holds the same line at every slider voltage. */
export function computeGrid({ power, voltage, resistance }: GridValues) {
  const sent = Number(power) * 1e6;
  const lineVoltage = Number(voltage) * 1e3;
  const line = transmission(sent, lineVoltage, resistance);
  const compare = LINE_VOLTAGES_KV.map((kv) => ({ kv, ...transmission(sent, kv * 1e3, resistance) }));
  return { sent, lineVoltage, line, compare, endVoltage: lineVoltage - line.drop };
}

const percent = (fraction: number) => sig3(fraction * 100);

const WIRE_X0 = 88;
const WIRE_X1 = 312;
const WIRES_Y = [55, 85];
const ROW_Y = [174, 196, 218, 240];
const BAR_X = 58;
const BAR_MAX = 220;

function box(svg: SVGSVGElement, x: number, title: string): [SVGTextElement, SVGTextElement] {
  svg.append(svgEl('rect', { class: 'tf-box', x, y: 38, width: 82, height: 64, rx: 4 }));
  addText(svg, 'tf-strong', x + 41, 56, title, 'middle');
  return [addText(svg, 'tf-text', x + 41, 74, '', 'middle'), addText(svg, 'tf-text', x + 41, 90, '', 'middle')];
}

export function createScene(host: HTMLElement): Scene<GridValues> {
  const { root, svg } = mountSvg(host, 'Saluran transmisi dari pembangkit ke penerima, dengan grafik batang rugi daya untuk tiap tegangan saluran');
  addText(svg, 'tf-strong', 8, 14, 'Saluran transmisi (faktor daya 1)');
  addText(svg, 'tf-muted', 8, 28, 'Nilai efektif (RMS). Hambatan R adalah total kedua kawat.');

  const glow = WIRES_Y.map((y) => svgEl('line', { x1: WIRE_X0, x2: WIRE_X1, y1: y, y2: y, stroke: COLORS.loss, 'stroke-width': 8, 'stroke-linecap': 'round' }));
  const wires = WIRES_Y.map((y) => svgEl('line', { x1: WIRE_X0, x2: WIRE_X1, y1: y, y2: y, stroke: '#cbd5e1', 'stroke-width': 2 }));
  svg.append(...glow, ...wires);
  const [sentPower, sentVoltage] = box(svg, 6, 'Pembangkit');
  const [endPower, endVoltage] = box(svg, 312, 'Penerima');
  const currentLabel = addText(svg, 'tf-strong tf-halo', 200, 49, '', 'middle');
  const resistanceLabel = addText(svg, 'tf-muted', 200, 74, '', 'middle');
  const lossLabel = addText(svg, 'tf-strong', 200, 120, '', 'middle');
  const dropLabel = addText(svg, 'tf-text', 200, 136, '', 'middle');
  lossLabel.setAttribute('fill', COLORS.loss);

  addText(svg, 'tf-muted', 8, 158, 'Rugi untuk P dan R yang sama pada tiap tegangan saluran:');
  const rows = ROW_Y.map((y, i) => {
    const label = addText(svg, 'tf-text', BAR_X - 6, y, `${LINE_VOLTAGES_KV[i]} kV`, 'end');
    const bar = createBar(svg, BAR_X, y - 10, 12, '#64748b');
    const value = addText(svg, 'tf-text', 392, y, '', 'end');
    return { label, bar, value };
  });
  addText(svg, 'tf-muted', 8, 264, 'Panjang batang sebanding dengan rugi; batang 50 kV paling panjang.');
  addText(svg, 'tf-text', 8, 282, 'Tegangan 2× → arus ½× → rugi ¼×: rugi sebanding 1/V².');

  let readout: Readout;

  function update(values: GridValues): Readout {
    const { resistance } = values;
    const { sent, lineVoltage, line, compare, endVoltage: vEnd } = computeGrid(values);

    setRich(sentPower, `P = ${prefixed(sent, 'W', sig4)}`);
    setRich(sentVoltage, `V = ${prefixed(lineVoltage, 'V', sig4)}`);
    setRich(endPower, inUnitOf(line.delivered, sent, 'W'));
    setRich(endVoltage, inUnitOf(vEnd, lineVoltage, 'V'));
    setRich(currentLabel, `I = P / V = ${prefixed(line.current, 'A')}`);
    setRich(resistanceLabel, `R = ${formatNumber(resistance, 0)} Ω (dua kawat)`);
    setRich(lossLabel, `Rugi I²R = ${prefixed(line.loss, 'W')} (${percent(line.lossFraction)} % dari P)`);
    setRich(dropLabel, `Penurunan tegangan I R = ${prefixed(line.drop, 'V')}`);
    const heat = Math.min(1, line.lossFraction / 0.2);
    for (const g of glow) g.setAttribute('opacity', (0.08 + 0.6 * heat).toFixed(2));

    const largest = Math.max(...compare.map((c) => c.loss));
    compare.forEach((c, i) => {
      const chosen = c.kv * 1e3 === lineVoltage;
      const row = rows[i];
      row.bar.setAttribute('width', Math.max(1, (c.loss / largest) * BAR_MAX).toFixed(1));
      row.bar.setAttribute('fill', chosen ? COLORS.loss : '#64748b');
      setRich(row.value, `${percent(c.lossFraction)} % (${prefixed(c.loss, 'W')})`);
      for (const el of [row.label, row.value]) el.setAttribute('class', chosen ? 'tf-strong' : 'tf-text');
    });

    const iText = prefixed(line.current, 'A');
    const loss = withPrefix(line.loss, 'W');
    const delivered = inUnitOfParts(line.delivered, sent, 'W');
    const drop = withPrefix(line.drop, 'V');
    const end = inUnitOfParts(vEnd, lineVoltage, 'V');
    readout = {
      formulaHtml:
        `I = P / V = ${prefixed(sent, 'W', sig4)} / ${prefixed(lineVoltage, 'V', sig4)} = <b>${iText}</b><br>` +
        `P<sub>rugi</sub> = I² R = (${iText})² × ${formatNumber(resistance, 0)} Ω = <b>${loss.value} ${loss.unit}</b> (${percent(line.lossFraction)} % dari P)<br>` +
        `P<sub>sampai</sub> = P − P<sub>rugi</sub> = <b>${delivered.value} ${delivered.unit}</b><br>` +
        `ΔV = I R = ${iText} × ${formatNumber(resistance, 0)} Ω = <b>${drop.value} ${drop.unit}</b>`,
      items: [
        { label: 'Daya dikirim (P)', ...withPrefix(sent, 'W', sig4) },
        { label: 'Tegangan saluran (V)', ...withPrefix(lineVoltage, 'V', sig4) },
        { label: 'Hambatan total saluran (R)', value: formatNumber(resistance, 0), unit: 'Ω' },
        { label: 'Arus saluran (I = P / V)', ...withPrefix(line.current, 'A') },
        { label: 'Rugi di saluran (I² R)', ...loss },
        { label: 'Persen rugi (I² R / P)', value: percent(line.lossFraction), unit: '%' },
        { label: 'Daya sampai (P − I² R)', ...delivered },
        { label: 'Penurunan tegangan (I R)', ...drop },
        { label: 'Tegangan di ujung saluran (V − I R)', ...end },
      ],
      note:
        'Untuk daya yang sama, tegangan saluran yang tinggi membuat arus saluran kecil (I = P / V), sehingga rugi I² R kecil. Rugi sebanding I², jadi sebanding 1/V²: tegangan dua kali membuat rugi seperempatnya. Karena itu listrik dinaikkan tegangannya dengan trafo penaik sebelum dikirim jauh, lalu diturunkan lagi dengan trafo penurun di dekat pemakai.',
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
