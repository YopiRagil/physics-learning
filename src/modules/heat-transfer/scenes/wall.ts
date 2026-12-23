// Menengah level: a wall (area 2.0 m²) whose inner face is held at a set temperature, losing heat to outside air at 0 °C
// through a convective air film. Wall and film are two thermal resistances in series. Static scene: a solid piece of
// wall with its thickness to scale; on its cut front side the temperature profile (straight inside the wall, a drop across the film),
// arrows for the moving air outside, and a bar showing how the temperature difference is shared between wall and film.
import { formatFixed } from '../../../core/format';
import { wallWithFilm } from '../../../core/physics/heat-transfer';
import { BEHIND, createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, WALL_MATERIALS, findAir, findMaterial, kText, mountSvg, px, sig3 } from './view';

const AREA = 2.0; // m², fixed
const OUTSIDE = 0; // °C, fixed
// Picture in px around its middle: x across the wall, y = 0 at 0 °C, z = 0 on the cut front side.
const LEFT = -168;
const RIGHT = 182;
const WALL_X0 = -78;
const PX_PER_CM = 4;
const FILM = 36; // px, drawn width of the air film (illustration only)
const DEPTH = 80;
const PX_PER_DEGREE = 1.68;
const WALL_TOP = 162;
const BAR = { x0: 40, x1: 360, y: 252, h: 10 };

const WALL_FILL: Record<string, string> = { brick: '#b45309', glass: '#5eead4', wood: '#a16207', styrofoam: '#e2e8f0' };
const WIND_LINES: Record<string, number> = { still: 0, breeze: 3, wind: 6 };
const WIND_TOP = 150; // height of the highest wind arrow tip
const LABEL_CHAR_PX = 6; // generous width estimate per character of 11 px text

export interface WallValues {
  material: string;
  /** Wall thickness, cm. */
  thickness: number;
  air: string;
  /** Inner face temperature, °C. */
  inside: number;
}

/** Pure physics for this scene (core/physics/heat-transfer.ts). */
export function computeWall({ material, thickness, air, inside }: WallValues) {
  const m = findMaterial(WALL_MATERIALS, material);
  const a = findAir(air);
  const flow = wallWithFilm(m.k, thickness / 100, AREA, a.h, inside, OUTSIDE);
  return { material: m, air: a, ...flow, total: flow.wallResistance + flow.filmResistance, deltaT: inside - OUTSIDE };
}

export function createScene(host: HTMLElement): Scene<WallValues> {
  const { root, svg } = mountSvg(host, 'Penampang dinding dengan lapisan udara luar dan profil suhu dari dalam ke luar');

  const title = svgEl('text', { class: 'ht-muted', x: 10, y: 14 });
  const windLabel = svgEl('text', { class: 'ht-muted', x: 388, y: 48, 'text-anchor': 'end' });
  const barWall = svgEl('rect', { x: BAR.x0, y: BAR.y, height: BAR.h });
  const barFilm = svgEl('rect', { y: BAR.y, height: BAR.h, fill: COLORS.cold });
  const shareText = svgEl('text', { class: 'ht-text', x: 200, y: 279, 'text-anchor': 'middle' });
  const formula = svgEl('text', { class: 'ht-text', x: 200, y: 294, 'text-anchor': 'middle' });

  svg.append(
    title,
    svgEl('text', { class: 'ht-strong', x: 388, y: 34, 'text-anchor': 'end' }, `Udara luar ${OUTSIDE} °C`),
    windLabel, barWall, barFilm, svgEl('rect', { class: 'ht-frame', x: BAR.x0, y: BAR.y, width: BAR.x1 - BAR.x0, height: BAR.h }),
    shareText, formula,
  );

  const picture = createPicture3d(svg, { cx: 206, cy: 226, scale: 1, yaw: 0, pitch: 0.26 }, (view) => {
    const { thickness, inside } = values;
    const r = computeWall(values);
    const color = WALL_FILL[r.material.id] ?? '#94a3b8';
    const wallX1 = WALL_X0 + Math.max(2, thickness * PX_PER_CM);
    const filmX1 = wallX1 + FILM;
    const yOf = (t: number): number => t * PX_PER_DEGREE;
    const onCut = (x: number, t: number): Vec3 => [x, yOf(t), 0];

    floor(view, LEFT, RIGHT, 0, DEPTH, '#334155', -DEPTH / 2, 5);
    view.box([(WALL_X0 + wallX1) / 2, WALL_TOP / 2, -DEPTH / 2], [wallX1 - WALL_X0, WALL_TOP, DEPTH], color, { bias: -500 });
    view.box([(wallX1 + filmX1) / 2, WALL_TOP / 2, -DEPTH / 2], [FILM, WALL_TOP, DEPTH], COLORS.cold, { bias: BEHIND / 2, opacity: 0.2 });
    view.label([WALL_X0, WALL_TOP, -DEPTH], 'ht-strong', 'Ruang dalam', { dx: -14, dy: -4, anchor: 'end' });
    view.label([Math.max(WALL_X0 + 20, (WALL_X0 + wallX1) / 2), WALL_TOP, -DEPTH], 'ht-strong', 'Dinding', { dy: -4 });
    view.label([(wallX1 + filmX1) / 2, -5, 0], 'ht-muted', 'lapisan udara', { dy: 12 });

    // temperature scale and profile on the cut side
    for (let t = 0; t <= 90; t += 30) {
      view.line([onCut(LEFT, t), onCut(RIGHT, t)], '#94a3b8', 0.6, { bias: 200, opacity: 0.35 });
      view.label(onCut(LEFT, t), 'ht-muted', String(t), { dx: -5, dy: 3.5, anchor: 'end' });
    }
    view.line([onCut(LEFT, 0), onCut(LEFT, 94)], '#94a3b8', 1.2, { bias: 200 });
    view.label(onCut(LEFT, 94), 'ht-muted', '°C', { dx: -5, dy: -4, anchor: 'end' });
    view.line([onCut(LEFT, inside), onCut(WALL_X0, inside), onCut(wallX1, r.surfaceTemperature), onCut(filmX1, OUTSIDE), onCut(RIGHT, OUTSIDE)], COLORS.profile, 2.8, { bias: 400 });
    view.label(onCut(LEFT, inside), 'ht-text', `${formatFixed(inside, 0)} °C`, { dx: 6, dy: -6, anchor: 'start' });
    view.ball(onCut(wallX1, r.surfaceTemperature), 4, COLORS.profile, { bias: 500 });
    const labelText = `permukaan luar ${formatFixed(r.surfaceTemperature, 2)} °C`;
    view.label(onCut(wallX1, r.surfaceTemperature), 'ht-text', labelText, { dx: 6, dy: -8, anchor: 'start' });

    // The surface label can reach the wind when the surface is hot (thin walls only); then the arrows start right of the label.
    const count = WIND_LINES[r.air.id] ?? 0;
    const length = 40 + count * 8;
    const labelInBand = yOf(r.surfaceTemperature) + 24 > WIND_TOP - 14 - length;
    const windX0 = Math.max(filmX1 + 12, labelInBand ? Math.min(wallX1 + 6 + labelText.length * LABEL_CHAR_PX, RIGHT - 40) : 0);
    for (let i = 0; i < count; i += 1) {
      const x = windX0 + ((RIGHT - 8 - windX0) * (i + 0.5)) / count;
      const top = WIND_TOP - (i % 2) * 14;
      const z = i % 2 === 0 ? -20 : -60;
      view.arrow([x, top - length, z], [x, top, z], '#94a3b8', 1.6);
    }
  }, 'ht-halo', { yaw: 0.22, pitch: [0.12, 0.35] });

  let values: WallValues;
  let readout: Readout;

  function update(next: WallValues): Readout {
    values = next;
    const { thickness } = values;
    const r = computeWall(values);
    picture.redraw();

    title.textContent = `Dinding ${r.material.name.toLowerCase()}, ${formatFixed(AREA, 1)} m², k ≈ ${kText(r.material.k)} W/(m·K); h ≈ ${r.air.h} W/(m²·K)`;
    windLabel.textContent = r.air.name;

    const split = BAR.x0 + r.wallShare * (BAR.x1 - BAR.x0);
    barWall.setAttribute('width', px(split - BAR.x0));
    barWall.setAttribute('fill', WALL_FILL[r.material.id] ?? '#94a3b8');
    barFilm.setAttribute('x', px(split));
    barFilm.setAttribute('width', px(BAR.x1 - split));
    shareText.textContent = `ΔT jatuh di dinding ${formatFixed(r.wallShare * 100, 1)} %, di lapisan udara ${formatFixed((1 - r.wallShare) * 100, 1)} %`;
    formula.textContent = `P = ΔT/(R dinding + R udara) = ${formatFixed(r.deltaT, 0)} K / ${sig3(r.total)} K/W = ${formatFixed(r.power, 1)} W`;

    readout = {
      formulaHtml:
        `R<sub>dinding</sub> = L / (k A) = ${formatFixed(thickness / 100, 3)} m / (${kText(r.material.k)} W/(m·K) × ${formatFixed(AREA, 1)} m²) = <b>${sig3(r.wallResistance)} K/W</b><br>` +
        `R<sub>udara</sub> = 1 / (h A) = 1 / (${r.air.h} W/(m²·K) × ${formatFixed(AREA, 1)} m²) = <b>${sig3(r.filmResistance)} K/W</b><br>` +
        `P = ΔT / (R<sub>dinding</sub> + R<sub>udara</sub>) = ${formatFixed(r.deltaT, 0)} K / ${sig3(r.total)} K/W = <b>${formatFixed(r.power, 1)} W</b><br>` +
        `T<sub>permukaan</sub> = T<sub>dalam</sub> − P R<sub>dinding</sub> = <b>${formatFixed(r.surfaceTemperature, 2)} °C</b>, porsi ΔT di dinding = R<sub>dinding</sub> / R<sub>total</sub> = <b>${formatFixed(r.wallShare * 100, 1)} %</b>`,
      items: [
        { label: 'Bahan dinding', value: r.material.name },
        { label: 'Konduktivitas termal (k, dibulatkan)', value: kText(r.material.k), unit: 'W/(m·K)' },
        { label: 'Tebal dinding (L)', value: `${formatFixed(thickness, 1)} cm = ${formatFixed(thickness / 100, 3)}`, unit: 'm' },
        { label: 'Koefisien konveksi udara luar (h, orde besar)', value: String(r.air.h), unit: 'W/(m²·K)' },
        { label: 'Luas dinding (A, tetap)', value: formatFixed(AREA, 1), unit: 'm²' },
        { label: 'Beda suhu (ΔT = Tdalam − 0 °C)', value: formatFixed(r.deltaT, 0), unit: 'K' },
        { label: 'Hambatan dinding (R = L/(kA))', value: sig3(r.wallResistance), unit: 'K/W' },
        { label: 'Hambatan lapisan udara (R = 1/(hA))', value: sig3(r.filmResistance), unit: 'K/W' },
        { label: 'Hambatan total (seri)', value: sig3(r.total), unit: 'K/W' },
        { label: 'Laju kalor keluar (P)', value: formatFixed(r.power, 1), unit: 'W' },
        { label: 'Suhu permukaan luar dinding', value: formatFixed(r.surfaceTemperature, 2), unit: '°C' },
        { label: 'Porsi ΔT yang jatuh di dinding', value: formatFixed(r.wallShare * 100, 1), unit: '%' },
      ],
      note:
        'Nilai k dan h adalah nilai buku teks yang dibulatkan; h hanya orde besar, karena konveksi sebenarnya bergantung pada bentuk permukaan dan aliran udara. Suhu muka dalam dinding dianggap tetap, dan lebar lapisan udara di gambar hanya gambaran. Keadaan tunak: laju kalor lewat dinding sama dengan laju kalor ke udara luar.',
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
