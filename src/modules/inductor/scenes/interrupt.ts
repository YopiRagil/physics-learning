// Lanjut level: a current I through an inductor is brought to zero in an interval dt when the switch opens. The model is the
// ideal linear fall (constant dI/dt), so the emf is a flat pulse of size L I / dt during dt; a real switch arcs and the current
// does not fall in a straight line, and the screen says so. Energy (1/2) L I^2 and the average power (energy / dt) come from
// core/physics/inductor.ts.
import { formatFixed } from '../../../core/format';
import { inductorEnergy, interruptionEmf } from '../../../core/physics/inductor';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { battery, board, coil, drum, lever, wire } from './solids';
import { COLORS, addText, axisNum, createGraph, eng, engScale, engText, mountSvg } from './view';

export interface InterruptValues {
  inductance: number; // mH
  current: number; // A
  interval: string; // seconds as text: '0.00001' | '0.0001' | '0.001' | '0.01'
}

// circuit on a board, px in world coordinates: every part sits in the back wire, the front wire leads back to the battery
const BOARD = { half: 174, deep: 92 };
const LEFT_X = -146;
const RIGHT_X = 156;
const BACK_Z = -32;
const FRONT_Z = 32;
const WIRE_Y = 5;
const BATTERY_HEIGHT = 38;
const PART_Y = 12; // axis of the coil and the resistor
const RESISTOR: [number, number] = [-112, -60];
const COIL: [number, number] = [-22, 58];
const SWITCH: [number, number] = [92, 130];

const GRAPH_X = 52;
const GRAPH_WIDTH = 326;
const AMP_GRAPH = { x: GRAPH_X, y: 134, width: GRAPH_WIDTH, height: 42 };
const EMF_GRAPH = { x: GRAPH_X, y: 202, width: GRAPH_WIDTH, height: 42 };
/** The time axis runs from -dt to 2 dt: the switch starts opening at u = 1/3 and the current is zero at u = 2/3. */
const START_U = 1 / 3;
const END_U = 2 / 3;

export function createScene(host: HTMLElement): Scene<InterruptValues> {
  const { root, svg } = mountSvg(host, 'Arus melalui induktor diputus oleh saklar, grafik arus yang turun ke nol dan GGL rata-rata yang muncul');

  const picture = createPicture3d(svg, { cx: 200, cy: 75, scale: 1, yaw: 0.05, pitch: 0.55 }, (view) => {
    board(view, BOARD.half, BOARD.deep);
    const poles = battery(view, [LEFT_X, 0, 0], BATTERY_HEIGHT, 13);
    wire(view, [poles.plus, [LEFT_X, BATTERY_HEIGHT, BACK_Z], [LEFT_X, WIRE_Y, BACK_Z], [RESISTOR[0] - 8, WIRE_Y, BACK_Z], [RESISTOR[0], PART_Y, BACK_Z]]);
    drum(view, [RESISTOR[0], PART_Y, BACK_Z], [RESISTOR[1], PART_Y, BACK_Z], 9, '#fb923c');
    const [first, last] = coil(view, [COIL[0], PART_Y, BACK_Z], [COIL[1], PART_Y, BACK_Z], 11, 10, COLORS.coil);
    wire(view, [[RESISTOR[1], PART_Y, BACK_Z], [RESISTOR[1] + 8, WIRE_Y, BACK_Z], [COIL[0] - 8, WIRE_Y, BACK_Z], first]);
    wire(view, [last, [COIL[1] + 8, WIRE_Y, BACK_Z], [SWITCH[0], WIRE_Y, BACK_Z]]);
    lever(view, SWITCH[0], SWITCH[1], WIRE_Y, BACK_Z, 0.75);
    wire(view, [[SWITCH[1], WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, FRONT_Z], [LEFT_X, WIRE_Y, FRONT_Z], [LEFT_X, WIRE_Y, 12]]);
    view.label([LEFT_X, 24, 0], 'in-strong', '+', { dx: 20, dy: 2, fill: COLORS.plus });
    view.label([LEFT_X, 4, 0], 'in-strong', '−', { dx: 20, dy: 6, fill: COLORS.minus });
    view.label([(SWITCH[0] + SWITCH[1]) / 2, 0, BACK_Z], 'in-muted', 'saklar', { dy: 16 });
    view.label([(COIL[0] + COIL[1]) / 2, 25, BACK_Z], 'in-text', `L = ${engText(current.inductance / 1000, 'H')}`, { dy: -7 });
  }, 'in-halo', { yaw: 0.07, pitch: [0.35, 0.6] });

  addText(svg, 'in-muted', 10, 14, 'Saklar dibuka: arus turun ke nol dalam Δt (model linear ideal).');
  const emfLabel = addText(svg, 'in-big', 206, 84, '', 'middle');
  const currentLabel = addText(svg, 'in-text', 200, 119, '', 'middle');

  // graphs: I(t) on top, average emf below; time from -dt to 2 dt
  const ampTitle = svgEl('text', { class: 'in-strong', x: AMP_GRAPH.x + AMP_GRAPH.width, y: AMP_GRAPH.y - 6, 'text-anchor': 'end' }, 'I (A)');
  const emfTitle = svgEl('text', { class: 'in-strong', x: EMF_GRAPH.x + EMF_GRAPH.width, y: EMF_GRAPH.y - 6, 'text-anchor': 'end' });
  const guides = svgEl('g');
  svg.append(guides);
  const ampGraph = createGraph(svg, AMP_GRAPH, COLORS.current, ampTitle);
  const emfGraph = createGraph(svg, EMF_GRAPH, COLORS.emf, emfTitle);
  ampGraph.setDot(null, 0);
  emfGraph.setDot(null, 0);
  for (const u of [START_U, END_U]) {
    const x = ampGraph.px(u);
    guides.append(svgEl('line', { class: 'in-guide', x1: x, x2: x, y1: AMP_GRAPH.y, y2: EMF_GRAPH.y + EMF_GRAPH.height }));
  }
  const axisY = EMF_GRAPH.y + EMF_GRAPH.height + 13;
  addText(svg, 'in-muted', ampGraph.px(START_U), axisY, 't = 0', 'middle');
  const endLabel = addText(svg, 'in-muted', ampGraph.px(END_U), axisY, '', 'middle');
  addText(svg, 'in-muted', 200, 276, 'Penyederhanaan: saklar nyata menimbulkan busur (percikan),', 'middle');
  addText(svg, 'in-muted', 200, 290, 'sehingga arus tidak turun lurus dan GGL tidak tetap.', 'middle');

  let readout: Readout;
  let current: InterruptValues;

  return {
    update(values: InterruptValues) {
      const l = values.inductance / 1000; // H
      const i = values.current;
      const dt = Number(values.interval);
      const emf = interruptionEmf(l, i, dt);
      const energy = inductorEnergy(l, i);
      const power = energy / dt;
      const rate = i / dt;

      current = values;
      picture.redraw();
      emfLabel.textContent = `ε rata-rata = ${engText(emf, 'V')}`;
      currentLabel.textContent = `sebelum dibuka: I = ${engText(i, 'A')}`;
      endLabel.textContent = `t = Δt = ${engText(dt, 's')}`;

      ampGraph.setScale(i, ['0', axisNum(i / 2), axisNum(i)]);
      ampGraph.setCurve([[0, i], [START_U, i], [END_U, 0], [1, 0]]);
      const emfScale = engScale(emf);
      emfTitle.textContent = `ε (${emfScale.prefix}V)`;
      emfGraph.setScale(emf, ['0', axisNum(emf / 2 / emfScale.factor), axisNum(emf / emfScale.factor)]);
      emfGraph.setCurve([[0, 0], [START_U, 0], [START_U, emf], [END_U, emf], [END_U, 0], [1, 0]]);

      readout = {
        formulaHtml:
          `ε<sub>rata-rata</sub> = L ΔI / Δt = ${engText(l, 'H')} × ${formatFixed(i, 1)} A / ${engText(dt, 's')} = <b>${engText(emf, 'V')}</b><br>` +
          `W = ½ L I² = <b>${engText(energy, 'J')}</b>, P<sub>rata-rata</sub> = W / Δt = <b>${engText(power, 'W')}</b>`,
        items: [
          { label: 'Induktansi (L)', ...eng(l, 'H') },
          { label: 'Arus sebelum diputus (I)', ...eng(i, 'A') },
          { label: 'Selang pemutusan (Δt)', ...eng(dt, 's') },
          { label: 'Laju perubahan arus (I / Δt)', ...eng(rate, 'A/s') },
          { label: 'GGL rata-rata (L I / Δt)', ...eng(emf, 'V') },
          { label: 'Energi yang tersimpan (½ L I²)', ...eng(energy, 'J') },
          { label: 'Daya rata-rata pelepasan energi (W / Δt)', ...eng(power, 'W') },
        ],
        note:
          'Induktor melawan perubahan arus. Makin cepat arus diputus (Δt kecil), makin besar GGL yang muncul, sedangkan energi ½ L I² yang harus dilepas tetap sama. Penurunan arus dibuat linear (laju tetap) supaya L I / Δt mudah dilihat; pada saklar nyata timbul busur atau percikan, arus tidak turun lurus, dan GGL sesaat bisa berbeda dari rata-ratanya.',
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
