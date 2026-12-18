// Dasar level: the electromagnetic spectrum on a logarithmic frequency axis (f = 10^x Hz, x = 4 to 22). The learner moves a
// marker; the scene shows f, the wavelength lambda = c / f, the photon energy h f, the band, the color if visible, example uses
// of the band and an everyday size to compare lambda with. Static scene (redraws when the slider changes).
// All values come from core/physics/em.ts. Band edges are a convention and are drawn as such.
import { formatSci } from '../../../core/format';
import { BANDS, bandAt, photonEnergy, photonEnergyEv, visibleColor, wavelength } from '../../../core/physics/em';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, formatFrequency, formatLength, formatSig, joined, mountSvg } from './view';

const AXIS_MIN = 4;
const AXIS_MAX = 22;
const BAR = { x: 20, width: 360, y: 50, height: 26 };
const DECADE = BAR.width / (AXIS_MAX - AXIS_MIN);
const RAINBOW_ID = 'em-rainbow';

interface BandStyle {
  shortName: string;
  fill: string;
  examples: [string, string];
}

const BAND_STYLES: Record<string, BandStyle> = {
  radio: { shortName: 'Radio', fill: '#94a3b8', examples: ['Siaran radio AM dan FM, televisi VHF', 'dan komunikasi radio.'] },
  microwave: { shortName: 'Mikro', fill: '#fdba74', examples: ['Oven gelombang mikro (2,45 GHz), Wi-Fi (2,4 GHz),', 'radar dan komunikasi satelit.'] },
  infrared: { shortName: 'Inframerah', fill: '#f87171', examples: ['Remote kontrol (TV, AC) dan kamera termal', 'yang menangkap pancaran panas.'] },
  visible: { shortName: 'Tampak', fill: `url(#${RAINBOW_ID})`, examples: ['Cahaya yang dapat dideteksi mata manusia,', 'hanya pita sempit dari seluruh spektrum.'] },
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

  // Rainbow gradient for the visible band: red at the low-frequency (left) edge, violet at the high-frequency edge.
  const defs = svgEl('defs');
  const gradient = svgEl('linearGradient', { id: RAINBOW_ID, x1: 0, y1: 0, x2: 1, y2: 0 });
  ['#ef4444', '#fb923c', '#facc15', '#4ade80', '#3b82f6', '#8b5cf6'].forEach((color, i, all) => {
    gradient.append(svgEl('stop', { offset: i / (all.length - 1), 'stop-color': color }));
  });
  defs.append(gradient);

  const bandGroup = svgEl('g');
  for (const band of BANDS) {
    const style = BAND_STYLES[band.id];
    const lo = Math.max(AXIS_MIN, Math.log10(band.minFrequency || 1));
    const hi = Math.min(AXIS_MAX, Math.log10(band.maxFrequency));
    bandGroup.append(svgEl('rect', { x: xOf(lo), y: BAR.y, width: xOf(hi) - xOf(lo), height: BAR.height, fill: style.fill, stroke: 'var(--c-stage)', 'stroke-width': 1 }));
    const centerX = (xOf(lo) + xOf(hi)) / 2;
    if (band.id === 'visible') {
      bandGroup.append(
        svgEl('line', { class: 'em-axis', x1: centerX, y1: 36, x2: centerX, y2: BAR.y }),
        svgEl('text', { class: 'em-muted', x: centerX + 3, y: 32, 'text-anchor': 'end' }, 'Cahaya tampak'),
      );
    } else if (band.id === 'ultraviolet') {
      bandGroup.append(svgEl('text', { class: 'em-muted', x: 240, y: 44 }, style.shortName));
    } else {
      bandGroup.append(svgEl('text', { class: 'em-onbar', x: centerX, y: BAR.y + 17, 'text-anchor': 'middle' }, style.shortName));
    }
  }

  const axis = svgEl('g');
  for (let e = AXIS_MIN; e <= AXIS_MAX; e += 1) {
    axis.append(svgEl('line', { class: 'em-axis', x1: xOf(e), y1: BAR.y + BAR.height, x2: xOf(e), y2: BAR.y + BAR.height + (e % 2 === 0 ? 6 : 3) }));
    if (e % 2 === 0) axis.append(svgEl('text', { class: 'em-muted', x: xOf(e), y: BAR.y + BAR.height + 19, 'text-anchor': 'middle' }, `10${superscript(e)}`));
  }

  const markerHalo = svgEl('line', { stroke: 'var(--c-stage)', 'stroke-width': 5, 'stroke-linecap': 'round', y1: BAR.y - 2, y2: BAR.y + BAR.height + 7 });
  const marker = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2.5, 'stroke-linecap': 'round', y1: BAR.y - 2, y2: BAR.y + BAR.height + 7 });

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
    defs,
    svgEl('text', { class: 'em-strong', x: 20, y: 14 }, 'Spektrum elektromagnetik (skala logaritmik)'),
    bandGroup,
    axis,
    svgEl('text', { class: 'em-muted', x: 200, y: 109, 'text-anchor': 'middle' }, 'Frekuensi f (Hz): tiap langkah pada sumbu = 10 kali lipat'),
    markerHalo,
    marker,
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

  function draw(): void {
    const x = xOf(values.exponent).toFixed(1);
    for (const line of [marker, markerHalo]) {
      line.setAttribute('x1', x);
      line.setAttribute('x2', x);
    }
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
      { label: 'Energi foton (E = h f)', value: formatSig(calc.energyJ), unit: 'J' },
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
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}
