// Lanjut level: the slab as a magnetic-field sensor. Top left: V_H against B from 0 to 500 mT (a straight line through the origin
// for fixed I and t) with the chosen point. Top right: the Hall angle between the total electric field and the current, drawn
// ten times larger than the real angle and saying so. Middle: |V_H| of the three materials at the same I, B and t on a log scale
// (1 pV to 1 V). Bottom: resistivity, mobility, longitudinal voltage, V_H/V = mu B w/L, sensitivity S = 1/(n e t) and the
// power V I. Every number comes from core/physics/hall-effect.ts. Static scene.
import {
  MATERIALS,
  SLAB_LENGTH,
  SLAB_WIDTH,
  VON_KLITZING,
  currentSensitivity,
  hallAngleDeg,
  hallCoefficient,
  hallMobility,
  hallVoltage,
  longitudinalVoltage,
  resistivity,
} from '../../../core/physics/hall-effect';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS,
  COPPER_NOTE,
  MATERIAL_IDS,
  MODEL_NOTE,
  arrow,
  carrierColor,
  fixed,
  materialOf,
  mountSvg,
  px,
  rich,
  sci3,
  si,
  siParts,
  sig3,
  sig3OrSci,
  toAmpere,
  toMetre,
  toTesla,
  hallParts,
  hallText,
  hallCoefficientText,
  COPPER_STAGE_LINES,
} from './view';

export interface SensorValues {
  material: string;
  /** Current, mA. */
  current: number;
  /** Field, mT. */
  field: number;
  /** Thickness, μm. */
  thickness: number;
}

/** Field range of the graph, mT. */
const B_MAX_MT = 500;
/** The Hall angle is drawn this many times larger than it is. */
const ANGLE_EXAGGERATION = 10;
const PLOT = { x: 48, y: 26, width: 150, height: 100 };
/** Log scale of the material bars: 1 pV to 1 V. */
const LOG_MIN = -12;
const LOG_MAX = 0;
const BARS = { x: 104, width: 196, y0: 177, gap: 16 };

/** Hall resistance quantum as shown, e.g. "25.812,807 Ω". */
const VON_KLITZING_TEXT = `${fixed(VON_KLITZING, 3)} Ω`;

export function createScene(host: HTMLElement): Scene<SensorValues> {
  const { root, svg } = mountSvg(
    host,
    'Efek Hall sebagai sensor: grafik tegangan Hall terhadap medan magnet, sudut Hall yang digambar diperbesar, perbandingan tegangan Hall tiga bahan dalam skala logaritma, dan besaran sensor',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: SensorValues) {
      const m = materialOf(values.material);
      const current = toAmpere(values.current);
      const field = toTesla(values.field);
      const thickness = toMetre(values.thickness);
      const vh = hallVoltage(m, current, field, thickness);
      const rh = hallCoefficient(m);
      const rho = resistivity(m);
      const muH = hallMobility(m);
      const thetaDeg = hallAngleDeg(m, field);
      const tanTheta = Math.tan((thetaDeg * Math.PI) / 180);
      const vLong = longitudinalVoltage(m, current, thickness);
      const ratio = Math.abs(vh) / vLong;
      const sens = currentSensitivity(m, thickness);
      const power = vLong * current;
      const color = carrierColor(m);
      layer.replaceChildren();

      // ---- V_H against B
      const vEnd = hallVoltage(m, current, toTesla(B_MAX_MT), thickness);
      const positive = vEnd > 0;
      const { x, y, width, height } = PLOT;
      const bottom = y + height;
      const zeroY = positive ? bottom : y;
      const sx = (bMt: number) => x + (bMt / B_MAX_MT) * width;
      const sy = (v: number) => zeroY - (v / Math.abs(vEnd)) * height;
      layer.append(svgEl('rect', { class: 'he-frame', x, y, width, height }));
      for (const b of [100, 200, 300, 400]) layer.append(svgEl('line', { class: 'he-tick', x1: px(sx(b)), x2: px(sx(b)), y1: y, y2: bottom }));
      layer.append(svgEl('line', { class: 'he-tick', x1: x, x2: x + width, y1: zeroY, y2: zeroY, style: 'opacity:0.8' }));
      for (const b of [0, 250, 500]) rich(layer, 'he-small', sx(b), bottom + 11, String(b), 'middle');
      // the value at the end of the line goes in the axis-title row, so it never meets the point label inside the frame
      rich(layer, 'he-small', x + width / 2, bottom + 22, `B (mT);  pada 500 mT: V_{H} = ${hallText(vEnd)}`, 'middle');
      rich(layer, 'he-small', x - 3, zeroY + 3, '0', 'end');
      rich(layer, 'he-muted', 8, 14, 'V_{H} terhadap B (I, t, bahan tetap)');
      layer.append(svgEl('line', { class: 'he-curve', stroke: COLORS.curve, x1: px(sx(0)), y1: px(sy(0)), x2: px(sx(B_MAX_MT)), y2: px(sy(vEnd)) }));
      const ptX = sx(values.field);
      const ptY = sy(vh);
      layer.append(
        svgEl('line', { class: 'he-guide', x1: px(ptX), x2: px(ptX), y1: px(ptY), y2: px(zeroY) }),
        svgEl('circle', { cx: px(ptX), cy: px(ptY), r: 4.5, fill: COLORS.point, stroke: '#0f172a', 'stroke-width': 1.5 }),
      );
      // label of the point on the side of the line that is free: right of the point at low B, left at high B; below the line
      // when the line rises away from the label, above it otherwise. Clamped into the frame, the label moves further sideways
      // so it clears the line.
      const labelRight = values.field <= 250;
      const below = positive === labelRight;
      const wantedY = ptY + (below ? 14 : -6);
      const labelY = Math.min(Math.max(wantedY, y + 12), bottom - 4);
      const offset = labelY === wantedY ? 8 : 22;
      rich(layer, 'he-strong', ptX + (labelRight ? offset : -offset), labelY, hallText(vh), labelRight ? 'start' : 'end', COLORS.point);

      // ---- Hall angle (exaggerated)
      const ox = 232;
      const oy = 78;
      const len = 120;
      rich(layer, 'he-muted', 226, 14, 'Sudut Hall θ');
      rich(layer, 'he-small', 226, 27, 'digambar 10× lebih besar');
      arrow(layer, ox, oy, ox + len, oy, COLORS.current, 3);
      rich(layer, 'he-small', ox + len + 4, oy + 3, 'I');
      // electrons: the top edge is higher, so the Hall field points down (-y, down on screen); holes: up
      const drawn = (Math.min(thetaDeg * ANGLE_EXAGGERATION, 45) * Math.PI) / 180;
      const down = m.sign < 0 ? 1 : -1;
      const ex = ox + len * Math.cos(drawn);
      const ey = oy + down * len * Math.sin(drawn);
      arrow(layer, ox, oy, ex, ey, COLORS.electric, 2.5);
      rich(layer, 'he-small', ex + 2, ey + (down > 0 ? 12 : -5), 'E total', 'end', COLORS.electric);
      // arc
      const ar = 44;
      if (drawn > 0.01) {
        const ax = ox + ar * Math.cos(drawn);
        const ay = oy + down * ar * Math.sin(drawn);
        layer.append(svgEl('path', { d: `M${ox + ar} ${oy} A${ar} ${ar} 0 0 ${down > 0 ? 1 : 0} ${px(ax)} ${px(ay)}`, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1 }));
      }
      rich(layer, 'he-text', 232, oy + (down > 0 ? -12 : 22), `θ = ${sig3(thetaDeg)}°`, 'start');
      rich(layer, 'he-small', 232, 134, `tan θ = μ B = ${sig3OrSci(tanTheta)}`);

      // ---- three materials on a log scale
      rich(layer, 'he-muted', 8, 163, `|V_{H}| tiga bahan pada I = ${values.current} mA, B = ${values.field} mT, t = ${values.thickness} μm (skala log)`);
      const lx = (v: number) => BARS.x + ((Math.log10(v) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * BARS.width;
      MATERIAL_IDS.forEach((id, i) => {
        const mat = MATERIALS[id];
        const value = hallVoltage(mat, current, field, thickness);
        const by = BARS.y0 + i * BARS.gap;
        const chosen = id === m.id;
        const end = Math.max(BARS.x + 1, Math.min(lx(Math.abs(value)), BARS.x + BARS.width));
        layer.append(svgEl('rect', { x: BARS.x, y: by - 6, width: px(end - BARS.x), height: 11, fill: carrierColor(mat), 'fill-opacity': chosen ? 0.95 : 0.4 }));
        rich(layer, chosen ? 'he-strong' : 'he-text', 8, by + 4, mat.name);
        rich(layer, chosen ? 'he-strong' : 'he-text', 392, by + 4, hallText(value), 'end', chosen ? color : undefined);
      });
      const axisY = BARS.y0 + 2 * BARS.gap + 9;
      layer.append(svgEl('line', { class: 'he-tick', x1: BARS.x, x2: BARS.x + BARS.width, y1: axisY, y2: axisY }));
      for (const [exp, label] of [
        [-12, '1 pV'],
        [-9, '1 nV'],
        [-6, '1 μV'],
        [-3, '1 mV'],
        [0, '1 V'],
      ] as [number, string][]) {
        const tx = BARS.x + ((exp - LOG_MIN) / (LOG_MAX - LOG_MIN)) * BARS.width;
        layer.append(svgEl('line', { class: 'he-tick', x1: px(tx), x2: px(tx), y1: axisY - 3, y2: axisY + 3 }));
        rich(layer, 'he-small', tx, axisY + 12, label, 'middle');
      }

      // ---- sensor numbers
      rich(layer, 'he-text', 8, 254, `S = 1/(n e t) = ${si(sens, 'V/(A·T)')}`);
      rich(layer, 'he-text', 210, 254, `V = ρ L I/(w t) = ${si(vLong, 'V')}`);
      rich(layer, 'he-text', 8, 269, `|V_{H}|/V = μ B w/L = ${sig3OrSci(ratio)}`);
      rich(layer, 'he-text', 210, 269, `P = V I = ${si(power, 'W')}`);
      rich(
        layer,
        'he-small',
        200,
        286,
        m.id === 'copper' ? COPPER_STAGE_LINES[0].replace(/;$/, '. Model satu pembawa, nilai ilustratif.') : 'Model satu pembawa; nilai dibulatkan dan ilustratif. Keping nyata memanas pada daya besar.',
        'middle',
      );

      const vhParts = hallParts(vh);
      const formulaHtml =
        `ρ = 1 / (n e μ) = <b>${sci3(rho)} Ω·m</b>,  μ<sub>H</sub> = |R<sub>H</sub>| / ρ = ${sci3(Math.abs(rh))} m<sup>3</sup>/C / ${sci3(rho)} Ω·m = <b>${sig3(muH)} m<sup>2</sup>/(V·s)</b>` +
        `<br>tan θ = μ B = ${sig3(m.mobility)} m<sup>2</sup>/(V·s) × ${fixed(field, 2)} T = <b>${sig3OrSci(tanTheta)}</b> → θ = <b>${sig3(thetaDeg)}°</b>` +
        `<br>V = ρ L I / (w t) = <b>${si(vLong, 'V')}</b>,  |V<sub>H</sub>| / V = μ B w / L = <b>${sig3OrSci(ratio)}</b>` +
        `<br>S = |V<sub>H</sub>| / (I B) = 1 / (n e t) = <b>${si(sens, 'V/(A·T)')}</b>,  P = V I = <b>${si(power, 'W')}</b>`;

      readout = {
        formulaHtml,
        items: [
          { label: 'Bahan', value: m.name },
          { label: 'Tegangan Hall (V_H = V_atas − V_bawah)', value: vhParts.value, unit: vhParts.unit },
          { label: 'Koefisien Hall (R_H)', value: hallCoefficientText(rh), unit: 'm³/C' },
          { label: 'Resistivitas (ρ)', value: sci3(rho), unit: 'Ω·m' },
          { label: 'Mobilitas Hall (μ_H = |R_H|/ρ)', value: sig3(muH), unit: 'm²/(V·s)' },
          { label: 'tan θ = μB', value: sig3OrSci(tanTheta) },
          { label: 'Sudut Hall (θ)', value: sig3(thetaDeg), unit: '°' },
          { label: `Tegangan memanjang (V, L = ${SLAB_LENGTH * 1000} mm, w = ${SLAB_WIDTH * 1000} mm)`, ...siParts(vLong, 'V') },
          { label: '|V_H|/V = μBw/L', value: sig3OrSci(ratio) },
          { label: 'Sensitivitas (S = 1/(n e t))', ...siParts(sens, 'V/(A·T)') },
          { label: 'Daya pada keping (P = V I)', ...siParts(power, 'W') },
        ],
        note:
          `${m.id === 'copper' ? `${COPPER_NOTE} ` : ''}${MODEL_NOTE} Pembawa ganda (elektron dan lubang bersamaan) dan faktor Hall tidak dimodelkan, jadi μ_H sama dengan μ. ` +
          'Sudut Hall digambar 10 kali lebih besar daripada nilai sebenarnya (paling besar 45°) supaya terlihat. Keping nyata memanas karena daya V I, dan itu tidak dimodelkan. ' +
          `Pada efek Hall kuantum bilangan bulat (lapisan pembawa yang sangat tipis, suhu sangat rendah, medan kuat), resistansi Hall membentuk anak tangga datar pada nilai h/e² = ${VON_KLITZING_TEXT} dibagi bilangan bulat.`,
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
