// Dasar level: the electromagnetic spectrum on a logarithmic frequency axis (f = 10^x Hz, x = 4 to 22). The learner moves a
// marker along a row of solid blocks, one per band; the scene shows f, the wavelength lambda = c / f, the photon energy h f, the band, the color if visible, example uses
// of the band (one of them drawn as a small solid object, not to scale) and an everyday size to compare lambda with. Static scene (redraws when the slider changes).
// All values come from core/physics/em.ts. Band edges are a convention and are drawn as such.
import { formatSci } from '../../../core/format';
import { BANDS, bandAt, photonEnergy, photonEnergyEv, visibleColor, wavelength } from '../../../core/physics/em';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { formatFrequency, formatLength, formatSig, joined, mountSvg } from './view';

const AXIS_MIN = 4;
const AXIS_MAX = 22;
const BAR = { x: -180, width: 360, height: 24, depth: 26 }; // px, x from the middle of the row
const DECADE = BAR.width / (AXIS_MAX - AXIS_MIN);
/** Visible light, from its low-frequency edge (red) to its high-frequency edge (violet). */
const RAINBOW = ['#ef4444', '#fb923c', '#facc15', '#4ade80', '#3b82f6', '#8b5cf6'];

interface BandStyle {
  shortName: string;
  fill: string;
  examples: [string, string];
}

const BAND_STYLES: Record<string, BandStyle> = {
  radio: { shortName: 'Radio', fill: '#94a3b8', examples: ['Siaran radio AM dan FM', 'dan komunikasi radio.'] },
  microwave: { shortName: 'Mikro', fill: '#fdba74', examples: ['Oven gelombang mikro (2,45 GHz), Wi-Fi (2,4 dan 5 GHz),', 'radar dan komunikasi satelit.'] },
  infrared: { shortName: 'Inframerah', fill: '#f87171', examples: ['Remote kontrol (TV, AC) dan kamera termal', 'yang menangkap pancaran panas.'] },
  visible: { shortName: 'Tampak', fill: '#ffffff', examples: ['Cahaya yang dapat dideteksi mata manusia,', 'hanya pita sempit dari seluruh spektrum.'] },
  ultraviolet: { shortName: 'Ultraungu', fill: '#c4b5fd', examples: ['Lampu ultraungu dan sebagian dari sinar', 'Matahari.'] },
  xray: { shortName: 'Sinar-X', fill: '#67e8f9', examples: ['Rontgen untuk pencitraan medis', '(misalnya foto tulang).'] },
  gamma: { shortName: 'Gamma', fill: '#86efac', examples: ['Berasal dari inti atom dan dari peristiwa', 'astronomi.'] },
};

/** Everyday lengths (m) to compare the wavelength with, longest first. Sizes are approximate orders of magnitude. */
const SIZE_REFERENCES: { size: number; name: string; note: string }[] = [
  { size: 42195, name: 'jarak lari maraton', note: '42 km' },
  { size: 100, name: 'panjang lapangan sepak bola', note: 'sekitar 100 m' },
  { size: 12, name: 'panjang bus besar', note: 'sekitar 12 m' },
  { size: 1.7, name: 'tinggi orang dewasa', note: 'sekitar 1,7 m' },
  { size: 0.1, name: 'lebar telapak tangan', note: 'sekitar 10 cm' },
  { size: 0.01, name: 'lebar kuku jari', note: 'sekitar 1 cm' },
  { size: 1e-4, name: 'tebal selembar kertas', note: 'sekitar 0,1 mm' },
  { size: 7e-6, name: 'diameter sel darah merah', note: 'sekitar 7 μm' },
  { size: 1e-6, name: 'bakteri kecil', note: 'sekitar 1 μm' },
  { size: 1e-7, name: 'virus', note: 'orde 100 nm' },
  { size: 1e-10, name: 'atom', note: 'sekitar 0,1 nm' },
  { size: 1e-14, name: 'inti atom', note: 'orde 10 fm' },
];

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const superscript = (n: number): string => String(n).split('').map((d) => SUPERSCRIPT[Number(d)]).join('');

/** One example of the band as a small solid object around the origin, about 60 px wide. */
const DEVICES: Record<string, (view: View3d) => void> = {
  radio(view) {
    for (const [x, z] of [[-11, -8], [11, -8], [11, 8], [-11, 8]]) view.line([[x, -27, z], [0, 22, 0]], '#cbd5e1', 2.2);
    for (const [level, size] of [[-14, 0.73], [0, 0.45]]) view.line([[-11, -8], [11, -8], [11, 8], [-11, 8], [-11, -8]].map(([x, z]) => [x * size, level, z * size]), '#94a3b8', 1.4);
    view.ball([0, 24, 0], 3.5, '#f87171');
    for (const radius of [13, 24, 35]) view.line(arc([0, 24, 0], radius, 0, 2 * Math.PI, 'level'), '#38bdf8', 1.4, { opacity: 0.8 });
  },
  microwave(view) {
    view.box([0, 0, 0], [66, 38, 34], '#cbd5e1');
    view.face([[-28, -13, 17], [12, -13, 17], [12, 13, 17], [-28, 13, 17]], '#1e293b', { bias: 30 });
    view.line([[16, -13, 17], [16, 13, 17]], '#64748b', 2.5, { bias: 31 });
    for (const y of [9, 1, -7]) view.face([[21, y - 2, 17], [29, y - 2, 17], [29, y + 2, 17], [21, y + 2, 17]], '#475569', { bias: 31 });
  },
  infrared(view) {
    view.box([0, -2, 0], [22, 50, 9], '#475569');
    view.ball([0, 25, 0], 3.5, '#f87171', { bias: 30 });
    for (const y of [14, 5, -4, -13]) for (const x of [-5.5, 0, 5.5]) view.ball([x, y, 5], 1.9, y === 14 ? '#f87171' : '#e2e8f0', { bias: 31 });
  },
  visible(view) {
    view.cylinder([0, -25, 0], 7, 13, '#94a3b8');
    view.ball([0, 4, 0], 18, '#fde047', { bias: 10 });
  },
  ultraviolet(view) {
    for (const y of [-27, 21]) view.cylinder([0, y, 0], 8, 6, '#94a3b8');
    view.cylinder([0, -21, 0], 6.5, 42, '#a78bfa');
  },
  xray(view) {
    view.box([0, 0, 0], [46, 54, 3], '#334155');
    view.face([[-20, -24, 1.5], [20, -24, 1.5], [20, 24, 1.5], [-20, 24, 1.5]], '#0b1220', { bias: 20 });
    // bones of a hand on the film
    for (const [x, tip] of [[-9, 13], [-3, 19], [3, 18], [9, 13]]) for (const [y0, y1] of [[-9, -1], [1, (tip + 1) / 2], [(tip + 5) / 2, tip]]) view.line([[x * 0.75 + (x * 0.25 * (y0 + 9)) / 20, y0, 2], [x * 0.75 + (x * 0.25 * (y1 + 9)) / 20, y1, 2]], '#e2e8f0', 2.6, { bias: 21 });
    view.line([[-7, -14, 2], [-14, -5, 2]], '#e2e8f0', 2.6, { bias: 21 });
    for (const x of [-3, 3]) view.line([[x, -22, 2], [x, -14, 2]], '#e2e8f0', 3, { bias: 21 });
  },
  gamma(view) {
    const spots = [[0, 0, 11], [9, 5, 5], [-9, 5, 5], [6, -8, 5], [-6, -8, 5], [0, 11, 3], [11, -2, -5], [-11, -2, -5], [0, -11, -4], [5, 8, -6], [-5, 8, -6]];
    spots.forEach(([x, y, z], i) => view.ball([x * 1.3, y * 1.3, z * 1.3], 8.5, i % 2 ? '#94a3b8' : '#f87171'));
  },
};

const xOf = (exponent: number): number => BAR.x + (exponent - AXIS_MIN) * DECADE;

interface SpectrumValues {
  exponent: number;
}

interface SpectrumCalc {
  frequency: number;
  lambda: number;
  energyEv: number;
  energyJ: number;
  bandId: string;
  bandName: string;
  color: string | null;
  reference: (typeof SIZE_REFERENCES)[number];
  ratio: number;
}

function compute({ exponent }: SpectrumValues): SpectrumCalc {
  const frequency = 10 ** exponent;
  const lambda = wavelength(frequency);
  const band = bandAt(frequency);
  const reference = SIZE_REFERENCES.reduce((best, r) => (Math.abs(Math.log10(lambda / r.size)) < Math.abs(Math.log10(lambda / best.size)) ? r : best));
  return {
    frequency,
    lambda,
    energyEv: photonEnergyEv(frequency),
    energyJ: photonEnergy(frequency),
    bandId: band.id,
    bandName: band.name,
    color: band.id === 'visible' ? visibleColor(lambda) : null,
    reference,
    ratio: lambda / reference.size,
  };
}

export function createScene(host: HTMLElement): Scene<SpectrumValues> {
  const { root, svg } = mountSvg(host, 'Spektrum elektromagnetik pada skala logaritmik dari gelombang radio sampai sinar gamma dengan penanda frekuensi');

  const freqText = svgEl('text', { class: 'em-big', x: 20, y: 134 });
  const lambdaText = svgEl('text', { class: 'em-big', x: 380, y: 134, 'text-anchor': 'end' });
  const bandText = svgEl('text', { class: 'em-big', x: 20, y: 156 });
  const energyText = svgEl('text', { class: 'em-text', x: 20, y: 176 });
  const exampleTitle = svgEl('text', { class: 'em-muted', x: 20, y: 200 }, 'Contoh pemakaian pita ini:');
  const exampleOne = svgEl('text', { class: 'em-text', x: 20, y: 216 });
  const exampleTwo = svgEl('text', { class: 'em-text', x: 20, y: 231 });
  const sizeTitle = svgEl('text', { class: 'em-muted', x: 20, y: 254 }, 'Panjang gelombang dibanding benda sehari-hari:');
  const sizeText = svgEl('text', { class: 'em-text', x: 20, y: 270 });

  svg.append(
    svgEl('text', { class: 'em-strong', x: 20, y: 14 }, 'Spektrum elektromagnetik (skala logaritmik)'),
    svgEl('text', { class: 'em-muted', x: 200, y: 116, 'text-anchor': 'middle' }, 'Frekuensi f (Hz): tiap langkah pada sumbu = 10 kali lipat'),
    freqText,
    lambdaText,
    bandText,
    energyText,
    exampleTitle,
    exampleOne,
    exampleTwo,
    sizeTitle,
    sizeText,
    svgEl('text', { class: 'em-muted', x: 200, y: 292, 'text-anchor': 'middle' }, 'Batas antarpita adalah konvensi, bukan batas alam.'),
  );

  let values!: SpectrumValues;
  let calc!: SpectrumCalc;

  const row = createPicture3d(svg, { cx: 200, cy: 64, scale: 1, yaw: 0.04, pitch: 0.35 }, (view) => {
    const [top, front] = [BAR.height / 2, BAR.depth / 2];
    for (const band of BANDS) {
      const style = BAND_STYLES[band.id];
      const lo = xOf(Math.max(AXIS_MIN, Math.log10(band.minFrequency || 1)));
      const hi = xOf(Math.min(AXIS_MAX, Math.log10(band.maxFrequency)));
      const middle = (lo + hi) / 2;
      if (band.id === 'visible') {
        const width = (hi - lo) / RAINBOW.length;
        RAINBOW.forEach((color, i) => view.box([lo + (i + 0.5) * width, 0, 0], [width, BAR.height, BAR.depth], color));
        view.line([[middle, top, 0], [middle, top + 14, 0]], '#94a3b8', 1);
        view.label([middle, top + 14, 0], 'em-muted em-halo', 'Cahaya tampak', { dx: 3, dy: -4, anchor: 'end' });
        continue;
      }
      view.box([middle, 0, 0], [hi - lo - 1, BAR.height, BAR.depth], style.fill);
      if (band.id === 'ultraviolet') view.label([lo, top, 0], 'em-muted em-halo', style.shortName, { dx: 8, dy: -8, anchor: 'start' });
      else view.label([middle, 0, front], 'em-onbar', style.shortName, { dy: 4 });
    }
    for (let e = AXIS_MIN; e <= AXIS_MAX; e += 1) {
      view.line([[xOf(e), -top, front], [xOf(e), -top - (e % 2 === 0 ? 6 : 3), front]], '#94a3b8', 1);
      if (e % 2 === 0) view.label([xOf(e), -top - 6, front], 'em-muted em-halo', `10${superscript(e)}`, { dy: 12 });
    }
    view.box([xOf(values.exponent), 0, 2], [2.5, BAR.height + 8, BAR.depth + 6], '#ffffff', { bias: 500 });
  }, '', { yaw: 0.08, pitch: [0.12, 0.5] });
  const device = createPicture3d(svg, { cx: 340, cy: 175, scale: 1, yaw: 0.3, pitch: 0.3 }, (view) => DEVICES[calc.bandId](view), 'em-halo');

  function draw(): void {
    row.redraw();
    device.redraw();
    freqText.textContent = `f = ${formatSci(calc.frequency, 2)} Hz`;
    lambdaText.textContent = `λ = ${joined(formatLength(calc.lambda))}`;
    bandText.textContent = `Pita: ${calc.bandName}${calc.color ? ` (${calc.color})` : ''}`;
    energyText.textContent = `Energi foton: ${formatSig(calc.energyEv)} eV = ${formatSig(calc.energyJ)} J`;
    const [one, two] = BAND_STYLES[calc.bandId].examples;
    exampleOne.textContent = one;
    exampleTwo.textContent = two;
    sizeText.textContent = `≈ ${formatSig(calc.ratio, 2)} × ${calc.reference.name} (${calc.reference.note})`;
  }

  function readout(): Readout {
    const f = formatFrequency(calc.frequency);
    const items = [
      { label: 'Frekuensi (f)', value: f.value, unit: f.unit },
      { label: 'Frekuensi (f), notasi ilmiah', value: formatSci(calc.frequency, 2), unit: 'Hz' },
      { label: 'Panjang gelombang (λ = c / f)', ...formatLength(calc.lambda) },
      { label: 'Energi foton (E = h f)', value: formatSig(calc.energyEv), unit: 'eV' },
      { label: 'Energi foton dalam joule', value: formatSig(calc.energyJ), unit: 'J' },
      { label: 'Pita', value: calc.bandName },
    ];
    if (calc.color) items.push({ label: 'Warna cahaya', value: calc.color });
    items.push({ label: 'Pembanding ukuran λ', value: `${formatSig(calc.ratio, 2)} × ${calc.reference.name} (${calc.reference.note})` });
    return {
      formulaHtml:
        'λ = c / f, E = h f<br>' +
        `λ = <b>${joined(formatLength(calc.lambda))}</b>, E = <b>${formatSig(calc.energyEv)}</b> eV`,
      items,
      note:
        'Semua pita adalah gelombang elektromagnetik yang sama dan menjalar dengan laju c di ruang hampa; yang berbeda hanya frekuensi (dan karena itu panjang gelombang dan energi fotonnya). Batas antarpita adalah konvensi dan dibulatkan; sumber lain memakai batas yang sedikit berbeda, dan beberapa pita bertumpang tindih. Cahaya tampak hanya mencakup sekitar 0,27 dari 18 langkah pangkat 10 pada sumbu ini. Pembanding ukuran hanya untuk membayangkan orde besar.',
    };
  }

  return {
    update(next: SpectrumValues): Readout {
      values = next;
      calc = compute(values);
      draw();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset(): void {
      row.resetView();
      device.resetView();
      if (values) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
