// Menengah level: a wall (area 2.0 m²) whose inner face is held at a set temperature, losing heat to outside air at 0 °C
// through a convective air film. Wall and film are two thermal resistances in series. Static scene: a cross-section with the
// wall thickness to scale, the temperature profile (straight inside the wall, a drop across the film), wind lines for the air
// choice, and a bar showing how the temperature difference is shared between wall and film.
import { formatFixed } from '../../../core/format';
import { wallWithFilm } from '../../../core/physics/heat-transfer';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, WALL_MATERIALS, findAir, findMaterial, kText, mountSvg, px, sig3 } from './view';

const AREA = 2.0; // m², fixed
const OUTSIDE = 0; // °C, fixed
const AXIS_X = 40;
const WALL_X0 = 130;
const PX_PER_CM = 4;
const FILM = 36; // px, drawn width of the air film (illustration only)
const RIGHT = 390;
const T_BOTTOM = 230; // y of 0 °C
const T_TOP = 64; // y of 90 °C
const BAR = { x0: 40, x1: 360, y: 252, h: 10 };

const WALL_FILL: Record<string, string> = { brick: '#b45309', glass: '#5eead4', wood: '#a16207', styrofoam: '#e2e8f0' };
const WIND_LINES: Record<string, number> = { still: 0, breeze: 3, wind: 6 };
const WIND_TOP = 70; // y of the highest wind arrow tip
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

  const yOf = (t: number): number => T_BOTTOM - (t / 90) * (T_BOTTOM - T_TOP);
  const title = svgEl('text', { class: 'ht-muted', x: 10, y: 14 });
  const wallRect = svgEl('rect', { class: 'ht-wall', x: WALL_X0, y: 44, height: T_BOTTOM - 44 + 4 });
  const film = svgEl('rect', { y: 44, width: FILM, height: T_BOTTOM - 44 + 4, fill: COLORS.cold, 'fill-opacity': 0.15 });
  const wallLabel = svgEl('text', { class: 'ht-strong', y: 36, 'text-anchor': 'middle' }, 'Dinding');
  const filmLabel = svgEl('text', { class: 'ht-muted', y: T_BOTTOM + 13, 'text-anchor': 'middle' }, 'lapisan udara');
  const wind = svgEl('g');
  const windLabel = svgEl('text', { class: 'ht-muted', x: RIGHT - 2, y: 52, 'text-anchor': 'end' });
  const profile = svgEl('polyline', { class: 'ht-profile' });
  const insideLabel = svgEl('text', { class: 'ht-text ht-halo', x: AXIS_X + 6 });
  const surfaceDot = svgEl('circle', { r: 3.5, fill: COLORS.profile, stroke: '#0f172a', 'stroke-width': 0.8 });
  const surfaceLabel = svgEl('text', { class: 'ht-text ht-halo' });
  const barWall = svgEl('rect', { x: BAR.x0, y: BAR.y, height: BAR.h });
  const barFilm = svgEl('rect', { y: BAR.y, height: BAR.h, fill: COLORS.cold });
  const shareText = svgEl('text', { class: 'ht-text', x: 200, y: 279, 'text-anchor': 'middle' });
  const formula = svgEl('text', { class: 'ht-text', x: 200, y: 294, 'text-anchor': 'middle' });

  svg.append(title, svgEl('text', { class: 'ht-strong', x: 85, y: 36, 'text-anchor': 'middle' }, 'Ruang dalam'));
  for (let t = 0; t <= 90; t += 30) {
    svg.append(
      svgEl('line', { class: 'ht-grid', x1: AXIS_X, x2: RIGHT, y1: yOf(t), y2: yOf(t) }),
      svgEl('text', { class: 'ht-muted', x: AXIS_X - 4, y: yOf(t) + 3.5, 'text-anchor': 'end' }, String(t)),
    );
  }
  svg.append(
    svgEl('text', { class: 'ht-muted', x: AXIS_X - 4, y: T_TOP - 10, 'text-anchor': 'end' }, '°C'),
    svgEl('line', { class: 'ht-axis', x1: AXIS_X, x2: AXIS_X, y1: T_TOP - 6, y2: T_BOTTOM }),
    svgEl('text', { class: 'ht-strong', x: RIGHT - 2, y: 36, 'text-anchor': 'end' }, `Udara luar ${OUTSIDE} °C`),
    film, wallRect, wallLabel, filmLabel, wind, windLabel, profile, insideLabel, surfaceDot, surfaceLabel,
    barWall, barFilm, svgEl('rect', { class: 'ht-frame', x: BAR.x0, y: BAR.y, width: BAR.x1 - BAR.x0, height: BAR.h }),
    shareText, formula,
  );

  let readout: Readout;

  function update(values: WallValues): Readout {
    const { thickness, inside } = values;
    const r = computeWall(values);
    const wallX1 = WALL_X0 + Math.max(2, thickness * PX_PER_CM);
    const filmX1 = wallX1 + FILM;

    title.textContent = `Dinding ${r.material.name.toLowerCase()}, ${formatFixed(AREA, 1)} m², k ≈ ${kText(r.material.k)} W/(m·K); h ≈ ${r.air.h} W/(m²·K)`;
    wallRect.setAttribute('width', px(wallX1 - WALL_X0));
    wallRect.setAttribute('fill', WALL_FILL[r.material.id] ?? '#94a3b8');
    wallLabel.setAttribute('x', px(Math.max(150, (WALL_X0 + wallX1) / 2)));
    film.setAttribute('x', px(wallX1));
    filmLabel.setAttribute('x', px(wallX1 + FILM / 2 + 6));

    // The surface label sits just above the surface dot. When it falls inside the wind band (high surface temperature, which only
    // happens for thin walls), the wind lines start right of the label so they never cross it.
    const labelText = `permukaan luar ${formatFixed(r.surfaceTemperature, 2)} °C`;
    const labelX = Math.min(wallX1 + 6, 250);
    const labelY = yOf(r.surfaceTemperature) - 8;
    const labelRight = labelX + labelText.length * LABEL_CHAR_PX;
    surfaceLabel.setAttribute('x', px(labelX));
    surfaceLabel.setAttribute('y', px(labelY));
    surfaceLabel.textContent = labelText;

    wind.replaceChildren();
    const count = WIND_LINES[r.air.id] ?? 0;
    const bandBottom = WIND_TOP + 14 + 40 + count * 8;
    const labelInBand = labelY + 3 > WIND_TOP - 2 && labelY - 11 < bandBottom;
    const windX0 = Math.max(filmX1 + 14, labelInBand ? labelRight + 6 : 0);
    for (let i = 0; i < count; i++) {
      const x = windX0 + ((RIGHT - 14 - windX0) * (i + 0.5)) / count;
      const top = WIND_TOP + (i % 2) * 14;
      const bottom = top + 40 + count * 8;
      wind.append(
        svgEl('line', { class: 'ht-wind', x1: px(x), x2: px(x), y1: bottom, y2: top }),
        svgEl('polyline', { class: 'ht-wind', points: `${px(x - 3)},${top + 5} ${px(x)},${top} ${px(x + 3)},${top + 5}` }),
      );
    }
    windLabel.textContent = r.air.name;

    profile.setAttribute(
      'points',
      [[AXIS_X, inside], [WALL_X0, inside], [wallX1, r.surfaceTemperature], [filmX1, OUTSIDE], [RIGHT, OUTSIDE]]
        .map(([x, t]) => `${px(x)},${px(yOf(t))}`)
        .join(' '),
    );
    insideLabel.setAttribute('y', px(yOf(inside) - 6));
    insideLabel.textContent = `${formatFixed(inside, 0)} °C`;
    surfaceDot.setAttribute('cx', px(wallX1));
    surfaceDot.setAttribute('cy', px(yOf(r.surfaceTemperature)));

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
