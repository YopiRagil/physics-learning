// Menengah level: a series RL circuit whose switch is closed at t = 0. The learner picks the moment t in units of the time
// constant; the screen plots I(t) = (V/R)(1 - e^(-t/tau)) and V_L(t) = V e^(-t/tau) over 0..5 tau with a marker at the chosen t
// and marks 63.2 % of the final current at t = tau. All values come from core/physics/inductor.ts (closed formulas).
import { formatFixed, formatNumber } from '../../../core/format';
import { inductorEnergy, inductorVoltageRise, riseCurrent, timeConstant, timeToFraction } from '../../../core/physics/inductor';
import { createPicture3d } from '../../../core/picture3d';
import { subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { battery, board, coil, drum, lever, wire } from './solids';
import { COLORS, addText, axisNum, createGraph, eng, engScale, engText, mountSvg, sample } from './view';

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

// circuit on a board, px in world coordinates: every part sits in the back wire, the front wire leads back to the battery
const BOARD = { half: 174, deep: 92 };
const LEFT_X = -146;
const RIGHT_X = 156;
const BACK_Z = -32;
const FRONT_Z = 32;
const WIRE_Y = 5;
const BATTERY_HEIGHT = 38;
const PART_Y = 12; // axis of the coil and the resistor
const SWITCH: [number, number] = [-112, -78];
const RESISTOR: [number, number] = [-46, 24];
const COIL: [number, number] = [62, 132];

const GRAPH_X = 52;
const GRAPH_WIDTH = 326;
const AMP_GRAPH = { x: GRAPH_X, y: 138, width: GRAPH_WIDTH, height: 44 };
const VOLT_GRAPH = { x: GRAPH_X, y: 208, width: GRAPH_WIDTH, height: 44 };

export function createScene(host: HTMLElement): Scene<RlValues> {
  const { root, svg } = mountSvg(host, 'Rangkaian RL seri dengan baterai, saklar, resistor, dan induktor, serta grafik arus dan tegangan induktor terhadap waktu');

  const picture = createPicture3d(svg, { cx: 200, cy: 78, scale: 1, yaw: 0.05, pitch: 0.55 }, (view) => {
    board(view, BOARD.half, BOARD.deep);
    const poles = battery(view, [LEFT_X, 0, 0], BATTERY_HEIGHT, 13);
    wire(view, [poles.plus, [LEFT_X, BATTERY_HEIGHT, BACK_Z], [LEFT_X, WIRE_Y, BACK_Z], [SWITCH[0], WIRE_Y, BACK_Z]]);
    lever(view, SWITCH[0], SWITCH[1], WIRE_Y, BACK_Z);
    wire(view, [[SWITCH[1], WIRE_Y, BACK_Z], [RESISTOR[0] - 8, WIRE_Y, BACK_Z], [RESISTOR[0], PART_Y, BACK_Z]]);
    drum(view, [RESISTOR[0], PART_Y, BACK_Z], [RESISTOR[1], PART_Y, BACK_Z], 9, '#fb923c');
    const [first, last] = coil(view, [COIL[0], PART_Y, BACK_Z], [COIL[1], PART_Y, BACK_Z], 11, 9, COLORS.coil);
    wire(view, [[RESISTOR[1], PART_Y, BACK_Z], [RESISTOR[1] + 8, WIRE_Y, BACK_Z], [COIL[0] - 8, WIRE_Y, BACK_Z], first]);
    wire(view, [last, [COIL[1] + 8, WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, FRONT_Z], [LEFT_X, WIRE_Y, FRONT_Z], [LEFT_X, WIRE_Y, 12]]);
    view.label([LEFT_X, 24, 0], 'in-strong', '+', { dx: 20, dy: 2, fill: COLORS.plus });
    view.label([LEFT_X, 4, 0], 'in-strong', '−', { dx: 20, dy: 6, fill: COLORS.minus });
    view.label([LEFT_X, 12, 0], 'in-strong', `${formatNumber(current.voltage, 0)} V`, { dx: -17, dy: 4, anchor: 'end' });
    view.label([(SWITCH[0] + SWITCH[1]) / 2, 12, BACK_Z], 'in-muted', 'saklar', { dy: -9 });
    view.label([(RESISTOR[0] + RESISTOR[1]) / 2, 23, BACK_Z], 'in-text', `R = ${formatNumber(current.resistance, 0)} Ω`, { dy: -7 });
    view.label([(COIL[0] + COIL[1]) / 2, 0, 6], 'in-text', `L = ${engText(current.inductance / 1000, 'H')}`, { dy: 4 });
    // conventional current: out of the + pole, through the parts, back along the front wire
    if (current.time > 0) {
      view.arrow([34, WIRE_Y + 3, FRONT_Z], [-2, WIRE_Y + 3, FRONT_Z], COLORS.current, 4, { bias: 50 });
      view.label([42, WIRE_Y, FRONT_Z], 'in-strong', 'I', { dy: 2, fill: COLORS.current });
    }
  }, 'in-halo', { yaw: 0.1, pitch: [0.35, 0.62] });

  addText(svg, 'in-muted', 10, 14, 'Saklar ditutup pada t = 0.');
  const currentLabel = addText(svg, 'in-strong', 200, 122, '', 'middle');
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
  addText(svg, 'in-muted', 200, 290, 'Garis tegak utuh: saat t yang dipilih. Garis kuning putus-putus: 63,2 % I akhir.', 'middle');
  const nowLine = svgEl('line', { class: 'in-now', y1: AMP_GRAPH.y, y2: VOLT_GRAPH.y + VOLT_GRAPH.height });
  svg.insertBefore(nowLine, guides.nextSibling);

  let readout: Readout;
  let current: RlValues;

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

      // picture and labels
      current = values;
      picture.redraw();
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
    reset() {
      picture.resetView();
      if (current) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
