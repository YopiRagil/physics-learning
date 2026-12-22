// Lanjut level: an open-tube manometer. A gas tank is connected to the left arm and the right arm is open to the atmosphere. Both
// arms have the same width, so one surface rises as much as the other falls. The drawing scale follows the liquid: the largest
// difference the sliders allow fills the drawing height, and a scale bar shows a round length. Numbers come from
// core/physics/air-pressure.ts. Static scene.
import { manometerDifference } from '../../../core/physics/air-pressure';
import type { LiquidKey } from '../../../core/physics/air-pressure';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, LIQUIDS, ROUNDING_NOTE, arrow, dimension, fixed, line, liquidOf, mountSvg, path, px, rich } from './view';

export interface ManometerValues {
  /** Absolute gas pressure, kPa. */
  gas: number;
  /** Atmospheric pressure, kPa. */
  atm: number;
  /** "mercury", "oil" or "water". */
  liquid: string;
}

/** Largest |p_gas - p_atm| of the sliders, kPa (130 - 95). Keep in sync with the manifest. */
const MAX_GAUGE_KPA = 35;
/** Drawing height of the largest difference, px. */
const MAX_PX = 144;
const MID_Y = 164;
const LEFT = { x0: 132, x1: 152 };
const RIGHT = { x0: 206, x1: 226 };
const OPEN_TOP = 78;
const BEND_Y = 243;
const BOTTOM_Y = 260;
const TANK = { x0: 16, x1: 104, y0: 44, y1: 104 };
const PIPE = { y0: 62, y1: 78 };
/** Length of the scale bar, m. */
const BAR: Record<LiquidKey, { length: number; label: string }> = {
  mercury: { length: 0.1, label: '10 cm' },
  oil: { length: 1, label: '1 m' },
  water: { length: 1, label: '1 m' },
};

export function createScene(host: HTMLElement): Scene<ManometerValues> {
  const { root, svg } = mountSvg(
    host,
    'Manometer pipa U: kaki kiri terhubung ke tangki gas, kaki kanan terbuka ke udara, dengan selisih tinggi permukaan zat cair di kedua kaki',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: ManometerValues) {
      const key = liquidOf(values.liquid);
      const liquid = LIQUIDS[key];
      const mercury = key === 'mercury';
      const digits = mercury ? 4 : 3;
      const gauge = values.gas - values.atm;
      const dh = manometerDifference(values.gas * 1000, values.atm * 1000, liquid.rho);
      const largest = manometerDifference(MAX_GAUGE_KPA * 1000, 0, liquid.rho);
      const scale = MAX_PX / largest;
      const gasY = MID_Y + (dh * scale) / 2;
      const openY = MID_Y - (dh * scale) / 2;
      const dhText = gauge === 0 ? '0' : fixed(dh, digits);
      const gas = fixed(values.gas, 0);
      const atm = fixed(values.atm, 0);
      const gaugeText = fixed(gauge, 0);

      layer.replaceChildren();

      // ---- gas in the tank, the pipe and the left arm
      layer.append(
        svgEl('rect', { x: TANK.x0, y: TANK.y0, width: TANK.x1 - TANK.x0, height: TANK.y1 - TANK.y0, rx: 10, fill: COLORS.gas, 'fill-opacity': 0.3 }),
        svgEl('path', {
          d: `M${TANK.x1},${PIPE.y0} H${LEFT.x1} V${px(gasY)} H${LEFT.x0} V${PIPE.y1} H${TANK.x1} Z`,
          fill: COLORS.gas,
          'fill-opacity': 0.3,
        }),
      );

      // ---- liquid
      layer.append(
        svgEl('path', {
          d: `M${LEFT.x0},${px(gasY)} V${BOTTOM_Y} H${RIGHT.x1} V${px(openY)} H${RIGHT.x0} V${BEND_Y} H${LEFT.x1} V${px(gasY)} Z`,
          fill: liquid.color,
        }),
      );

      // ---- glass and tank wall (one outline, open to the pipe)
      path(
        layer,
        'ap-glass',
        `M${TANK.x1},${PIPE.y0} V${TANK.y0 + 10} Q${TANK.x1},${TANK.y0} ${TANK.x1 - 10},${TANK.y0} H${TANK.x0 + 10} Q${TANK.x0},${TANK.y0} ${TANK.x0},${TANK.y0 + 10} ` +
          `V${TANK.y1 - 10} Q${TANK.x0},${TANK.y1} ${TANK.x0 + 10},${TANK.y1} H${TANK.x1 - 10} Q${TANK.x1},${TANK.y1} ${TANK.x1},${TANK.y1 - 10} V${PIPE.y1} ` +
          `H${LEFT.x0} V${BOTTOM_Y} H${RIGHT.x1} V${OPEN_TOP}`,
      );
      path(layer, 'ap-glass', `M${TANK.x1},${PIPE.y0} H${LEFT.x1} V${BEND_Y} H${RIGHT.x0} V${OPEN_TOP}`);
      const tankX = (TANK.x0 + TANK.x1) / 2;
      rich(layer, 'ap-text', tankX, 70, 'gas', 'middle');
      rich(layer, 'ap-strong', tankX, 88, `${gas} kPa`, 'middle', COLORS.gas);
      rich(layer, 'ap-muted', LEFT.x0 - 8, BOTTOM_Y - 2, 'kaki gas', 'end');
      rich(layer, 'ap-muted', RIGHT.x1 + 8, BOTTOM_Y - 2, 'kaki terbuka');

      // ---- atmosphere on the open arm
      const openX = (RIGHT.x0 + RIGHT.x1) / 2;
      arrow(layer, openX, 46, openX, OPEN_TOP - 4, COLORS.air, 4);
      rich(layer, 'ap-text', openX + 14, 50, 'udara luar');
      rich(layer, 'ap-strong', openX + 14, 66, `${atm} kPa`, 'start', COLORS.air);

      // ---- height difference
      if (gauge === 0) {
        line(layer, 'ap-level', LEFT.x0 - 10, MID_Y, RIGHT.x1 + 16, MID_Y);
        rich(layer, 'ap-strong', RIGHT.x1 + 22, MID_Y, 'Δh = 0 m', 'start', COLORS.level);
        rich(layer, 'ap-muted', RIGHT.x1 + 22, MID_Y + 13, 'sama tinggi');
      } else {
        const dimX = RIGHT.x1 + 14;
        line(layer, 'ap-level', LEFT.x0 - 10, gasY, dimX + 6, gasY);
        line(layer, 'ap-level', RIGHT.x0 - 10, openY, dimX + 6, openY);
        dimension(layer, dimX, Math.min(gasY, openY), Math.max(gasY, openY));
        rich(layer, 'ap-strong', dimX + 10, MID_Y, `Δh = ${dhText} m`, 'start', COLORS.level);
        const lines = ['permukaan kaki terbuka', gauge > 0 ? 'lebih tinggi' : 'lebih rendah'];
        if (mercury) lines.unshift(`(${fixed(dh * 1000, 1)} mm)`);
        lines.forEach((text, i) => rich(layer, 'ap-muted', dimX + 10, MID_Y + 13 + i * 12, text));
      }

      // ---- result and scale bar
      rich(layer, 'ap-strong', 8, 17, `Tekanan ukur gas: ${gaugeText} kPa`);
      rich(layer, 'ap-text', 392, 17, liquid.name, 'end', liquid.color);
      const bar = BAR[key];
      dimension(layer, 346, 254 - bar.length * scale, 254);
      rich(layer, 'ap-muted', 353, 254 - (bar.length * scale) / 2 + 3.5, bar.label);

      rich(layer, 'ap-muted', 8, 279, `Skala gambar untuk ${liquid.name}: garis ukur kanan bawah = ${bar.label}.`);
      rich(layer, 'ap-muted', 8, 293, `Δh terbesar (selisih tekanan ${MAX_GAUGE_KPA} kPa) = ${fixed(largest, digits)} m. Skala tiap zat cair berbeda.`);

      const paren = (text: string) => (gauge < 0 ? `(${text})` : text);
      readout = {
        formulaHtml:
          `p<sub>ukur</sub> = p<sub>gas</sub> − p<sub>atm</sub> = ${gas} kPa − ${atm} kPa = <b>${gaugeText} kPa</b>` +
          `<br>Δh = p<sub>ukur</sub> / (ρ g) = ${paren(`${fixed(gauge * 1000, 0)} Pa`)} / (${fixed(liquid.rho, 1)} kg/m³ × 9,80665 m/s²) = <b>${dhText} m</b>`,
        items: [
          { label: 'Tekanan mutlak gas (p gas)', value: gas, unit: 'kPa' },
          { label: 'Tekanan udara luar (p atm)', value: atm, unit: 'kPa' },
          { label: 'Tekanan ukur gas (p ukur)', value: gaugeText, unit: 'kPa' },
          { label: 'Selisih tinggi (Δh)', value: dhText, unit: 'm' },
          ...(mercury ? [{ label: 'Selisih tinggi dalam mm', value: gauge === 0 ? '0' : fixed(dh * 1000, 1), unit: 'mm' }] : []),
          { label: `Massa jenis ${liquid.name} (ρ)`, value: fixed(liquid.rho, 1), unit: 'kg/m³' },
        ],
        note:
          (gauge > 0
            ? 'Tekanan gas lebih besar dari tekanan udara luar, jadi permukaan di kaki terbuka lebih tinggi. '
            : gauge < 0
              ? 'Tekanan gas lebih kecil dari tekanan udara luar, jadi permukaan di kaki terbuka lebih rendah dan Δh bernilai negatif. '
              : 'Tekanan gas sama dengan tekanan udara luar, jadi kedua permukaan sama tinggi. ') +
          `Berat gas di dalam pipa diabaikan. ${mercury ? 'Massa jenis raksa memakai nilai pada 0 °C yang dipakai untuk menetapkan satuan mmHg.' : 'Massa jenis adalah nilai tabel yang dibulatkan.'} ${ROUNDING_NOTE}`,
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
