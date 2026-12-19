// Lanjut level: a current I through an inductor is brought to zero in an interval dt when the switch opens. The model is the
// ideal linear fall (constant dI/dt), so the emf is a flat pulse of size L I / dt during dt; a real switch arcs and the current
// does not fall in a straight line, and the screen says so. Energy (1/2) L I^2 and the average power (energy / dt) come from
// core/physics/inductor.ts.
import { formatFixed } from '../../../core/format';
import { inductorEnergy, interruptionEmf } from '../../../core/physics/inductor';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { BAT, COLORS, addText, axisNum, createGraph, drawBattery, drawCoilHorizontal, drawResistor, drawWire, eng, engScale, engText, mountSvg } from './view';

export interface InterruptValues {
  inductance: number; // mH
  current: number; // A
  interval: string; // seconds as text: '0.00001' | '0.0001' | '0.001' | '0.01'
}

// circuit geometry
const LEFT_X = 54;
const RIGHT_X = 340;
const TOP_Y = 44;
const BOTTOM_Y = 100;
const MID_Y = 72;
const RESISTOR: [number, number] = [92, 140];
const COIL: [number, number] = [170, 242];
const SWITCH: [number, number] = [282, 310];

const GRAPH_X = 52;
const GRAPH_WIDTH = 326;
const AMP_GRAPH = { x: GRAPH_X, y: 134, width: GRAPH_WIDTH, height: 42 };
const EMF_GRAPH = { x: GRAPH_X, y: 202, width: GRAPH_WIDTH, height: 42 };
/** The time axis runs from -dt to 2 dt: the switch starts opening at u = 1/3 and the current is zero at u = 2/3. */
const START_U = 1 / 3;
const END_U = 2 / 3;

export function createScene(host: HTMLElement): Scene<InterruptValues> {
  const { root, svg } = mountSvg(host, 'Arus melalui induktor diputus oleh saklar, grafik arus yang turun ke nol dan GGL rata-rata yang muncul');

  // circuit (static): battery, resistor, coil, opening switch
  const circuit = svgEl('g');
  svg.append(circuit);
  drawWire(circuit, [[LEFT_X, MID_Y - BAT], [LEFT_X, TOP_Y], [RESISTOR[0], TOP_Y]]);
  drawWire(circuit, [[RESISTOR[1], TOP_Y], [COIL[0], TOP_Y]]);
  drawWire(circuit, [[COIL[1], TOP_Y], [SWITCH[0], TOP_Y]]);
  drawWire(circuit, [[SWITCH[1], TOP_Y], [RIGHT_X, TOP_Y], [RIGHT_X, BOTTOM_Y], [LEFT_X, BOTTOM_Y], [LEFT_X, MID_Y + BAT]]);
  drawBattery(circuit, LEFT_X, MID_Y);
  drawResistor(circuit, [RESISTOR[0], TOP_Y], [RESISTOR[1], TOP_Y], 6, 4, 6);
  drawCoilHorizontal(circuit, COIL[0], COIL[1], TOP_Y);
  circuit.append(
    svgEl('line', { class: 'in-switch', x1: SWITCH[0], y1: TOP_Y, x2: SWITCH[1] - 3, y2: TOP_Y - 15 }),
    svgEl('circle', { class: 'in-pivot', cx: SWITCH[0], cy: TOP_Y, r: 3.4 }),
    svgEl('circle', { class: 'in-pivot', cx: SWITCH[1], cy: TOP_Y, r: 3.4 }),
  );
  addText(svg, 'in-muted', 10, 14, 'Saklar dibuka: arus turun ke nol dalam Δt (model linear ideal).');
  addText(svg, 'in-muted', (SWITCH[0] + SWITCH[1]) / 2, TOP_Y + 15, 'saklar', 'middle');
  const coilLabel = addText(svg, 'in-text', (COIL[0] + COIL[1]) / 2, TOP_Y - 16, '', 'middle');
  const emfLabel = addText(svg, 'in-big', (LEFT_X + RIGHT_X) / 2 + 10, MID_Y + 6, '', 'middle');
  const currentLabel = addText(svg, 'in-text', (LEFT_X + RIGHT_X) / 2, BOTTOM_Y + 15, '', 'middle');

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

  return {
    update(values: InterruptValues) {
      const l = values.inductance / 1000; // H
      const i = values.current;
      const dt = Number(values.interval);
      const emf = interruptionEmf(l, i, dt);
      const energy = inductorEnergy(l, i);
      const power = energy / dt;
      const rate = i / dt;

      coilLabel.textContent = `L = ${engText(l, 'H')}`;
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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
