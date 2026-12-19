// Menengah level: a real transformer with an efficiency eta. The primary voltage is fixed at 220 V (RMS); the learner picks the
// turns ratio Ns/Np, the output power and eta. Vs = Vp Ns / Np, the input power is Pout / eta and the difference becomes heat.
// The currents follow from I = P / V on each side. Static scene: it redraws when a slider changes.
import { formatNumber } from '../../../core/format';
import { inputPower, secondaryVoltage, transformerLoss } from '../../../core/physics/transformer';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS, addText, createBar, setRich, createTransformer, drawSecondaryWires, drawSource, mountSvg, prefixed, withPrefix,
} from './view';

export const PRIMARY_VOLTAGE = 220; // V (RMS), fixed at this level
const PRIMARY_TURNS = 1000; // reference turns used to express the ratio as Np and Ns

export interface RealValues {
  /** Ns / Np, passed as a string by the choice slider, e.g. '0.1'. */
  ratio: string | number;
  /** W */
  power: number;
  /** percent */
  efficiency: number;
}

/** Pure physics for this scene: volts, amperes, watts. */
export function computeReal({ ratio, power, efficiency }: RealValues) {
  const r = Number(ratio);
  const eta = efficiency / 100;
  const vs = secondaryVoltage(PRIMARY_VOLTAGE, PRIMARY_TURNS, PRIMARY_TURNS * r);
  const powerIn = inputPower(power, eta);
  const loss = transformerLoss(power, eta);
  return { r, vs, powerIn, loss, is: power / vs, ip: powerIn / PRIMARY_VOLTAGE };
}

/** Indonesian decimal text of a ratio, e.g. 0.1 -> "0,1". */
const ratioText = (r: number) => formatNumber(r, 1);
const watts = (w: number) => formatNumber(w, 1);

const SOURCE_X = 62;
const LOAD_X = 338;
const MID_Y = 125;
const BAR_X = 10;
const PX_PER_W = 1.3; // bar scale: the largest input power, 200 W / 0.70 = 285.7 W, is 371 px wide
const MAX_LOSS = 200 / 0.7 - 200; // W, largest loss of the sliders (shown fully opaque)

export function createScene(host: HTMLElement): Scene<RealValues> {
  const { root, svg } = mountSvg(host, 'Transformator nyata: daya masuk terbagi menjadi daya ke beban dan panas');
  addText(svg, 'tf-strong', 8, 14, 'Transformator nyata: sebagian daya menjadi panas');
  const drawing = createTransformer(svg);
  drawSource(svg, SOURCE_X, MID_Y);
  drawSecondaryWires(svg, LOAD_X, MID_Y - 17, MID_Y + 17);
  svg.append(svgEl('rect', { class: 'tf-box', x: LOAD_X - 22, y: MID_Y - 17, width: 44, height: 34, rx: 3 }));
  addText(svg, 'tf-text', LOAD_X, MID_Y + 4, 'beban', 'middle');

  // heat inside the core window
  const heat = svgEl('g');
  for (const dx of [-16, 0, 16]) {
    const x = 200 + dx;
    heat.append(svgEl('path', {
      d: `M${x},128 c-5,-6 5,-10 0,-16 s5,-10 0,-16`,
      fill: 'none',
      stroke: COLORS.loss,
      'stroke-width': 2,
      'stroke-linecap': 'round',
    }));
  }
  svg.append(heat);
  addText(svg, 'tf-muted', 200, 146, 'panas', 'middle');
  const heatValue = addText(svg, 'tf-text', 200, 160, '', 'middle');

  const ratioLabel = addText(svg, 'tf-text', 200, 36, '', 'middle');
  addText(svg, 'tf-strong', SOURCE_X, 192, `V_p = ${PRIMARY_VOLTAGE} V`, 'middle');
  const ipLabel = addText(svg, 'tf-text', SOURCE_X, 206, '', 'middle');
  const vsLabel = addText(svg, 'tf-strong', LOAD_X, 192, '', 'middle');
  const isLabel = addText(svg, 'tf-text', LOAD_X, 206, '', 'middle');

  const inText = addText(svg, 'tf-text', BAR_X, 234);
  const outBar = createBar(svg, BAR_X, 239, 12, COLORS.ok);
  const lossBar = createBar(svg, BAR_X, 239, 12, COLORS.loss);
  const outText = addText(svg, 'tf-text', BAR_X, 266);
  const lossText = addText(svg, 'tf-text', 390, 266, '', 'end');
  const etaText = addText(svg, 'tf-muted', BAR_X, 284);
  outText.setAttribute('fill', COLORS.ok);
  lossText.setAttribute('fill', COLORS.loss);

  let readout: Readout;

  function update(values: RealValues): Readout {
    const { power, efficiency } = values;
    const { r, vs, powerIn, loss, is, ip } = computeReal(values);
    drawing.setLoops(r < 1 ? 10 : Math.round(10 / r), r < 1 ? Math.round(10 * r) : 10);

    setRich(ratioLabel, `N_s / N_p = ${ratioText(r)} (${r < 1 ? 'penurun tegangan' : 'penaik tegangan'})`);
    setRich(ipLabel, `I_p = ${prefixed(ip, 'A')}`);
    setRich(vsLabel, `V_s = ${formatNumber(vs, 1)} V`);
    setRich(isLabel, `I_s = ${prefixed(is, 'A')}`);
    heat.setAttribute('opacity', (loss > 0 ? 0.25 + 0.75 * Math.min(1, loss / MAX_LOSS) : 0).toFixed(2));
    setRich(heatValue, `${watts(loss)} W`);

    setRich(inText, `Daya masuk P_p = P_s / η = ${watts(power)} / ${formatNumber(efficiency / 100, 2)} = ${watts(powerIn)} W`);
    outBar.setAttribute('width', (power * PX_PER_W).toFixed(1));
    lossBar.setAttribute('x', (BAR_X + power * PX_PER_W).toFixed(1));
    lossBar.setAttribute('width', (loss * PX_PER_W).toFixed(1));
    setRich(outText, `ke beban ${watts(power)} W`);
    setRich(lossText, `panas ${watts(loss)} W`);
    setRich(etaText, `Efisiensi η = P_s / P_p = ${formatNumber(efficiency, 0)} %`);

    const ipP = withPrefix(ip, 'A');
    const isP = withPrefix(is, 'A');
    readout = {
      formulaHtml:
        `V<sub>s</sub> = V<sub>p</sub> × (N<sub>s</sub> / N<sub>p</sub>) = ${PRIMARY_VOLTAGE} × ${ratioText(r)} = <b>${formatNumber(vs, 1)}</b> V<br>` +
        `P<sub>p</sub> = P<sub>s</sub> / η = ${watts(power)} / ${formatNumber(efficiency / 100, 2)} = <b>${watts(powerIn)}</b> W<br>` +
        `P<sub>panas</sub> = P<sub>p</sub> − P<sub>s</sub> = ${watts(powerIn)} − ${watts(power)} = <b>${watts(loss)}</b> W<br>` +
        `I<sub>s</sub> = P<sub>s</sub> / V<sub>s</sub> = <b>${isP.value} ${isP.unit}</b>, I<sub>p</sub> = P<sub>p</sub> / V<sub>p</sub> = <b>${ipP.value} ${ipP.unit}</b>`,
      items: [
        { label: 'Tegangan primer (Vₚ, tetap)', value: PRIMARY_VOLTAGE, unit: 'V' },
        { label: 'Rasio lilitan (Nₛ / Nₚ)', value: ratioText(r) },
        { label: 'Tegangan sekunder (Vₛ)', value: formatNumber(vs, 1), unit: 'V' },
        { label: 'Daya keluar (Pₛ)', value: watts(power), unit: 'W' },
        { label: 'Daya masuk (Pₚ = Pₛ / η)', value: watts(powerIn), unit: 'W' },
        { label: 'Daya hilang sebagai panas (Pₚ − Pₛ)', value: watts(loss), unit: 'W' },
        { label: 'Arus sekunder (Iₛ = Pₛ / Vₛ)', ...isP },
        { label: 'Arus primer (Iₚ = Pₚ / Vₚ)', ...ipP },
      ],
      note:
        efficiency >= 100
          ? 'Efisiensi 100 % adalah trafo ideal: tidak ada panas, daya masuk sama dengan daya keluar. Trafo sungguhan selalu kehilangan sebagian daya, jadi efisiensinya di bawah 100 %.'
          : 'Daya keluar tidak pernah lebih besar dari daya masuk. Selisihnya menjadi panas di kumparan dan inti trafo. Karena itu daya masuk Pₛ / η selalu lebih besar dari Pₛ, dan arus primer sedikit lebih besar dibanding trafo ideal.',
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
