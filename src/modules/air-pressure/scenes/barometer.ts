// Menengah level: a Torricelli barometer (inverted tube in a dish, vacuum above the column) next to a mountain that marks the
// altitude. The column is drawn to scale against a ruler; mercury and water use different rulers and the stage says so. The air
// pressure follows the standard atmosphere. Numbers come from core/physics/air-pressure.ts. Static scene.
import { STANDARD_ATMOSPHERE } from '../../../core/physics/constants';
import { atmosphericPressure, columnHeight, pascalToAtm, pascalToMmHg, type LiquidKey } from '../../../core/physics/air-pressure';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, LIQUIDS, ROUNDING_NOTE, arrow, dimension, fixed, line, liquidOf, mountSvg, path, px, rect, rich } from './view';

export interface BarometerValues {
  /** Altitude above sea level, m. */
  altitude: number;
  /** "mercury" or "water". */
  liquid: string;
}

const SURFACE_Y = 232;
/** Ruler length in px for the full ruler range of the liquid. */
const RULER_PX = 160;
const RULERS: Record<'mercury' | 'water', { max: number; step: number; unit: string; perUnit: number }> = {
  mercury: { max: 0.8, step: 0.2, unit: 'cm', perUnit: 100 },
  water: { max: 11, step: 2, unit: 'm', perUnit: 1 },
};
const TUBE = { x0: 112, x1: 136, top: 62, bottom: 247 };
const DISH = { x0: 72, x1: 178, top: 220, bottom: 256 };
const RULER_X = 48;
/** Pressure arrows: this length at sea level, proportional to the pressure. */
const ARROW_PX = 34;
const HILL = { foot: 278, peak: 334, right: 392, seaY: 232, topY: 82, max: 5000 };

export function createScene(host: HTMLElement): Scene<BarometerValues> {
  const { root, svg } = mountSvg(
    host,
    'Barometer berupa tabung terbalik di dalam cawan dengan ruang hampir hampa di atas kolom zat cair, penggaris, dan gambar gunung dengan penanda ketinggian',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: BarometerValues) {
      const key: Extract<LiquidKey, 'mercury' | 'water'> = liquidOf(values.liquid) === 'water' ? 'water' : 'mercury';
      const mercury = key === 'mercury';
      const liquid = LIQUIDS[key];
      const ruler = RULERS[key];
      const p = atmosphericPressure(values.altitude);
      const h = columnHeight(p, liquid.rho);
      const kPa = fixed(p / 1000, 3);
      const mmHg = fixed(pascalToMmHg(p), 1);
      const atm = fixed(pascalToAtm(p), 3);
      const hText = fixed(h, mercury ? 4 : 3);
      const altitude = fixed(values.altitude, 0);
      const yOf = (m: number) => SURFACE_Y - (m / ruler.max) * RULER_PX;
      const top = yOf(h);

      layer.replaceChildren();

      // ---- pressure
      rich(layer, 'ap-strong', 8, 17, `Tekanan udara: ${kPa} kPa`, 'start', COLORS.air);
      rich(layer, 'ap-text', 8, 33, `= ${mmHg} mmHg = ${atm} atm`);

      // ---- liquid in the dish and in the tube
      rect(layer, DISH.x0, SURFACE_Y, DISH.x1 - DISH.x0, DISH.bottom - SURFACE_Y, liquid.color);
      rect(layer, TUBE.x0, top, TUBE.x1 - TUBE.x0, SURFACE_Y - top, liquid.color);
      path(layer, 'ap-glass', `M${DISH.x0},${DISH.top} V${DISH.bottom} H${DISH.x1} V${DISH.top}`);
      path(layer, 'ap-glass', `M${TUBE.x0},${TUBE.bottom} V${TUBE.top} H${TUBE.x1} V${TUBE.bottom}`);

      // ---- air pressing on the open surface of the dish
      const push = ARROW_PX * (p / STANDARD_ATMOSPHERE);
      for (const x of [92, 164]) arrow(layer, x, SURFACE_Y - 2 - push, x, SURFACE_Y - 2, COLORS.air, 4);

      // ---- ruler
      line(layer, 'ap-dim', RULER_X, SURFACE_Y, RULER_X, yOf(ruler.max));
      for (let i = 0; i * ruler.step <= ruler.max + 1e-9; i++) {
        const y = yOf(i * ruler.step);
        line(layer, 'ap-dim', RULER_X, y, RULER_X + 6, y);
        rich(layer, 'ap-muted', RULER_X - 4, y + 3.5, fixed(i * ruler.step * ruler.perUnit, 0), 'end');
      }
      rich(layer, 'ap-muted', RULER_X, yOf(ruler.max) - 8, ruler.unit, 'middle');

      // ---- column height and vacuum
      line(layer, 'ap-guide', RULER_X + 6, top, TUBE.x0, top);
      dimension(layer, TUBE.x1 + 9, top, SURFACE_Y);
      const mid = Math.min((top + SURFACE_Y) / 2, 176);
      rich(layer, 'ap-strong', TUBE.x1 + 16, mid, `h = ${hText} m`, 'start', liquid.color);
      rich(layer, 'ap-muted', TUBE.x1 + 16, mid + 13, mercury ? `(${fixed(h * 100, 2)} cm)` : 'kolom air');
      rich(layer, 'ap-muted', TUBE.x1 + 7, TUBE.top + 5, 'hampir hampa');
      if (!mercury) rich(layer, 'ap-muted', TUBE.x1 + 16, TUBE.top + 18, '(uap air diabaikan)');

      // ---- altitude
      const hillY = (m: number) => HILL.seaY - (m / HILL.max) * (HILL.seaY - HILL.topY);
      const markY = hillY(values.altitude);
      const markX = HILL.foot + (values.altitude / HILL.max) * (HILL.peak - HILL.foot);
      layer.append(
        svgEl('polygon', {
          points: `${HILL.foot},${HILL.seaY} ${HILL.peak},${HILL.topY} ${HILL.right},${HILL.seaY}`,
          fill: '#475569',
        }),
      );
      line(layer, 'ap-dim', HILL.foot - 14, HILL.seaY, HILL.right + 4, HILL.seaY);
      rich(layer, 'ap-text', HILL.peak, 60, 'Ketinggian', 'middle');
      rich(layer, 'ap-muted', HILL.peak, HILL.seaY + 14, '0 m: permukaan laut', 'middle');
      layer.append(svgEl('circle', { cx: px(markX), cy: px(markY), r: 4.5, fill: COLORS.level, stroke: '#0f172a' }));
      rich(layer, 'ap-strong', markX + 9, markY - 3, `${altitude} m`, 'start', COLORS.level);

      rich(
        layer,
        'ap-muted',
        8,
        276,
        mercury ? 'Skala tabung raksa: penggaris 0–80 cm. Skala tabung air berbeda.' : 'Skala tabung air: penggaris 0–11 m. Skala tabung raksa berbeda.',
      );
      rich(layer, 'ap-muted', 8, 291, 'Panah jingga: tekanan udara pada cawan. Makin panjang, makin besar.');

      readout = {
        formulaHtml:
          `p = 101.325 Pa × (1 − 0,0065 K/m × ${altitude} m / 288,15 K)<sup>5,255876</sup> = <b>${fixed(p, 0)} Pa</b>` +
          `<br>h = p / (ρ g) = ${fixed(p, 0)} Pa / (${fixed(liquid.rho, 1)} kg/m³ × 9,80665 m/s²) = <b>${hText} m</b>`,
        items: [
          { label: 'Ketinggian tempat', value: altitude, unit: 'm' },
          { label: 'Tekanan udara (p)', value: kPa, unit: 'kPa' },
          { label: 'Tekanan dalam mmHg', value: mmHg, unit: 'mmHg' },
          { label: 'Tekanan dalam atm', value: atm, unit: 'atm' },
          { label: `Tinggi kolom ${liquid.name} (h)`, value: hText, unit: 'm' },
          ...(mercury ? [{ label: 'Tinggi kolom raksa dalam cm', value: fixed(h * 100, 2), unit: 'cm' }] : []),
          { label: `Massa jenis ${liquid.name} (ρ)`, value: fixed(liquid.rho, 1), unit: 'kg/m³' },
        ],
        note:
          'Tekanan udara dihitung dengan atmosfer standar, yaitu model rata-rata. Tekanan sebenarnya di suatu tempat berubah menurut cuaca. ' +
          (mercury
            ? 'Massa jenis raksa memakai nilai pada 0 °C yang dipakai untuk menetapkan satuan mmHg. '
            : 'Tekanan uap air di atas kolom diabaikan; pada barometer air yang nyata, uap air membuat kolomnya sedikit lebih rendah. ') +
          ROUNDING_NOTE,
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
