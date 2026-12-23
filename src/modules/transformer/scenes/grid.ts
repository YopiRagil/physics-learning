// Lanjut level: a transmission line of total resistance R (both wires) carries power P at line voltage V (3D picture). The current is
// I = P / V (power factor 1), the line loses I^2 R as heat, and the voltage drops by I R along the line. A bar chart compares
// the loss for the same P and R at every line voltage of the choice slider, so 1/V^2 becomes visible. Static scene.
import { formatNumber } from '../../../core/format';
import { transmission } from '../../../core/physics/transformer';
import { createPicture3d, floor } from '../../../core/picture3d';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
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

// World px of the line: ground at height 0, masts along x and the two wires at z = -ARM and +ARM
const PLANT_X = -152;
const HOUSE_X = 152;
const MASTS_X = [-72, 0, 72];
const MAST_HEIGHT = 58;
const ARM = 14;
const SAG = 9;
const ROW_Y = [184, 201, 218, 235];
const BAR_X = 58;
const BAR_MAX = 220;

export function createScene(host: HTMLElement): Scene<GridValues> {
  const { root, svg } = mountSvg(host, 'Saluran transmisi dari pembangkit ke penerima, dengan grafik batang rugi daya untuk tiap tegangan saluran');
  addText(svg, 'tf-strong', 8, 14, 'Saluran transmisi (faktor daya 1)');
  const resistanceLabel = addText(svg, 'tf-muted', 8, 28);

  let heat = 0; // 0 to 1, how strongly the wires glow
  const picture = createPicture3d(svg, { cx: 200, cy: 119, scale: 1, yaw: 0.12, pitch: 0.2 }, (view) => {
    floor(view, -190, 190, 0, 64, '#1e3a2f');
    // power station with its chimney, and the receiving house
    view.box([PLANT_X, 15, 0], [52, 30, 34], '#64748b');
    view.cylinder([PLANT_X - 16, 30, 0], 5, 12, '#94a3b8', { bias: 5 });
    view.box([HOUSE_X, 12, 0], [44, 24, 34], '#b08968');
    view.prism([[HOUSE_X - 27, 24], [HOUSE_X + 27, 24], [HOUSE_X, 36]], 0, 38, '#b45309', { bias: 5 });
    for (const x of MASTS_X) {
      const top: Vec3 = [x, MAST_HEIGHT + 5, 0];
      for (const foot of [-6, 6]) view.line([[x + foot, 0, 6], [x, MAST_HEIGHT, 0], [x + foot, 0, -6]], '#94a3b8', 1.6);
      for (const h of [14, 30]) view.line([[x - 6 * (1 - h / MAST_HEIGHT), h, 0], [x + 6 * (1 - h / MAST_HEIGHT), h, 0]], '#94a3b8', 1.2);
      view.line([[x, MAST_HEIGHT - 8, 0], top], '#94a3b8', 1.6);
      view.box([x, MAST_HEIGHT, 0], [3, 3, 2 * ARM + 4], '#cbd5e1');
    }
    for (const z of [-ARM, ARM]) {
      const stops: Vec3[] = [[PLANT_X + 26, 26, z], ...MASTS_X.map((x): Vec3 => [x, MAST_HEIGHT, z]), [HOUSE_X - 22, 22, z]];
      const path = stops.slice(1).flatMap((to, k) => {
        const from = stops[k];
        return Array.from({ length: 9 }, (_, i): Vec3 => {
          const u = i / 8;
          return [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u - 4 * SAG * u * (1 - u), z];
        });
      });
      view.line(path, COLORS.loss, 7, { opacity: 0.08 + 0.6 * heat, bias: 40 });
      view.line(path, '#e2e8f0', 1.8, { bias: 41 });
    }
  }, 'tf-halo', { yaw: 0.25, pitch: [0.1, 0.35] });
  addText(svg, 'tf-strong tf-halo', 8, 44, 'Pembangkit');
  const sentPower = addText(svg, 'tf-text tf-halo', 8, 57);
  const sentVoltage = addText(svg, 'tf-text tf-halo', 8, 70);
  addText(svg, 'tf-strong tf-halo', 392, 44, 'Penerima', 'end');
  const endPower = addText(svg, 'tf-text tf-halo', 392, 57, '', 'end');
  const endVoltage = addText(svg, 'tf-text tf-halo', 392, 70, '', 'end');
  const currentLabel = addText(svg, 'tf-strong tf-halo', 200, 46, '', 'middle');
  const lossLabel = addText(svg, 'tf-strong', 200, 141, '', 'middle');
  const dropLabel = addText(svg, 'tf-text', 200, 155, '', 'middle');
  lossLabel.setAttribute('fill', COLORS.loss);

  addText(svg, 'tf-muted', 8, 170, 'Rugi untuk P dan R yang sama pada tiap tegangan saluran:');
  const rows = ROW_Y.map((y, i) => {
    const label = addText(svg, 'tf-text', BAR_X - 6, y, `${LINE_VOLTAGES_KV[i]} kV`, 'end');
    const bar = createBar(svg, BAR_X, y - 10, 12, '#64748b');
    const value = addText(svg, 'tf-text', 392, y, '', 'end');
    return { label, bar, value };
  });
  addText(svg, 'tf-muted', 8, 260, 'Panjang batang sebanding dengan rugi; batang 50 kV paling panjang.');
  addText(svg, 'tf-text', 8, 280, 'Tegangan 2× → arus ½× → rugi ¼×: rugi sebanding 1/V².');

  let readout: Readout;

  function update(values: GridValues): Readout {
    const { resistance } = values;
    const { sent, lineVoltage, line, compare, endVoltage: vEnd } = computeGrid(values);

    setRich(sentPower, `P = ${prefixed(sent, 'W', sig4)}`);
    setRich(sentVoltage, `V = ${prefixed(lineVoltage, 'V', sig4)}`);
    setRich(endPower, inUnitOf(line.delivered, sent, 'W'));
    setRich(endVoltage, inUnitOf(vEnd, lineVoltage, 'V'));
    setRich(currentLabel, `I = P / V = ${prefixed(line.current, 'A')}`);
    setRich(resistanceLabel, `Nilai efektif (RMS). Hambatan total kedua kawat R = ${formatNumber(resistance, 0)} Ω.`);
    setRich(lossLabel, `Rugi I²R = ${prefixed(line.loss, 'W')} (${percent(line.lossFraction)} % dari P)`);
    setRich(dropLabel, `Penurunan tegangan I R = ${prefixed(line.drop, 'V')}`);
    heat = Math.min(1, line.lossFraction / 0.2);
    picture.redraw();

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
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
