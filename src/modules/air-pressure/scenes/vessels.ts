// Dasar level: a U-tube with a wide left arm and a narrow right arm. One liquid stands at the same height in both arms; with two
// immiscible liquids the lighter one stands in the left arm on top of the heavier one. Heights are drawn to scale (5 px per cm)
// from the interface level, with a ruler in cm; a short mercury column is repeated in a 4x magnified inset. The widths and the
// bottom of the tube are schematic. Numbers come from core/physics/air-pressure.ts. Static scene.
import { columnPressure, heavyColumnHeight, type LiquidKey } from '../../../core/physics/air-pressure';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, LIQUIDS, ROUNDING_NOTE, dimension, fixed, line, mountSvg, path, px, rect, rich, sig4 } from './view';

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
const LEFT = { x0: 112, x1: 172 };
const RIGHT = { x0: 226, x1: 248 };
const TOP_Y = 46;
const BEND_Y = 236;
const BOTTOM_Y = 256;
const RULER_X = 30;
const INSET = { x: 308, y: 62, width: 76, height: 76, zoom: 4 };

export function createScene(host: HTMLElement): Scene<VesselsValues> {
  const { root, svg } = mountSvg(
    host,
    'Pipa U dengan kaki kiri lebar dan kaki kanan sempit berisi satu atau dua zat cair, garis mendatar di bidang batas, tinggi kedua kolom, dan tekanan di kedua kaki',
  );
  const layer = svgEl('g');
  svg.append(layer);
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

      // ---- liquids
      const lower = `M${LEFT.x0},${LEVEL_Y} V${BOTTOM_Y} H${RIGHT.x1} V${px(y2)} H${RIGHT.x0} V${BEND_Y} H${LEFT.x1} V${LEVEL_Y} Z`;
      layer.append(svgEl('path', { d: lower, fill: heavy.color }));
      rect(layer, LEFT.x0, y1, LEFT.x1 - LEFT.x0, LEVEL_Y - y1, light.color);

      // ---- glass
      path(layer, 'ap-glass', `M${LEFT.x0},${TOP_Y} V${BOTTOM_Y} H${RIGHT.x1} V${TOP_Y}`);
      path(layer, 'ap-glass', `M${LEFT.x1},${TOP_Y} V${BEND_Y} H${RIGHT.x0} V${TOP_Y}`);

      // ---- ruler, cm above the level line
      line(layer, 'ap-dim', RULER_X, LEVEL_Y, RULER_X, LEVEL_Y - 30 * PX_PER_CM);
      for (let c = 0; c <= 30; c += 5) {
        const y = LEVEL_Y - c * PX_PER_CM;
        line(layer, 'ap-dim', RULER_X, y, RULER_X + (c % 10 ? 4 : 7), y);
        if (c % 10 === 0) rich(layer, 'ap-muted', RULER_X - 4, y + 3.5, String(c), 'end');
      }
      rich(layer, 'ap-muted', RULER_X, TOP_Y - 1, 'cm', 'middle');

      // ---- level line and column heights
      line(layer, 'ap-level', RULER_X + 10, LEVEL_Y, 304, LEVEL_Y);
      dimension(layer, LEFT.x0 - 9, y1, LEVEL_Y);
      const mid1 = Math.min((y1 + LEVEL_Y) / 2, LEVEL_Y - 16);
      rich(layer, 'ap-strong', LEFT.x0 - 15, mid1 + 4, `${cm1} cm`, 'end', light.color);
      dimension(layer, RIGHT.x1 + 9, y2, LEVEL_Y);
      const mid2 = Math.min((y2 + LEVEL_Y) / 2, LEVEL_Y - 16);
      rich(layer, 'ap-strong', RIGHT.x1 + 16, mid2 + 4, `${cm2} cm`, 'start', heavy.color);

      // ---- equal pressure on the level line
      for (const x of [(LEFT.x0 + LEFT.x1) / 2, (RIGHT.x0 + RIGHT.x1) / 2]) {
        layer.append(svgEl('circle', { cx: px(x), cy: LEVEL_Y, r: 3.5, fill: COLORS.level, stroke: '#0f172a' }));
      }
      rich(layer, 'ap-text', LEFT.x0 - 8, LEVEL_Y + 18, `p = ${fixed(p1, 0)} Pa`, 'end', COLORS.level);
      rich(layer, 'ap-text', RIGHT.x1 + 8, LEVEL_Y + 18, `p = ${fixed(p2, 0)} Pa`, 'start', COLORS.level);

      // ---- names
      rich(layer, 'ap-strong', (LEFT.x0 + LEFT.x1) / 2, 34, single ? 'air' : light.name, 'middle', light.color);
      rich(layer, 'ap-strong', (RIGHT.x0 + RIGHT.x1) / 2, 34, heavy.name, 'middle', heavy.color);
      rich(
        layer,
        'ap-text',
        200,
        15,
        single ? 'Satu zat cair: permukaan di kedua kaki sama tinggi' : `Kolom ${light.name} lebih tinggi daripada kolom ${heavy.name}`,
        'middle',
      );

      // ---- magnified inset for a short mercury column
      if (heavyKey === 'mercury') {
        const { x, y, width, height, zoom } = INSET;
        const base = y + height - 12;
        const top = base - h2 * 100 * PX_PER_CM * zoom;
        layer.append(svgEl('rect', { x, y, width, height, rx: 4, fill: 'none', stroke: 'var(--c-stage-muted)' }));
        rect(layer, x + 16, top, 22, base - top, heavy.color);
        path(layer, 'ap-glass', `M${x + 16},${y + 8} V${base + 5} M${x + 38},${y + 8} V${base + 5}`);
        rect(layer, x + 16, base, 22, 5, heavy.color);
        line(layer, 'ap-level', x + 5, base, x + width - 5, base);
        dimension(layer, x + 47, top, base);
        rich(layer, 'ap-muted', x + width / 2, y - 17, 'kolom raksa', 'middle');
        rich(layer, 'ap-muted', x + width / 2, y - 5, `tinggi diperbesar ${zoom}×`, 'middle');
      }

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
