// Dasar level: an ideal transformer feeds a resistor. Vs = Vp Ns / Np, the load current Is = Vs / R, and the primary current
// Ip = Is Ns / Np, so the input power Vp Ip equals the output power Vs Is. Static scene: it redraws when a slider changes.
// One drawn turn stands for 100 real turns. Values are RMS.
import { loadCurrent, primaryCurrent, secondaryVoltage } from '../../../core/physics/transformer';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS, CORE, addText, createBar, setRich, createTransformer, drawResistor, drawSecondaryWires, drawSource, mountSvg, prefixed, sig4, withPrefix,
} from './view';

export interface IdealValues {
  /** V (RMS) */
  vp: number;
  np: number;
  ns: number;
  /** ohm */
  resistance: number;
}

/** Pure physics for this scene: volts, amperes, watts. */
export function computeIdeal({ vp, np, ns, resistance }: IdealValues) {
  const vs = secondaryVoltage(vp, np, ns);
  const is = loadCurrent(vs, resistance);
  const ip = primaryCurrent(is, np, ns);
  return { vs, is, ip, powerIn: vp * ip, powerOut: vs * is };
}

export function kindText(np: number, ns: number): string {
  if (ns < np) return 'Penurun tegangan (N_s < N_p): tegangan turun, arus naik';
  if (ns > np) return 'Penaik tegangan (N_s > N_p): tegangan naik, arus turun';
  return 'N_s = N_p: tegangan dan arus sama di kedua sisi';
}

const SOURCE_X = 62;
const LOAD_X = 338;
const MID_Y = 125;

export function createScene(host: HTMLElement): Scene<IdealValues> {
  const { root, svg } = mountSvg(host, 'Transformator ideal dengan sumber bolak-balik di kumparan primer dan resistor di kumparan sekunder');
  addText(svg, 'tf-strong', 8, 14, 'Transformator ideal: tidak ada daya yang hilang');
  const drawing = createTransformer(svg);
  drawSource(svg, SOURCE_X, MID_Y);
  drawSecondaryWires(svg, LOAD_X, MID_Y - 22, MID_Y + 22);
  drawResistor(svg, LOAD_X, MID_Y - 22, MID_Y + 22);

  const npLabel = addText(svg, 'tf-text', CORE.x0 + 12, 40, '', 'middle');
  const nsLabel = addText(svg, 'tf-text', CORE.x1 - 12, 40, '', 'middle');
  const rLabel = addText(svg, 'tf-text tf-halo', LOAD_X - 12, MID_Y + 4, '', 'end');
  const vpLabel = addText(svg, 'tf-strong', SOURCE_X, 192, '', 'middle');
  const ipLabel = addText(svg, 'tf-text', SOURCE_X, 206, '', 'middle');
  const vsLabel = addText(svg, 'tf-strong', LOAD_X, 192, '', 'middle');
  const isLabel = addText(svg, 'tf-text', LOAD_X, 206, '', 'middle');
  addText(svg, 'tf-muted', 200, 26, 'satu lilitan gambar = 100 lilitan', 'middle');
  const kind = addText(svg, 'tf-strong', 200, 234, '', 'middle');
  const inText = addText(svg, 'tf-text', 10, 252);
  createBar(svg, 10, 256, 7, COLORS.primary).setAttribute('width', '380');
  const outText = addText(svg, 'tf-text', 10, 280);
  createBar(svg, 10, 284, 7, COLORS.secondary).setAttribute('width', '380');

  let readout: Readout;

  function update(values: IdealValues): Readout {
    const { vp, np, ns, resistance } = values;
    const { vs, is, ip, powerIn, powerOut } = computeIdeal(values);
    drawing.setLoops(Math.round(np / 100), Math.round(ns / 100));

    setRich(npLabel, `N_p = ${formatNumber(np, 0)}`);
    setRich(nsLabel, `N_s = ${formatNumber(ns, 0)}`);
    setRich(rLabel, `R = ${formatNumber(resistance, 0)} Ω`);
    setRich(vpLabel, `V_p = ${formatNumber(vp, 0)} V`);
    setRich(ipLabel, `I_p = ${prefixed(ip, 'A', sig4)}`);
    setRich(vsLabel, `V_s = ${prefixed(vs, 'V', sig4)}`);
    setRich(isLabel, `I_s = ${prefixed(is, 'A', sig4)}`);
    setRich(kind, kindText(np, ns));
    setRich(inText, `Daya masuk P_p = V_p I_p = ${prefixed(powerIn, 'W', sig4)}`);
    setRich(outText, `Daya keluar P_s = V_s I_s = ${prefixed(powerOut, 'W', sig4)} (sama)`);

    const vsP = prefixed(vs, 'V', sig4);
    const isP = prefixed(is, 'A', sig4);
    readout = {
      formulaHtml:
        `V<sub>s</sub> = V<sub>p</sub> N<sub>s</sub> / N<sub>p</sub> = ${formatNumber(vp, 0)} × ${formatNumber(ns, 0)} / ${formatNumber(np, 0)} = <b>${vsP}</b><br>` +
        `I<sub>s</sub> = V<sub>s</sub> / R = ${sig4(vs)} V / ${formatNumber(resistance, 0)} Ω = <b>${isP}</b><br>` +
        `I<sub>p</sub> = I<sub>s</sub> N<sub>s</sub> / N<sub>p</sub> = ${sig4(is)} A × ${formatNumber(ns, 0)} / ${formatNumber(np, 0)} = <b>${prefixed(ip, 'A', sig4)}</b><br>` +
        `P<sub>p</sub> = V<sub>p</sub> I<sub>p</sub> = <b>${prefixed(powerIn, 'W', sig4)}</b> = P<sub>s</sub> = V<sub>s</sub> I<sub>s</sub>`,
      items: [
        { label: 'Tegangan primer (Vₚ)', value: formatNumber(vp, 0), unit: 'V' },
        { label: 'Perbandingan lilitan (Nₛ / Nₚ)', value: `${formatNumber(ns, 0)} / ${formatNumber(np, 0)}` },
        { label: 'Tegangan sekunder (Vₛ = Vₚ Nₛ / Nₚ)', ...withPrefix(vs, 'V', sig4) },
        { label: 'Arus beban (Iₛ = Vₛ / R)', ...withPrefix(is, 'A', sig4) },
        { label: 'Arus primer (Iₚ = Iₛ Nₛ / Nₚ)', ...withPrefix(ip, 'A', sig4) },
        { label: 'Daya masuk (Vₚ Iₚ)', ...withPrefix(powerIn, 'W', sig4) },
        { label: 'Daya keluar (Vₛ Iₛ)', ...withPrefix(powerOut, 'W', sig4) },
        { label: 'Jenis', value: ns < np ? 'penurun tegangan' : ns > np ? 'penaik tegangan' : 'perbandingan 1 : 1' },
      ],
      note:
        'Trafo mengubah tegangan dan arus, bukan daya: bila tegangan naik sekian kali, arus turun sekian kali, sehingga daya masuk sama dengan daya keluar. Ini butuh arus yang berubah, seperti arus bolak-balik, karena kumparan sekunder butuh fluks magnet yang berubah. Trafo ideal tidak punya batas daya; trafo sungguhan punya batas, dan sebagian daya hilang sebagai panas (tingkat Menengah).',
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
