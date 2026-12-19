// Menengah level: a series RL circuit whose switch is closed at t = 0. The learner picks the moment t in units of the time
// constant; the screen plots I(t) = (V/R)(1 - e^(-t/tau)) and V_L(t) = V e^(-t/tau) over 0..5 tau with a marker at the chosen t
// and marks 63.2 % of the final current at t = tau. All values come from core/physics/inductor.ts (closed formulas).
import { formatFixed, formatNumber } from '../../../core/format';
import { inductorEnergy, inductorVoltageRise, riseCurrent, timeConstant, timeToFraction } from '../../../core/physics/inductor';
import { subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { BAT, COLORS, addText, axisNum, createGraph, drawBattery, drawCoilVertical, drawResistor, drawWire, eng, engScale, engText, mountSvg, sample } from './view';

export interface RlValues {
  voltage: number; // V
  resistance: number; // ohm
  inductance: number; // mH
  time: number; // in time constants
}

const SPAN_TAUS = 5;
const MARKERS = [1, 2, 3, 4, 5];
const LABELLED = [1, 3, 5];
const ONE_TAU_FRACTION = 1 - Math.exp(-1); // 63.2 %

// circuit geometry
const LEFT_X = 54;
const COIL_X = 326;
const TOP_Y = 40;
const BOTTOM_Y = 100;
const MID_Y = 70;
const COIL: [number, number] = [48, 92];
const SWITCH: [number, number] = [80, 106];
const RESISTOR: [number, number] = [140, 230];

const GRAPH_X = 52;
const GRAPH_WIDTH = 326;
const AMP_GRAPH = { x: GRAPH_X, y: 138, width: GRAPH_WIDTH, height: 44 };
const VOLT_GRAPH = { x: GRAPH_X, y: 208, width: GRAPH_WIDTH, height: 44 };

export function createScene(host: HTMLElement): Scene<RlValues> {
  const { root, svg } = mountSvg(host, 'Rangkaian RL seri dengan baterai, saklar, resistor, dan induktor, serta grafik arus dan tegangan induktor terhadap waktu');

  // circuit (static)
  const circuit = svgEl('g');
  svg.append(circuit);
  drawWire(circuit, [[LEFT_X, MID_Y - BAT], [LEFT_X, TOP_Y], [SWITCH[0], TOP_Y]]);
  drawWire(circuit, [[SWITCH[1], TOP_Y], [RESISTOR[0], TOP_Y]]);
  drawWire(circuit, [[RESISTOR[1], TOP_Y], [COIL_X, TOP_Y], [COIL_X, COIL[0]]]);
  drawWire(circuit, [[COIL_X, COIL[1]], [COIL_X, BOTTOM_Y], [LEFT_X, BOTTOM_Y], [LEFT_X, MID_Y + BAT]]);
  drawBattery(circuit, LEFT_X, MID_Y);
  drawResistor(circuit, [RESISTOR[0], TOP_Y], [RESISTOR[1], TOP_Y]);
  drawCoilVertical(circuit, COIL_X, COIL[0], COIL[1]);
  circuit.append(
    svgEl('line', { class: 'in-switch', x1: SWITCH[0], y1: TOP_Y, x2: SWITCH[1], y2: TOP_Y }),
    svgEl('circle', { class: 'in-pivot', cx: SWITCH[0], cy: TOP_Y, r: 3.4 }),
    svgEl('circle', { class: 'in-pivot', cx: SWITCH[1], cy: TOP_Y, r: 3.4 }),
  );
  addText(svg, 'in-muted', (SWITCH[0] + SWITCH[1]) / 2, TOP_Y + 15, 'saklar', 'middle');
  addText(svg, 'in-muted', 10, 14, 'Saklar ditutup pada t = 0.');
  const batteryLabel = addText(svg, 'in-strong', LEFT_X - 20, MID_Y + 4, '', 'end');
  const resistorLabel = addText(svg, 'in-text', (RESISTOR[0] + RESISTOR[1]) / 2, TOP_Y - 13, '', 'middle');
  const coilLabel = addText(svg, 'in-text', COIL_X - 10, MID_Y + 4, '', 'end');
  const currentLabel = addText(svg, 'in-strong', (LEFT_X + COIL_X) / 2, BOTTOM_Y + 16, '', 'middle');
  const timeLabel = addText(svg, 'in-strong', 392, 14, '', 'end');

  // graphs: I(t) on top, V_L(t) below, both over 0..5 tau
  const ampTitle = svgEl('text', { class: 'in-strong', x: AMP_GRAPH.x + AMP_GRAPH.width, y: AMP_GRAPH.y - 6, 'text-anchor': 'end' });
  const voltTitle = subLabel('V', 'L', { class: 'in-strong', x: VOLT_GRAPH.x + VOLT_GRAPH.width, y: VOLT_GRAPH.y - 6, 'text-anchor': 'end' }, '\u00a0(V)');
  const guides = svgEl('g');
  svg.append(guides);
  const ampGraph = createGraph(svg, AMP_GRAPH, COLORS.current, ampTitle);
  const voltGraph = createGraph(svg, VOLT_GRAPH, COLORS.voltage, voltTitle);
  for (const k of MARKERS) {
    const x = ampGraph.px(k / SPAN_TAUS);
    guides.append(svgEl('line', { class: 'in-guide', x1: x, x2: x, y1: AMP_GRAPH.y, y2: VOLT_GRAPH.y + VOLT_GRAPH.height }));
  }
  // 63.2 % of the final current, reached at t = tau
  guides.append(svgEl('line', { class: 'in-guide', x1: GRAPH_X, x2: ampGraph.px(1 / SPAN_TAUS), y1: 0, y2: 0, stroke: COLORS.current }));
  const level63Line = guides.lastElementChild as SVGLineElement;
  const label63 = addText(svg, 'in-muted', GRAPH_X + 4, 0, '63,2 %');
  const markerLabels = LABELLED.map((k) => addText(svg, 'in-muted', ampGraph.px(k / SPAN_TAUS), VOLT_GRAPH.y + VOLT_GRAPH.height + 13, '', k === SPAN_TAUS ? 'end' : 'middle'));
  addText(svg, 'in-muted', GRAPH_X, VOLT_GRAPH.y + VOLT_GRAPH.height + 13, '0', 'middle');
  addText(svg, 'in-muted', 200, 290, 'Garis tegak tebal: saat t yang dipilih. Garis kuning putus-putus: 63,2 % I akhir.', 'middle');
  const nowLine = svgEl('line', { class: 'in-now', y1: AMP_GRAPH.y, y2: VOLT_GRAPH.y + VOLT_GRAPH.height });
  svg.insertBefore(nowLine, guides.nextSibling);

  let readout: Readout;

  return {
    update(values: RlValues) {
      const v = values.voltage;
      const r = values.resistance;
      const l = values.inductance / 1000; // H
      const k = values.time;
      const tau = timeConstant(l, r);
      const t = k * tau;
      const finalCurrent = v / r;
      const i = riseCurrent(v, r, l, t);
      const vl = inductorVoltageRise(v, r, l, t);
      const energy = inductorEnergy(l, i);
      const t50 = timeToFraction(0.5, l, r);
      const t63 = timeToFraction(ONE_TAU_FRACTION, l, r);
      const t99 = timeToFraction(0.99, l, r);

      // labels
      batteryLabel.textContent = `${formatNumber(v, 0)} V`;
      resistorLabel.textContent = `R = ${formatNumber(r, 0)} Ω`;
      coilLabel.textContent = `L = ${engText(l, 'H')}`;
      currentLabel.textContent = `I = ${engText(i, 'A')}`;
      timeLabel.textContent = `t = ${engText(t, 's')} (${formatFixed(k, 1)}τ)`;

      // graphs
      const ampScale = engScale(finalCurrent);
      ampTitle.textContent = `I (${ampScale.prefix}A)`;
      ampGraph.setScale(finalCurrent, ['0', axisNum(finalCurrent / 2 / ampScale.factor), axisNum(finalCurrent / ampScale.factor)]);
      voltGraph.setScale(v, ['0', axisNum(v / 2), axisNum(v)]);
      ampGraph.setCurve(sample((u) => riseCurrent(v, r, l, u * SPAN_TAUS * tau)));
      voltGraph.setCurve(sample((u) => inductorVoltageRise(v, r, l, u * SPAN_TAUS * tau)));
      const u = k / SPAN_TAUS;
      ampGraph.setDot(u, i);
      voltGraph.setDot(u, vl);
      const y63 = ampGraph.py(ONE_TAU_FRACTION * finalCurrent);
      level63Line.setAttribute('y1', y63.toFixed(1));
      level63Line.setAttribute('y2', y63.toFixed(1));
      label63.setAttribute('y', (y63 - 3).toFixed(1));
      const x = ampGraph.px(u);
      nowLine.setAttribute('x1', x.toFixed(1));
      nowLine.setAttribute('x2', x.toFixed(1));
      LABELLED.forEach((m, idx) => {
        markerLabels[idx].textContent = m === 3 ? '3τ' : `${m}τ = ${engText(m * tau, 's')}`;
      });

      readout = {
        formulaHtml:
          `I(t) = (V / R)(1 − e<sup>−t/τ</sup>), V<sub>L</sub>(t) = V e<sup>−t/τ</sup>, τ = L / R<br>` +
          `τ = ${engText(l, 'H')} / ${formatNumber(r, 0)} Ω = <b>${engText(tau, 's')}</b>, ` +
          `I = ${engText(finalCurrent, 'A')} × (1 − e<sup>−${formatFixed(k, 1)}</sup>) = <b>${engText(i, 'A')}</b>, ` +
          `V<sub>L</sub> = ${formatNumber(v, 0)} V × e<sup>−${formatFixed(k, 1)}</sup> = <b>${engText(vl, 'V')}</b>`,
        items: [
          { label: 'Konstanta waktu (τ = L / R)', ...eng(tau, 's') },
          { label: 'Waktu (t)', ...eng(t, 's') },
          { label: 'Waktu dalam τ (t / τ)', value: formatFixed(k, 1), unit: 'τ' },
          { label: 'Arus (I)', ...eng(i, 'A') },
          { label: 'Arus akhir (V / R)', ...eng(finalCurrent, 'A') },
          { label: 'Sudah tercapai (I / I akhir)', value: formatFixed((100 * i) / finalCurrent, 1), unit: '%' },
          { label: 'Tegangan di induktor', ...eng(vl, 'V') },
          { label: 'Tegangan resistor (I R)', ...eng(i * r, 'V') },
          { label: 'Energi di induktor sekarang (½ L I²)', ...eng(energy, 'J') },
          { label: 'Energi di induktor pada arus akhir', ...eng(inductorEnergy(l, finalCurrent), 'J') },
          { label: 'Waktu sampai 50 % I akhir', ...eng(t50, 's') },
          { label: 'Waktu sampai 63,2 % I akhir (= τ)', ...eng(t63, 's') },
          { label: 'Waktu sampai 99 % I akhir', ...eng(t99, 's') },
        ],
        note:
          'Saat saklar baru ditutup, arus masih 0 dan seluruh tegangan baterai berada di induktor: induktor melawan perubahan arus. Arus lalu naik secara eksponensial menuju V / R, dan tegangan induktor turun menuju 0. Pada setiap saat tegangan baterai sama dengan I R ditambah tegangan di induktor. Kumparan dan baterai dianggap ideal (hambatan kawat kumparan sudah termasuk dalam R).',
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
