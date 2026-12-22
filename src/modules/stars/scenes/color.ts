// Dasar level: a star next to the Sun. Colour follows the temperature, size is drawn on a logarithmic scale.
import { formatNumber } from '../../../core/format';
import { luminosity, peakWavelength, SUN_LUMINOSITY, SUN_RADIUS, SUN_TEMPERATURE } from '../../../core/physics/stars';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createStarKit, sig, spectralClass, spectrumRegion, starColor } from './view';

interface Values {
  temperature: number;
  radius: string;
}

const MID_Y = 128;
/** Brightest known stars reach a few million solar luminosities. */
const BRIGHTEST_KNOWN = 1e7;

const drawnRadius = (solarRadii: number) => 8 + 16 * (Math.log10(solarRadii) + 2);
const barX = (temperature: number) => 20 + (Math.log10(temperature / 2500) / Math.log10(30000 / 2500)) * 360;

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = createStarKit(host, 'Bintang pilihan di samping Matahari, dengan pita warna menurut suhu permukaan');
  let values: Values = { temperature: 5800, radius: '1' };

  const draw = (): Readout => {
    const t = values.temperature;
    const solarRadii = Number(values.radius);
    const watts = luminosity(solarRadii * SUN_RADIUS, t);
    const solarLum = watts / SUN_LUMINOSITY;
    const peak = peakWavelength(t) * 1e9;
    const region = spectrumRegion(peak);

    kit.clear();
    const sunR = drawnRadius(1);
    kit.star(80, MID_Y, sunR, starColor(SUN_TEMPERATURE));
    kit.text(80, MID_Y + sunR + 18, 'Matahari', 'k-strong', 'middle');
    kit.text(80, MID_Y + sunR + 32, `1 R☉, ${formatNumber(SUN_TEMPERATURE, 0)} K`, 'k-muted', 'middle');
    const r = drawnRadius(solarRadii);
    kit.star(270, MID_Y, r, starColor(t), 5);
    kit.text(270, 20, `Bintang pilihan: ${formatNumber(solarRadii, 2)} R☉, ${formatNumber(t, 0)} K`, 'k-strong', 'middle');

    const steps = 60;
    for (let i = 0; i < steps; i++) {
      kit.rect(20 + i * 6, 240, 6.3, 12, starColor(2500 * 12 ** ((i + 0.5) / steps)), 'none', 0);
    }
    for (const tick of [3000, 5000, 10000, 20000]) kit.text(barX(tick), 266, `${formatNumber(tick, 0)} K`, 'k-muted', 'middle');
    kit.line(barX(t), 234, barX(t), 256, COLORS.marker, 3);
    kit.text(200, 288, 'Ukuran dan pita suhu berskala logaritmik; warna hanya perkiraan.', 'k-muted', 'middle');

    const note =
      solarLum > BRIGHTEST_KNOWN
        ? 'Kombinasi ini jauh lebih terang daripada bintang mana pun yang dikenal (paling terang beberapa juta L☉). Slider boleh memilih bintang yang tidak ada di alam.'
        : region === 'cahaya tampak'
          ? 'Puncak spektrum ada di cahaya tampak, tetapi bintang memancarkan semua warna sekaligus.'
          : `Puncak spektrum ada di ${region}, di luar yang terlihat mata. Bintang tetap tampak karena juga memancarkan cahaya tampak.`;
    return {
      formulaHtml: `L = 4πR²σT⁴ = <b>${sig(watts)} W</b> = <b>${sig(solarLum)} L☉</b>, λ<sub>puncak</sub> = b / T = <b>${sig(peak)} nm</b>`,
      items: [
        { label: 'Suhu permukaan', value: formatNumber(t, 0), unit: 'K' },
        { label: 'Jari-jari', value: sig(solarRadii * SUN_RADIUS), unit: 'm' },
        { label: 'Luminositas', value: sig(solarLum), unit: 'L☉' },
        { label: 'Panjang gelombang puncak', value: sig(peak), unit: 'nm' },
        { label: 'Daerah puncak', value: region },
        { label: 'Kelas spektrum', value: spectralClass(t) },
      ],
      note,
    };
  };

  return {
    update(next) {
      values = next;
      return draw();
    },
    tick: draw,
    reset: () => void draw(),
    destroy: kit.destroy,
  };
}
