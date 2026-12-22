// Lanjut level: how distance changes the flux, the apparent magnitude, the parallax and the light travel time of a star.
import { formatNumber } from '../../../core/format';
import { apparentMagnitude, flux, LIGHT_YEAR, parallax, PARSEC, SUN_LUMINOSITY } from '../../../core/physics/stars';
import type { Readout, Scene } from '../../../core/types';
import { clamp, COLORS, createStarKit, sig, signed } from './view';

interface Values {
  star: string;
  distance: number;
}

const SUN_X = 62;
const MID_Y = 85;
const ORBIT = 42;
/** Rough magnitude limit of the naked eye under a dark sky. */
const EYE_LIMIT = 6;

const starX = (parsec: number) => 120 + (Math.log10(parsec) / 3) * 240;
const magX = (magnitude: number) => 20 + ((magnitude + 12) / 33) * 360;

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = createStarKit(host, 'Bintang pada jarak tertentu dengan sudut paralaks, dan skala magnitudo semu');
  let values: Values = { star: '1', distance: 10 };

  const draw = (): Readout => {
    const d = values.distance;
    const solarLum = Number(values.star);
    const received = flux(solarLum * SUN_LUMINOSITY, d * PARSEC);
    const magnitude = apparentMagnitude(solarLum, d);
    const angle = parallax(d);
    const lightYears = (d * PARSEC) / LIGHT_YEAR;

    kit.clear();
    const x = starX(d);
    kit.orbit(SUN_X, MID_Y, 11, ORBIT);
    kit.line(SUN_X, MID_Y, x, MID_Y, 'var(--c-stage-muted)', 1, '4 3');
    kit.line(SUN_X, MID_Y - ORBIT, x, MID_Y, COLORS.earth, 1.2);
    kit.line(SUN_X, MID_Y + ORBIT, x, MID_Y, COLORS.earth, 1.2);
    // Angle mark between the Sun line and the Earth line, at the star.
    const drawnAngle = Math.atan2(ORBIT, x - SUN_X);
    const arc = 30;
    kit.path(
      `M ${x - arc} ${MID_Y} A ${arc} ${arc} 0 0 1 ${(x - arc * Math.cos(drawnAngle)).toFixed(1)} ${(MID_Y - arc * Math.sin(drawnAngle)).toFixed(1)}`,
      COLORS.marker,
      2,
    );
    kit.circle(SUN_X, MID_Y, 6, '#facc15');
    kit.text(SUN_X - 14, MID_Y + 4, 'Matahari', 'k-muted', 'end');
    kit.circle(SUN_X, MID_Y - ORBIT, 4, COLORS.earth);
    kit.text(SUN_X, MID_Y - ORBIT - 9, 'Bumi', 'k-muted', 'middle');
    kit.circle(SUN_X, MID_Y + ORBIT, 4, COLORS.earth);
    kit.text(SUN_X, MID_Y + ORBIT + 16, '6 bulan kemudian', 'k-muted', 'middle');
    kit.star(x, MID_Y, 4 + Math.log10(solarLum) + 2, COLORS.sun, 4);
    const labelX = clamp(x, 185, 300);
    kit.text(labelX, 30, `${formatNumber(d, 0)} pc = ${sig(lightYears)} tahun cahaya`, 'k-strong', 'middle');
    kit.text(labelX, 124, `paralaks p = ${sig(angle)}″`, 'k-text', 'middle', COLORS.marker);

    kit.line(starX(1), 148, starX(1000), 148, 'var(--c-stage-muted)', 1);
    for (const tick of [1, 10, 100, 1000]) {
      kit.line(starX(tick), 145, starX(tick), 151, 'var(--c-stage-muted)', 1);
      kit.text(starX(tick), 162, `${formatNumber(tick, 0)} pc`, 'k-muted', 'middle');
    }

    kit.text(20, 186, 'Magnitudo semu bolometrik (makin kecil, makin terang)', 'k-muted');
    kit.rect(20, 210, 360, 6, '#475569');
    for (const tick of [-10, -5, 0, 5, 10, 15, 20]) kit.text(magX(tick), 230, String(tick).replace('-', '−'), 'k-muted', 'middle');
    kit.line(magX(EYE_LIMIT), 206, magX(EYE_LIMIT), 236, COLORS.limit, 1.5);
    kit.text(magX(EYE_LIMIT), 247, 'batas mata telanjang, sekitar 6', 'k-muted', 'middle');
    kit.circle(magX(magnitude), 213, 6, COLORS.marker);
    kit.text(clamp(magX(magnitude), 50, 350), 203, `m = ${signed(magnitude)}`, 'k-strong', 'middle');
    kit.text(200, 270, `Fluks F = ${sig(received)} W/m²`, 'k-strong', 'middle');
    kit.text(200, 290, 'Jarak berskala logaritmik; sudut paralaks sangat diperbesar.', 'k-muted', 'middle');

    return {
      formulaHtml: `F = L / (4πd²) = <b>${sig(received)} W/m²</b>, m = 4,74 − 2,5 log(L/L☉) + 5 log(d/10 pc) = <b>${signed(magnitude)}</b>, p = 1/d = <b>${sig(angle)}″</b>`,
      items: [
        { label: 'Luminositas', value: sig(solarLum * SUN_LUMINOSITY), unit: 'W' },
        { label: 'Jarak', value: sig(d * PARSEC), unit: 'm' },
        { label: 'Fluks di Bumi', value: sig(received), unit: 'W/m²' },
        { label: 'Magnitudo semu bolometrik', value: signed(magnitude) },
        { label: 'Paralaks', value: sig(angle), unit: 'detik busur' },
        { label: 'Waktu tempuh cahaya', value: sig(lightYears), unit: 'tahun' },
      ],
      note:
        magnitude <= EYE_LIMIT
          ? `Cahaya yang kita terima sekarang berangkat sekitar ${sig(lightYears)} tahun lalu. Secara kasar, bintang ini cukup terang untuk mata telanjang di langit gelap.`
          : `Cahaya yang kita terima sekarang berangkat sekitar ${sig(lightYears)} tahun lalu. Secara kasar, bintang ini terlalu redup untuk mata telanjang.`,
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
