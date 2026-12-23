// Lanjut level: an open-tube manometer. A gas tank is connected to the left arm and the right arm is open to the atmosphere. Both
// arms have the same width, so one surface rises as much as the other falls. The drawing scale follows the liquid: the largest
// difference the sliders allow fills the drawing height, and a scale bar shows a round length. Numbers come from
// core/physics/air-pressure.ts. Static scene.
import { manometerDifference } from '../../../core/physics/air-pressure';
import type { LiquidKey } from '../../../core/physics/air-pressure';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { COLORS, LIQUIDS, ROUNDING_NOTE, fixed, liquidOf, mountSvg, rich, stageSpace } from './view';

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
/** Middle of each arm, and their radius. */
const LEFT_X = 142;
const RIGHT_X = 216;
const ARM_R = 10;
const OPEN_TOP = 78;
const BEND_Y = 243;
const BOTTOM_Y = 260;
const TANK = { x: 60, r: 42, y0: 46, y1: 108 };
const PIPE = { y0: 60, y1: 76 };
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
  const space = stageSpace(200, 160);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'ap-halo', { yaw: 0.3, pitch: [0.1, 0.26] });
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

      paint = (view) => {
        const { at, column, glass, mark, text, dimension } = space;
        // ---- gas in the tank, the pipe and the left arm
        const pipe = PIPE.y1 - PIPE.y0;
        const pipeY = (PIPE.y0 + PIPE.y1) / 2;
        column(view, TANK.x, TANK.y1, TANK.y0, TANK.r, COLORS.gas, { opacity: 0.5 });
        glass(view, TANK.x, TANK.y1, TANK.y0, TANK.r, 150);
        view.box(at((TANK.x + TANK.r + LEFT_X) / 2, pipeY), [LEFT_X - TANK.x - TANK.r, pipe, pipe], COLORS.gas, { opacity: 0.6, bias: -100 });
        column(view, LEFT_X, gasY, PIPE.y0, ARM_R, COLORS.gas, { opacity: 0.5 });

        // ---- liquid and glass
        const bend = BOTTOM_Y - BEND_Y;
        view.box(at((LEFT_X + RIGHT_X) / 2, BOTTOM_Y - bend / 2), [RIGHT_X - LEFT_X, bend, bend], liquid.color, { bias: -100 });
        column(view, LEFT_X, BOTTOM_Y, gasY, ARM_R, liquid.color);
        column(view, RIGHT_X, BOTTOM_Y, openY, ARM_R, liquid.color);
        glass(view, LEFT_X, BOTTOM_Y, PIPE.y0, ARM_R);
        glass(view, RIGHT_X, BOTTOM_Y, OPEN_TOP, ARM_R);
        text(view, 'ap-text', TANK.x, 80, 'gas', 'middle');
        text(view, 'ap-strong', TANK.x, 97, `${gas} kPa`, 'middle', COLORS.gas);
        text(view, 'ap-muted', LEFT_X - ARM_R - 8, BOTTOM_Y - 2, 'kaki gas', 'end');
        text(view, 'ap-muted', RIGHT_X + ARM_R + 8, BOTTOM_Y - 2, 'kaki terbuka');

        // ---- atmosphere on the open arm
        view.arrow(at(RIGHT_X, 44), at(RIGHT_X, OPEN_TOP - 4), COLORS.air, 4, { bias: 500 });
        text(view, 'ap-text', RIGHT_X + 14, 50, 'udara luar');
        text(view, 'ap-strong', RIGHT_X + 14, 66, `${atm} kPa`, 'start', COLORS.air);

        // ---- height difference
        const [from, to] = [LEFT_X - ARM_R - 10, RIGHT_X + ARM_R];
        if (gauge === 0) {
          mark(view, from, MID_Y, to + 16, MID_Y, COLORS.level, 1.2, '5 3');
          text(view, 'ap-strong', to + 22, MID_Y, 'Δh = 0 m', 'start', COLORS.level);
          text(view, 'ap-muted', to + 22, MID_Y + 13, 'sama tinggi');
        } else {
          const dimX = to + 14;
          mark(view, from, gasY, dimX + 6, gasY, COLORS.level, 1.2, '5 3');
          mark(view, RIGHT_X - ARM_R - 10, openY, dimX + 6, openY, COLORS.level, 1.2, '5 3');
          dimension(view, dimX, Math.min(gasY, openY), Math.max(gasY, openY));
          text(view, 'ap-strong', dimX + 10, MID_Y, `Δh = ${dhText} m`, 'start', COLORS.level);
          const lines = ['permukaan kaki terbuka', gauge > 0 ? 'lebih tinggi' : 'lebih rendah'];
          if (mercury) lines.unshift(`(${fixed(dh * 1000, 1)} mm)`);
          lines.forEach((content, i) => text(view, 'ap-muted', dimX + 10, MID_Y + 13 + i * 12, content));
        }
        const bar = BAR[key];
        dimension(view, 346, 254 - bar.length * scale, 254);
        text(view, 'ap-muted', 353, 254 - (bar.length * scale) / 2 + 3.5, bar.label);
      };
      picture.redraw();

      // ---- result and scale bar
      rich(layer, 'ap-strong', 8, 17, `Tekanan ukur gas: ${gaugeText} kPa`);
      rich(layer, 'ap-text', 392, 17, liquid.name, 'end', liquid.color);
      rich(layer, 'ap-muted', 8, 279, `Skala gambar untuk ${liquid.name}: garis ukur kanan bawah = ${BAR[key].label}.`);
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
    reset() {
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
