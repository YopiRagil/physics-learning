// Dasar level: a U-tube with a wide left arm and a narrow right arm. One liquid stands at the same height in both arms; with two
// immiscible liquids the lighter one stands in the left arm on top of the heavier one. Heights are drawn to scale (5 px per cm)
// from the interface level, with a ruler in cm; a short mercury column is repeated beside it, 4x magnified. The widths and the
// bottom of the tube are schematic. Numbers come from core/physics/air-pressure.ts. Static scene.
import { columnPressure, heavyColumnHeight, type LiquidKey } from '../../../core/physics/air-pressure';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { COLORS, LIQUIDS, ROUNDING_NOTE, fixed, mountSvg, rich, sig4, stageSpace } from './view';

export interface VesselsValues {
  /** "water", "oilwater", "watermercury" or "oilmercury". */
  pair: string;
  /** Height of the lighter column (both columns for one liquid), cm. */
  height: number;
}

const PAIRS: Record<string, [light: LiquidKey, heavy: LiquidKey]> = {
  water: ['water', 'water'],
  oilwater: ['oil', 'water'],
  watermercury: ['water', 'mercury'],
  oilmercury: ['oil', 'mercury'],
};

const PX_PER_CM = 5;
const LEVEL_Y = 208;
/** The two round arms: middle and radius. */
const LEFT = { x: 142, r: 30 };
const RIGHT = { x: 237, r: 11 };
const TOP_Y = 46;
const BEND_Y = 236;
const BOTTOM_Y = 256;
const RULER_X = 30;
const INSET = { x: 336, base: 126, top: 68, radius: 11, zoom: 4 };

export function createScene(host: HTMLElement): Scene<VesselsValues> {
  const { root, svg } = mountSvg(
    host,
    'Pipa U dengan kaki kiri lebar dan kaki kanan sempit berisi satu atau dua zat cair, garis mendatar di bidang batas, tinggi kedua kolom, dan tekanan di kedua kaki',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const space = stageSpace(200, 160);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'ap-halo', { yaw: 0.3, pitch: [0.1, 0.26] });
  let readout: Readout;

  return {
    update(values: VesselsValues) {
      const [lightKey, heavyKey] = PAIRS[values.pair] ?? PAIRS.oilwater;
      const light = LIQUIDS[lightKey];
      const heavy = LIQUIDS[heavyKey];
      const single = lightKey === heavyKey;
      const h1 = values.height / 100;
      const h2 = heavyColumnHeight(light.rho, heavy.rho, h1);
      const p1 = columnPressure(light.rho, h1);
      const p2 = columnPressure(heavy.rho, h2);
      const cm1 = fixed(h1 * 100, 0);
      const cm2 = single ? cm1 : sig4(h2 * 100);
      const y1 = LEVEL_Y - h1 * 100 * PX_PER_CM;
      const y2 = LEVEL_Y - h2 * 100 * PX_PER_CM;

      layer.replaceChildren();

      rich(
        layer,
        'ap-text',
        200,
        15,
        single ? 'Satu zat cair: permukaan di kedua kaki sama tinggi' : `Kolom ${light.name} lebih tinggi daripada kolom ${heavy.name}`,
        'middle',
      );

      paint = (view) => {
        const { at, column, glass, mark, text, dimension } = space;
        // ---- liquids and glass
        const middle = (LEFT.x + RIGHT.x) / 2;
        const tube = BOTTOM_Y - BEND_Y;
        view.box(at(middle, BOTTOM_Y - tube / 2), [RIGHT.x - LEFT.x, tube, tube], heavy.color, { bias: -100 });
        column(view, LEFT.x, BOTTOM_Y, LEVEL_Y, LEFT.r, heavy.color);
        column(view, LEFT.x, LEVEL_Y, y1, LEFT.r, light.color, { bias: 50 });
        column(view, RIGHT.x, BOTTOM_Y, y2, RIGHT.r, heavy.color);
        glass(view, LEFT.x, BOTTOM_Y, TOP_Y, LEFT.r);
        glass(view, RIGHT.x, BOTTOM_Y, TOP_Y, RIGHT.r);

        // ---- ruler, cm above the level line
        mark(view, RULER_X, LEVEL_Y, RULER_X, LEVEL_Y - 30 * PX_PER_CM, COLORS.mark);
        for (let c = 0; c <= 30; c += 5) {
          const y = LEVEL_Y - c * PX_PER_CM;
          mark(view, RULER_X, y, RULER_X + (c % 10 ? 4 : 7), y, COLORS.mark);
          if (c % 10 === 0) text(view, 'ap-muted', RULER_X - 4, y + 3.5, String(c), 'end');
        }
        text(view, 'ap-muted', RULER_X, TOP_Y - 1, 'cm', 'middle');

        // ---- level line and column heights
        mark(view, RULER_X + 10, LEVEL_Y, 304, LEVEL_Y, COLORS.level, 1.2, '5 3');
        dimension(view, LEFT.x - LEFT.r - 9, y1, LEVEL_Y);
        const mid1 = Math.min((y1 + LEVEL_Y) / 2, LEVEL_Y - 16);
        text(view, 'ap-strong', LEFT.x - LEFT.r - 15, mid1 + 4, `${cm1} cm`, 'end', light.color);
        dimension(view, RIGHT.x + RIGHT.r + 9, y2, LEVEL_Y);
        const mid2 = Math.min((y2 + LEVEL_Y) / 2, LEVEL_Y - 16);
        text(view, 'ap-strong', RIGHT.x + RIGHT.r + 16, mid2 + 4, `${cm2} cm`, 'start', heavy.color);

        // ---- equal pressure on the level line
        for (const x of [LEFT.x, RIGHT.x]) view.ball(at(x, LEVEL_Y), 3.5, COLORS.level, { bias: 500 });
        text(view, 'ap-text', LEFT.x - LEFT.r - 8, LEVEL_Y + 18, `p = ${fixed(p1, 0)} Pa`, 'end', COLORS.level);
        text(view, 'ap-text', RIGHT.x + RIGHT.r + 8, LEVEL_Y + 18, `p = ${fixed(p2, 0)} Pa`, 'start', COLORS.level);

        // ---- names
        text(view, 'ap-strong', LEFT.x, 34, single ? 'air' : light.name, 'middle', light.color);
        text(view, 'ap-strong', RIGHT.x, 34, heavy.name, 'middle', heavy.color);

        // ---- magnified copy of a short mercury column
        if (heavyKey === 'mercury') {
          const { x, base, top, radius, zoom } = INSET;
          const high = base - h2 * 100 * PX_PER_CM * zoom;
          column(view, x, base + 8, high, radius, heavy.color);
          glass(view, x, base + 8, top, radius);
          mark(view, x - radius - 10, base, x + radius + 24, base, COLORS.level, 1.2, '5 3');
          dimension(view, x + radius + 10, high, base);
          text(view, 'ap-muted', x + 4, top - 22, 'kolom raksa', 'middle');
          text(view, 'ap-muted', x + 4, top - 10, `tinggi diperbesar ${zoom}×`, 'middle');
        }
      };
      picture.redraw();

      rich(layer, 'ap-muted', 200, 276, `Garis hijau: ${single ? 'garis acuan' : 'bidang batas'}. Tekanan di garis ini sama di kedua kaki.`, 'middle');
      rich(layer, 'ap-muted', 200, 291, 'Tinggi kolom sesuai penggaris. Lebar pipa tidak memengaruhi hasil.', 'middle');

      readout = single
        ? {
            formulaHtml:
              `h<sub>kiri</sub> = h<sub>kanan</sub> = <b>${cm1} cm</b>` +
              `<br>p = ρ g h = ${fixed(light.rho, 1)} kg/m³ × 9,80665 m/s² × ${fixed(h1, 2)} m = <b>${fixed(p1, 0)} Pa</b>`,
            items: [
              { label: 'Tinggi air di atas garis acuan, kaki kiri (lebar)', value: cm1, unit: 'cm' },
              { label: 'Tinggi air di atas garis acuan, kaki kanan (sempit)', value: cm2, unit: 'cm' },
              { label: 'Tekanan di garis acuan, kaki kiri', value: fixed(p1, 0), unit: 'Pa' },
              { label: 'Tekanan di garis acuan, kaki kanan', value: fixed(p2, 0), unit: 'Pa' },
              { label: 'Massa jenis air (ρ)', value: fixed(light.rho, 1), unit: 'kg/m³' },
            ],
            note: `Tinggi diukur dari garis acuan hijau, bukan dari dasar pipa. Tekanan di sini hanya dari zat cair. Udara menekan kedua permukaan sama kuat, jadi tidak mengubah hasil. Permukaan tetap sama tinggi walaupun lebar dan bentuk kedua kaki berbeda. ${ROUNDING_NOTE}`,
          }
        : {
            formulaHtml:
              `ρ<sub>${light.name}</sub> × h<sub>${light.name}</sub> = ρ<sub>${heavy.name}</sub> × h<sub>${heavy.name}</sub>` +
              `<br>h<sub>${heavy.name}</sub> = ${fixed(light.rho, 1)} kg/m³ × ${cm1} cm / ${fixed(heavy.rho, 1)} kg/m³ = <b>${cm2} cm</b>`,
            items: [
              { label: `Tinggi kolom ${light.name}`, value: cm1, unit: 'cm' },
              { label: `Tinggi kolom ${heavy.name}`, value: cm2, unit: 'cm' },
              { label: `Tekanan di bidang batas, sisi ${light.name}`, value: fixed(p1, 0), unit: 'Pa' },
              { label: `Tekanan di bidang batas, sisi ${heavy.name}`, value: fixed(p2, 0), unit: 'Pa' },
              { label: `Massa jenis ${light.name}`, value: fixed(light.rho, 1), unit: 'kg/m³' },
              { label: `Massa jenis ${heavy.name}`, value: fixed(heavy.rho, 1), unit: 'kg/m³' },
            ],
            note: `Tinggi diukur dari bidang batas kedua zat cair. Tekanan di sini hanya dari zat cair; udara menekan kedua permukaan sama kuat. ${heavyKey === 'mercury' ? 'Massa jenis raksa memakai nilai pada 0 °C; massa jenis lain dibulatkan.' : 'Massa jenis adalah nilai tabel yang dibulatkan.'} ${ROUNDING_NOTE}`,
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
