// Lanjut level: energy bands of a solid. The learner picks a material and the temperature; the scene draws the valence and
// conduction bands with the gap Eg to scale (30 px per eV), the thermal energy k T, the carrier factor exp(-Eg / 2kT) on a log
// meter and relative to 300 K, the cutoff wavelength h c / Eg, and the class by Eg. The gap is kept at its 300 K value for
// every temperature (a stated simplification). Static scene: it redraws when a slider changes.
import { formatFixed, formatNumber } from '../../../core/format';
import { SOLIDS, carrierFactor, cutoffWavelength, thermalEnergyEv } from '../../../core/physics/atom';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg, photonColor, sci, sig3 } from './view';

/** Rough textbook boundary between semiconductors and insulators, eV (sources give about 3 to 4 eV; it is not sharp). */
export const INSULATOR_GAP_EV = 3;
const REFERENCE_T = 300;
const PX_PER_EV = 30;
const BAND = { x0: 30, x1: 150, valenceTop: 222, height: 34 };
const COL_X = 210;
const METER = { x0: 215, x1: 380, y: 206, logMin: -70, logMax: 0 };
const MAX_DOTS = 10;

export interface BandsValues {
  /** id of a solid in SOLIDS */
  material: string;
  /** K */
  temperature: number;
}

/** Pure physics for this scene: energies in eV, wavelength in nm. */
export function computeBands({ material, temperature }: BandsValues) {
  const solid = SOLIDS.find((s) => s.id === material);
  if (!solid) throw new RangeError(`unknown material ${material}`);
  const kT = thermalEnergyEv(temperature);
  const factor = carrierFactor(solid.gap, temperature);
  return {
    solid,
    kT,
    ratio: solid.gap / kT,
    factor,
    relative: factor / carrierFactor(solid.gap, REFERENCE_T),
    cutoff: cutoffWavelength(solid.gap),
    insulator: solid.gap >= INSULATOR_GAP_EV,
    // picture only: one dot per factor of ten above 1e-13, at most MAX_DOTS
    dots: Math.max(0, Math.min(MAX_DOTS, Math.floor(Math.log10(factor) + 13))),
  };
}

const xOfLog = (log: number): number => METER.x0 + ((Math.max(METER.logMin, Math.min(METER.logMax, log)) - METER.logMin) / (METER.logMax - METER.logMin)) * (METER.x1 - METER.x0);

export function createScene(host: HTMLElement): Scene<BandsValues> {
  const { root, svg } = mountSvg(host, 'Pita valensi dan pita konduksi sebuah zat padat dengan celah pita, elektron yang tereksitasi termal, dan meter faktor pembawa');
  svg.append(svgEl('text', { class: 'at-muted', x: 10, y: 14 }, 'Pita energi (celah berskala, 30 px per eV)'));

  const valence = svgEl('rect', { x: BAND.x0, y: BAND.valenceTop, width: BAND.x1 - BAND.x0, height: BAND.height, rx: 3, fill: '#1e3a8a', stroke: '#60a5fa', 'stroke-width': 1 });
  const conduction = svgEl('rect', { x: BAND.x0, width: BAND.x1 - BAND.x0, height: BAND.height, rx: 3, fill: '#1f2937', stroke: '#94a3b8', 'stroke-width': 1 });
  const conductionLabel = svgEl('text', { class: 'at-muted', x: (BAND.x0 + BAND.x1) / 2, 'text-anchor': 'middle' }, 'pita konduksi');
  const valenceLabel = svgEl('text', { class: 'at-muted', x: (BAND.x0 + BAND.x1) / 2, y: BAND.valenceTop + BAND.height - 5, 'text-anchor': 'middle' }, 'pita valensi');
  svg.append(valence, conduction, conductionLabel, valenceLabel);
  // valence electrons: one row of dots near the top; a hole (hollow) replaces a dot for every electron lifted
  const valenceDots = Array.from({ length: MAX_DOTS }, (_, i) => svgEl('circle', { cx: BAND.x0 + 11 + i * 11, cy: BAND.valenceTop + 9, r: 3 }));
  const conductionDots = Array.from({ length: MAX_DOTS }, (_, i) => svgEl('circle', { cx: BAND.x0 + 11 + i * 11, r: 3, fill: COLORS.electron }));
  svg.append(...valenceDots, ...conductionDots);

  const gapLine = svgEl('line', { stroke: 'var(--c-force)', 'stroke-width': 1.5 });
  const gapTop = svgEl('line', { stroke: 'var(--c-force)', 'stroke-width': 1.5 });
  const gapBottom = svgEl('line', { stroke: 'var(--c-force)', 'stroke-width': 1.5 });
  const gapLabel = svgEl('text', { class: 'at-strong at-halo', x: (BAND.x0 + BAND.x1) / 2, 'text-anchor': 'middle' });
  svg.append(gapLine, gapTop, gapBottom, gapLabel);

  const title = svgEl('text', { class: 'at-strong', x: COL_X, y: 36 });
  const lines = Array.from({ length: 7 }, (_, i) => svgEl('text', { class: 'at-text', x: COL_X, y: 54 + i * 15 }));
  const classText = svgEl('text', { class: 'at-strong', x: COL_X, y: 166 });
  svg.append(title, ...lines, classText);

  svg.append(
    svgEl('text', { class: 'at-muted', x: METER.x0, y: METER.y - 18 }, 'exp(−Eg / 2kT), skala log'),
    svgEl('line', { class: 'at-axis', x1: METER.x0, x2: METER.x1, y1: METER.y, y2: METER.y, 'stroke-width': 2 }),
  );
  for (const log of [-60, -40, -20, 0]) {
    const x = xOfLog(log);
    svg.append(
      svgEl('line', { class: 'at-axis', x1: x, x2: x, y1: METER.y - 3, y2: METER.y + 3 }),
      svgEl('text', { class: 'at-muted', x, y: METER.y + 14, 'text-anchor': log === 0 ? 'end' : 'middle' }, log === 0 ? '1' : `10${log === -60 ? '⁻⁶⁰' : log === -40 ? '⁻⁴⁰' : '⁻²⁰'}`),
    );
  }
  const referenceMark = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 1.5, y1: METER.y - 7, y2: METER.y + 7 });
  const marker = svgEl('polygon', { fill: COLORS.electron });
  svg.append(
    referenceMark, marker,
    svgEl('text', { class: 'at-muted', x: METER.x0, y: METER.y + 28 }, 'segitiga: T dipilih; garis: 300 K'),
    svgEl('text', { class: 'at-muted', x: 10, y: 280 }, 'Titik kuning hanya gambaran: 1 titik tiap ×10 di atas 10⁻¹³.'),
    svgEl('text', { class: 'at-muted', x: 10, y: 294 }, 'Eg dianggap tetap (nilai sekitar 300 K). Konduktor tidak punya celah.'),
  );

  let readout: Readout;

  function update(values: BandsValues): Readout {
    const { temperature } = values;
    const r = computeBands(values);
    const conductionBottom = BAND.valenceTop - r.solid.gap * PX_PER_EV;
    conduction.setAttribute('y', (conductionBottom - BAND.height).toFixed(1));
    conductionLabel.setAttribute('y', (conductionBottom - BAND.height + 12).toFixed(1));
    conductionDots.forEach((dot, i) => {
      dot.setAttribute('cy', (conductionBottom - 9).toFixed(1));
      dot.style.display = i < r.dots ? '' : 'none';
    });
    valenceDots.forEach((dot, i) => {
      const hole = i < r.dots;
      dot.setAttribute('fill', hole ? 'none' : '#93c5fd');
      dot.setAttribute('stroke', hole ? COLORS.electron : 'none');
      dot.setAttribute('stroke-width', '1.2');
    });
    const gx = 158;
    gapLine.setAttribute('x1', String(gx));
    gapLine.setAttribute('x2', String(gx));
    gapLine.setAttribute('y1', conductionBottom.toFixed(1));
    gapLine.setAttribute('y2', String(BAND.valenceTop));
    for (const [el, y] of [[gapTop, conductionBottom], [gapBottom, BAND.valenceTop]] as const) {
      el.setAttribute('x1', String(gx - 4));
      el.setAttribute('x2', String(gx + 4));
      el.setAttribute('y1', y.toFixed(1));
      el.setAttribute('y2', y.toFixed(1));
    }
    gapLabel.setAttribute('y', ((conductionBottom + BAND.valenceTop) / 2 + 4).toFixed(1));
    gapLabel.textContent = `Eg = ${formatFixed(r.solid.gap, 2)} eV`;

    const region = photonColor(r.cutoff);
    const regionText = region.name ? `tampak, ${region.name}` : region.region;
    title.textContent = r.solid.name;
    const texts = [
      `T = ${formatNumber(temperature, 0)} K, kT = ${formatFixed(r.kT, 5)} eV`,
      `Eg / kT = ${formatFixed(r.ratio, 1)}`,
      `exp(−Eg/2kT) = ${sci(r.factor, 1)}`,
      `Relatif ke 300 K: ×${sig3(r.relative)}`,
      `λ batas = hc / Eg = ${formatNumber(r.cutoff, 0)} nm`,
      `(${regionText})`,
      '',
    ];
    lines.forEach((line, i) => { line.textContent = texts[i]; });
    classText.textContent = r.insulator ? 'Isolator pada suhu kamar' : 'Semikonduktor';

    const mx = xOfLog(Math.log10(r.factor));
    marker.setAttribute('points', `${mx.toFixed(1)},${METER.y - 3} ${(mx - 5).toFixed(1)},${METER.y - 12} ${(mx + 5).toFixed(1)},${METER.y - 12}`);
    const rx = xOfLog(Math.log10(carrierFactor(r.solid.gap, REFERENCE_T))).toFixed(1);
    referenceMark.setAttribute('x1', rx);
    referenceMark.setAttribute('x2', rx);

    const trend = temperature > REFERENCE_T
      ? `Pada ${formatNumber(temperature, 0)} K faktornya ${sig3(r.relative)} kali nilai pada 300 K: makin panas, makin banyak elektron yang mendapat cukup energi untuk melompati celah.`
      : temperature < REFERENCE_T
        ? `Pada ${formatNumber(temperature, 0)} K faktornya hanya ${sig3(r.relative)} kali nilai pada 300 K: makin dingin, makin sedikit elektron yang melompati celah.`
        : 'Suhu 300 K adalah acuan, jadi faktor relatifnya 1.';
    const classNote = r.insulator
      ? `Celah ${formatFixed(r.solid.gap, 2)} eV sangat besar dibanding kT, jadi hampir tidak ada elektron di pita konduksi: bahan ini isolator pada suhu kamar. Cahaya tampak tidak cukup untuk melompati celah karena λ batasnya ${formatNumber(r.cutoff, 0)} nm (${regionText}).`
      : `Celahnya kecil, jadi sebagian kecil elektron bisa melompat ke pita konduksi karena getaran termal: bahan ini semikonduktor. Foton dengan λ lebih pendek dari ${formatNumber(r.cutoff, 0)} nm bisa menaikkan elektron melewati celah.`;
    readout = {
      formulaHtml:
        `kT = <b>${formatFixed(r.kT, 5)}</b> eV,   exp(−E<sub>g</sub> / 2kT) = exp(−${formatFixed(r.solid.gap, 2)} / (2 × ${formatFixed(r.kT, 5)})) = <b>${sci(r.factor, 1)}</b><br>` +
        `λ<sub>batas</sub> = h c / E<sub>g</sub> = 1239,84 / ${formatFixed(r.solid.gap, 2)} = <b>${formatNumber(r.cutoff, 0)}</b> nm`,
      items: [
        { label: 'Bahan', value: r.solid.name },
        { label: 'Celah pita (Eg, sekitar 300 K)', value: formatFixed(r.solid.gap, 2), unit: 'eV' },
        { label: 'Suhu (T)', value: formatNumber(temperature, 0), unit: 'K' },
        { label: 'Energi termal (kT)', value: formatFixed(r.kT, 5), unit: 'eV' },
        { label: 'Eg / kT', value: formatFixed(r.ratio, 1) },
        { label: 'Faktor pembawa exp(−Eg / 2kT)', value: sci(r.factor, 1) },
        { label: 'Faktor relatif terhadap 300 K', value: sig3(r.relative) },
        { label: 'Panjang gelombang batas (hc / Eg)', value: formatNumber(r.cutoff, 0), unit: 'nm' },
        { label: 'Golongan menurut Eg', value: r.insulator ? 'isolator pada suhu kamar' : 'semikonduktor' },
      ],
      note: `${classNote} ${trend} Faktor exp(−Eg / 2kT) hanya menunjukkan kecenderungan jumlah pembawa muatan, bukan jumlah sebenarnya. Nilai Eg adalah nilai buku teks yang dibulatkan dan sedikit berubah dengan suhu.`,
      done: true,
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
