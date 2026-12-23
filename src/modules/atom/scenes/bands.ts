// Lanjut level: energy bands of a solid. The learner picks a material and the temperature; the scene draws the valence and
// conduction bands as glass blocks with the electrons as balls and the gap Eg to scale, the thermal energy k T, the carrier factor exp(-Eg / 2kT) on a log
// meter and relative to 300 K, the cutoff wavelength h c / Eg, and the class by Eg. The gap is kept at its 300 K value for
// every temperature (a stated simplification). Static scene: it redraws when a slider changes.
import { formatFixed, formatNumber } from '../../../core/format';
import { SOLIDS, carrierFactor, cutoffWavelength, thermalEnergyEv } from '../../../core/physics/atom';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg, photonColor, sci, sig3 } from './view';

/** Rough textbook boundary between semiconductors and insulators, eV (sources give about 3 to 4 eV; it is not sharp). */
export const INSULATOR_GAP_EV = 3;
const REFERENCE_T = 300;
const PX_PER_EV = 30;
const BAND = { x0: 30, x1: 150, valenceTop: 220, height: 34, depth: 36 };
/** World point for a place on the stage; the picture turns about (92, 140). */
const at = (x: number, y: number, z = 0): Vec3 => [x - 92, 140 - y, z];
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
  svg.append(svgEl('text', { class: 'at-muted', x: 10, y: 14 }, 'Pita energi (lebar celah berskala)'));

  let shown: ReturnType<typeof computeBands>;
  const picture = createPicture3d(svg, { cx: 92, cy: 142, scale: 1, yaw: 0.25, pitch: 0.2 }, (view) => {
    const middle = (BAND.x0 + BAND.x1) / 2;
    const conductionBottom = BAND.valenceTop - shown.solid.gap * PX_PER_EV;
    const size: Vec3 = [BAND.x1 - BAND.x0, BAND.height, BAND.depth];
    const front = BAND.depth / 2;
    view.box(at(middle, BAND.valenceTop + BAND.height / 2), size, '#2563eb', { opacity: 0.6 });
    view.box(at(middle, conductionBottom - BAND.height / 2), size, '#64748b', { opacity: 0.55 });
    view.label(at(middle, BAND.valenceTop + BAND.height - 6, front), 'at-text', 'pita valensi');
    view.label(at(middle, conductionBottom - BAND.height + 12, front), 'at-text', 'pita konduksi');
    // valence electrons: one row near the top; a hole (ring) replaces a ball for every electron lifted
    for (let i = 0; i < MAX_DOTS; i += 1) {
      const x = BAND.x0 + 11 + i * 11;
      const lifted = i < shown.dots;
      if (lifted) {
        view.ball(at(x, conductionBottom - 9), 4, COLORS.electron, { bias: 100 });
        view.line(arc(at(x, BAND.valenceTop + 9), 3.8), COLORS.electron, 1.5, { bias: 100 });
      } else {
        view.ball(at(x, BAND.valenceTop + 9), 4, '#93c5fd', { bias: 100 });
      }
    }
    const gx = BAND.x1 + 9;
    view.line([at(gx, conductionBottom), at(gx, BAND.valenceTop)], COLORS.electron, 1.8);
    for (const y of [conductionBottom, BAND.valenceTop]) view.line([at(gx - 4, y), at(gx + 4, y)], COLORS.electron, 1.8);
    view.label(at(middle, (conductionBottom + BAND.valenceTop) / 2), 'at-strong', `Eg = ${formatFixed(shown.solid.gap, 2)} eV`, { dy: 4 });
  }, 'at-halo', { yaw: 0.35, pitch: [0.05, 0.3] });

  const title = svgEl('text', { class: 'at-strong', x: COL_X, y: 36 });
  const lines = Array.from({ length: 6 }, (_, i) => svgEl('text', { class: 'at-text', x: COL_X, y: 54 + i * 15 }));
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
    shown = r;
    picture.redraw();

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
    reset() {
      picture.resetView();
      if (shown) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
