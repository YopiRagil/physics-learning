// Dasar level: steady conduction through a rod whose ends are held at a hot temperature and at 20 °C. Static scene: the rod
// (length to scale, diameter on its own scale for its cross-section area) colored from hot to cold, a heat-flow arrow whose thickness
// follows a log scale, and the temperature along the rod on a graph sharing the rod's horizontal scale.
import { formatFixed } from '../../../core/format';
import { conductionPower, conductionResistance } from '../../../core/physics/heat-transfer';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ROD_MATERIALS, arrowEl, findMaterial, kText, mountSvg, px, sig3, tempColor } from './view';

const COLD_END = 20; // °C, fixed
const X0 = 44; // x of the hot end (0 m)
const PX_PER_M = 300;
const ROD_Y = 70;
const PX_PER_CM = 6; // rod diameter scale
const GRAPH = { top: 172, bottom: 250, tMax: 100 };
const GRADIENT_ID = 'ht-rod-gradient';

export interface ConductionValues {
  material: string;
  /** Rod length, m. */
  length: number;
  /** Cross-section area, cm². */
  area: number;
  /** Hot end temperature, °C. */
  hot: number;
}

/** Pure physics for this scene (core/physics/heat-transfer.ts). */
export function computeConduction({ material, length, area, hot }: ConductionValues) {
  const m = findMaterial(ROD_MATERIALS, material);
  const areaM2 = area * 1e-4;
  const deltaT = hot - COLD_END;
  return {
    material: m,
    areaM2,
    deltaT,
    resistance: conductionResistance(m.k, areaM2, length),
    power: conductionPower(m.k, areaM2, length, deltaT),
    gradient: deltaT / length,
    middle: (hot + COLD_END) / 2,
  };
}

export function createScene(host: HTMLElement): Scene<ConductionValues> {
  const { root, svg } = mountSvg(host, 'Batang yang ujungnya panas dan dingin, dengan aliran kalor dan grafik suhu sepanjang batang');

  const gradient = svgEl('linearGradient', { id: GRADIENT_ID, x1: 0, x2: 1, y1: 0, y2: 0 });
  const stopHot = svgEl('stop', { offset: '0%' });
  const stopCold = svgEl('stop', { offset: '100%', 'stop-color': tempColor(0) });
  gradient.append(stopHot, stopCold);
  const defs = svgEl('defs');
  defs.append(gradient);

  const title = svgEl('text', { class: 'ht-muted', x: 10, y: 14 });
  const hotBlock = svgEl('rect', { x: 14, y: 40, width: X0 - 14, height: 60, rx: 3, stroke: COLORS.hot, 'fill-opacity': 0.85 });
  const coldBlock = svgEl('rect', { y: 40, width: 30, height: 60, rx: 3, fill: tempColor(0), stroke: COLORS.cold, 'fill-opacity': 0.85 });
  const hotLabel = svgEl('text', { class: 'ht-strong', x: 29, y: 34, 'text-anchor': 'middle' });
  const coldLabel = svgEl('text', { class: 'ht-strong', y: 34, 'text-anchor': 'middle' }, `${COLD_END} °C`);
  const rod = svgEl('rect', { class: 'ht-rod', x: X0, fill: `url(#${GRADIENT_ID})` });
  const lengthLabel = svgEl('text', { class: 'ht-muted', y: 108, 'text-anchor': 'middle' });
  const arrow = arrowEl(COLORS.heat);
  const powerLabel = svgEl('text', { class: 'ht-text', x: 200, y: 148, 'text-anchor': 'middle' });

  const line = svgEl('line', { class: 'ht-profile', x1: X0 });
  const endGuide = svgEl('line', { class: 'ht-dash', y1: GRAPH.top, y2: GRAPH.bottom });
  const midDot = svgEl('circle', { r: 3.5, fill: COLORS.profile, stroke: '#0f172a', 'stroke-width': 0.8 });
  const midLabel = svgEl('text', { class: 'ht-text ht-halo', x: X0 + PX_PER_M - 4, y: GRAPH.top + 16, 'text-anchor': 'end' });
  const formula = svgEl('text', { class: 'ht-text', x: 200, y: 288, 'text-anchor': 'middle' });

  const yOf = (t: number): number => GRAPH.bottom - (t / GRAPH.tMax) * (GRAPH.bottom - GRAPH.top);
  svg.append(defs, title, hotBlock, coldBlock, hotLabel, coldLabel, lengthLabel, rod, arrow, powerLabel);
  for (let t = 0; t <= GRAPH.tMax; t += 20) {
    svg.append(
      svgEl('line', { class: 'ht-grid', x1: X0, x2: X0 + PX_PER_M, y1: yOf(t), y2: yOf(t) }),
      svgEl('text', { class: 'ht-muted', x: X0 - 5, y: yOf(t) + 3.5, 'text-anchor': 'end' }, String(t)),
    );
  }
  for (const [m, text] of [[0, '0'], [0.5, '0,5'], [1, '1,0 m']] as const) {
    svg.append(svgEl('text', { class: 'ht-muted', x: X0 + m * PX_PER_M, y: GRAPH.bottom + 13, 'text-anchor': m === 0 ? 'start' : 'middle' }, text));
  }
  svg.append(
    svgEl('text', { class: 'ht-muted', x: X0 - 5, y: GRAPH.top - 8, 'text-anchor': 'end' }, 'T (°C)'),
    svgEl('text', { class: 'ht-muted', x: X0 + PX_PER_M, y: GRAPH.top - 8, 'text-anchor': 'end' }, 'Suhu sepanjang batang (x dari ujung panas)'),
    svgEl('line', { class: 'ht-axis', x1: X0, x2: X0, y1: GRAPH.top, y2: GRAPH.bottom }),
    svgEl('line', { class: 'ht-axis', x1: X0, x2: X0 + PX_PER_M, y1: GRAPH.bottom, y2: GRAPH.bottom }),
    endGuide, line, midDot, midLabel, formula,
  );

  let readout: Readout;

  function update(values: ConductionValues): Readout {
    const { length, area, hot } = values;
    const r = computeConduction(values);
    const rodEnd = X0 + length * PX_PER_M;
    const hotFraction = (hot - COLD_END) / (100 - COLD_END);

    title.textContent = `Batang ${r.material.name.toLowerCase()} (k ≈ ${kText(r.material.k)} W/(m·K)), keadaan tunak`;
    hotBlock.setAttribute('fill', tempColor(hotFraction));
    stopHot.setAttribute('stop-color', tempColor(hotFraction));
    hotLabel.textContent = `${formatFixed(hot, 0)} °C`;
    coldBlock.setAttribute('x', px(rodEnd));
    coldLabel.setAttribute('x', px(rodEnd + 15));

    const diameter = Math.sqrt((4 * area) / Math.PI) * PX_PER_CM;
    rod.setAttribute('y', px(ROD_Y - diameter / 2));
    rod.setAttribute('width', px(rodEnd - X0));
    rod.setAttribute('height', px(diameter));
    lengthLabel.setAttribute('x', px(Math.max(72, (X0 + rodEnd) / 2)));
    lengthLabel.textContent = `L = ${formatFixed(length, 1)} m, A = ${formatFixed(area, 0)} cm²`;

    // Arrow thickness on a log scale: 1e-5 W -> 1.5 px, 1e3 W -> 14 px.
    const thickness = Math.min(14, Math.max(1.5, 1.5 + (12.5 * (Math.log10(r.power) + 5)) / 8));
    const arrowY = 124;
    arrow.setAttribute('points', arrowPoints(X0 + 4, arrowY, Math.max(X0 + 24, rodEnd - 4), arrowY, thickness));
    powerLabel.textContent = `Laju kalor P = ${sig3(r.power)} W (tebal panah: skala log)`;

    line.setAttribute('y1', px(yOf(hot)));
    line.setAttribute('x2', px(rodEnd));
    line.setAttribute('y2', px(yOf(COLD_END)));
    endGuide.setAttribute('x1', px(rodEnd));
    endGuide.setAttribute('x2', px(rodEnd));
    const midX = (X0 + rodEnd) / 2;
    midDot.setAttribute('cx', px(midX));
    midDot.setAttribute('cy', px(yOf(r.middle)));
    midLabel.textContent = `titik tengah ${formatFixed(r.middle, 1)} °C, gradien ${sig3(r.gradient)} K/m`;
    formula.textContent = `R = L/(kA) = ${sig3(r.resistance)} K/W,  P = ΔT/R = ${sig3(r.power)} W`;

    const areaM2 = formatFixed(r.areaM2, 4);
    readout = {
      formulaHtml:
        `R = L / (k A) = ${formatFixed(length, 1)} m / (${kText(r.material.k)} W/(m·K) × ${areaM2} m²) = <b>${sig3(r.resistance)} K/W</b><br>` +
        `P = k A ΔT / L = ΔT / R = ${formatFixed(r.deltaT, 0)} K / ${sig3(r.resistance)} K/W = <b>${sig3(r.power)} W</b><br>` +
        `Gradien suhu ΔT / L = ${formatFixed(r.deltaT, 0)} K / ${formatFixed(length, 1)} m = <b>${sig3(r.gradient)} K/m</b>`,
      items: [
        { label: 'Bahan', value: r.material.name },
        { label: 'Konduktivitas termal (k, dibulatkan)', value: kText(r.material.k), unit: 'W/(m·K)' },
        { label: 'Panjang batang (L)', value: formatFixed(length, 1), unit: 'm' },
        { label: 'Luas penampang (A)', value: `${formatFixed(area, 0)} cm² = ${areaM2}`, unit: 'm²' },
        { label: 'Beda suhu ujung (ΔT = Tpanas − 20 °C)', value: formatFixed(r.deltaT, 0), unit: 'K' },
        { label: 'Hambatan termal (R = L/(kA))', value: sig3(r.resistance), unit: 'K/W' },
        { label: 'Laju kalor (P = ΔT/R)', value: sig3(r.power), unit: 'W' },
        { label: 'Gradien suhu (ΔT/L)', value: sig3(r.gradient), unit: 'K/m' },
        { label: 'Suhu di tengah batang', value: formatFixed(r.middle, 1), unit: '°C' },
      ],
      note:
        'Nilai k adalah nilai buku teks yang dibulatkan. Keadaan tunak: suhu tiap titik batang tidak berubah lagi, dan kalor yang masuk di ujung panas sama dengan yang keluar di ujung dingin. Kalor yang keluar lewat sisi batang diabaikan. Beda suhu 1 K sama dengan beda 1 °C. Tebal panah memakai skala log.',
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
