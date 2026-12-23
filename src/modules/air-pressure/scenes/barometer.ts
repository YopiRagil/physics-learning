// Menengah level: a Torricelli barometer (inverted tube in a dish, vacuum above the column) next to a mountain that marks the
// altitude. The column is drawn to scale against a ruler; mercury and water use different rulers and the stage says so. The air
// pressure follows the standard atmosphere. Numbers come from core/physics/air-pressure.ts. Static scene.
import { STANDARD_ATMOSPHERE } from '../../../core/physics/constants';
import { atmosphericPressure, columnHeight, pascalToAtm, pascalToMmHg, type LiquidKey } from '../../../core/physics/air-pressure';
import { BEHIND, around, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type View3d } from '../../../core/view3d';
import { COLORS, LIQUIDS, ROUNDING_NOTE, fixed, liquidOf, mountSvg, rich, stageSpace } from './view';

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
const TUBE = { x: 124, r: 11, top: 62, bottom: 247 };
const DISH = { x: 124, r: 52, top: 220, bottom: 256 };
const RULER_X = 48;
/** Pressure arrows: this length at sea level, proportional to the pressure. */
const ARROW_PX = 34;
const HILL = { foot: 280, peak: 328, seaY: 232, topY: 82, max: 5000 };
const SLOPES = 18; // faces of the mountain

export function createScene(host: HTMLElement): Scene<BarometerValues> {
  const { root, svg } = mountSvg(
    host,
    'Barometer berupa tabung terbalik di dalam cawan dengan ruang hampir hampa di atas kolom zat cair, penggaris, dan gambar gunung dengan penanda ketinggian',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const space = stageSpace(200, 160);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'ap-halo', { yaw: 0.25, pitch: [0.1, 0.26] });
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

      paint = (view) => {
        const { at, column, glass, mark, text, dimension } = space;
        // ---- liquid in the dish and in the tube
        column(view, DISH.x, DISH.bottom, SURFACE_Y, DISH.r, liquid.color, { bias: -300 });
        column(view, TUBE.x, SURFACE_Y, top, TUBE.r, liquid.color);
        glass(view, TUBE.x, SURFACE_Y, TUBE.top, TUBE.r, 100);
        glass(view, DISH.x, DISH.bottom, DISH.top, DISH.r);

        // ---- air pressing on the open surface of the dish
        const push = ARROW_PX * (p / STANDARD_ATMOSPHERE);
        for (const x of [92, 156]) view.arrow(at(x, SURFACE_Y - 2 - push), at(x, SURFACE_Y - 2), COLORS.air, 4, { bias: 500 });

        // ---- ruler
        mark(view, RULER_X, SURFACE_Y, RULER_X, yOf(ruler.max), COLORS.mark);
        for (let i = 0; i * ruler.step <= ruler.max + 1e-9; i++) {
          const y = yOf(i * ruler.step);
          mark(view, RULER_X, y, RULER_X + 6, y, COLORS.mark);
          text(view, 'ap-muted', RULER_X - 4, y + 3.5, fixed(i * ruler.step * ruler.perUnit, 0), 'end');
        }
        text(view, 'ap-muted', RULER_X, yOf(ruler.max) - 8, ruler.unit, 'middle');

        // ---- column height and vacuum
        mark(view, RULER_X + 6, top, TUBE.x - TUBE.r, top, COLORS.mark, 1, '3 3');
        const side = TUBE.x + TUBE.r;
        dimension(view, side + 9, top, SURFACE_Y);
        const mid = Math.min((top + SURFACE_Y) / 2, 176);
        text(view, 'ap-strong', side + 16, mid, `h = ${hText} m`, 'start', liquid.color);
        text(view, 'ap-muted', side + 16, mid + 13, mercury ? `(${fixed(h * 100, 2)} cm)` : 'kolom air');
        text(view, 'ap-muted', side + 7, TUBE.top + 5, 'hampir hampa');
        if (!mercury) text(view, 'ap-muted', side + 16, TUBE.top + 18, '(uap air diabaikan)');

        // ---- altitude: a mountain standing in the sea
        const hillY = HILL.seaY - (values.altitude / HILL.max) * (HILL.seaY - HILL.topY);
        const hillX = HILL.foot + (values.altitude / HILL.max) * (HILL.peak - HILL.foot);
        const peak = at(HILL.peak, HILL.topY);
        const foot = at(HILL.peak, HILL.seaY);
        view.box(at(HILL.peak, HILL.seaY + 3), [108, 6, 108], '#0369a1', { bias: BEHIND });
        for (let i = 0; i < SLOPES; i += 1) {
          const [a0, a1] = [(2 * Math.PI * i) / SLOPES, (2 * Math.PI * (i + 1)) / SLOPES];
          const light = 0.8 - 0.3 * Math.cos((a0 + a1) / 2);
          view.face([peak, around(foot, HILL.peak - HILL.foot, a0, 'level'), around(foot, HILL.peak - HILL.foot, a1, 'level')], shade('#64748b', light));
        }
        text(view, 'ap-text', HILL.peak, 60, 'Ketinggian', 'middle');
        text(view, 'ap-muted', HILL.peak, HILL.seaY + 28, '0 m: permukaan laut', 'middle');
        view.ball(at(hillX, hillY), 4.5, COLORS.level, { bias: 500 });
        text(view, 'ap-strong', hillX + 9, hillY - 3, `${altitude} m`, 'start', COLORS.level);
      };
      picture.redraw();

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
    reset() {
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
