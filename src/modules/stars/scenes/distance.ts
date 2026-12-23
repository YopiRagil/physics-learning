// Lanjut level: how distance changes the flux, the apparent magnitude, the parallax and the light travel time of a star.
import { formatNumber } from '../../../core/format';
import { apparentMagnitude, flux, LIGHT_YEAR, parallax, PARSEC, SUN_LUMINOSITY } from '../../../core/physics/stars';
import { arc } from '../../../core/picture3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, createStarStage, sig, signed } from './view';

interface Values {
  star: string;
  distance: number;
}

// World origin: the middle of the stage, on the line from the Sun to the star.
const SUN_X = -138;
const ORBIT = 40;
const RAIL = -61; // height of the distance scale
/** Rough magnitude limit of the naked eye under a dark sky. */
const EYE_LIMIT = 6;

const starX = (parsec: number) => -76 + (Math.log10(parsec) / 3) * 240;
const magX = (magnitude: number) => 20 + ((magnitude + 12) / 33) * 360;

export function createScene(host: HTMLElement): Scene<Values> {
  // Turned a little, so that the orbit of the Earth, which stands across the line to the star, opens up.
  const camera: Camera = { cx: 200, cy: 86, scale: 1, yaw: 0.26, pitch: 0.1 };
  const { kit, view, svg, star } = createStarStage(host, 'Bintang pada jarak tertentu dengan sudut paralaks, dan skala magnitudo semu', camera);
  const orbit = attachOrbit(svg, camera, () => void draw(), { yaw: 0.25, pitch: [0.06, 0.22] });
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
    const circle = Array.from({ length: 49 }, (_, i): Vec3 => [SUN_X, ORBIT * Math.cos((Math.PI * i) / 24), ORBIT * Math.sin((Math.PI * i) / 24)]);
    view.face(circle, COLORS.earth, { opacity: 0.1, stroke: 'none', bias: -100 });
    view.line(circle, '#94a3b8', 1, { bias: -90 });
    view.line([[SUN_X, 0, 0], [x, 0, 0]], '#94a3b8', 1, { dash: '4 3', bias: -50 });
    for (const [side, name, dy] of [[1, 'Bumi', -9], [-1, '6 bulan kemudian', 15]] as const) {
      const earth: Vec3 = [SUN_X, side * ORBIT, 0];
      view.line([earth, [x, 0, 0]], COLORS.earth, 1.2, { bias: -40 });
      view.ball(earth, 5, COLORS.earth);
      view.label(earth, 'k-muted', name, { dy });
    }
    // Angle mark between the Sun line and the Earth line, at the star.
    view.line(arc([x, 0, 0], 30, Math.PI - Math.atan2(ORBIT, x - SUN_X), Math.PI), COLORS.marker, 2, { bias: 20 });
    view.ball([SUN_X, 0, 0], 8, '#facc15');
    view.label([SUN_X, 0, 0], 'k-muted', 'Matahari', { dx: -14, dy: 4, anchor: 'end' });
    star([x, 0, 0], 5 + Math.log10(solarLum) + 2, COLORS.sun, 4, 50);
    const labelX = clamp(x, -15, 100);
    view.label([labelX, 0, 0], 'k-text', `paralaks p = ${sig(angle)}″`, { dy: 39, fill: COLORS.marker });

    // distance scale under the star
    const [first, last] = [starX(1), starX(1000)];
    view.box([(first + last) / 2, RAIL - 2, 0], [last - first + 16, 4, 16], '#475569', { bias: -300 });
    for (const tick of [1, 10, 100, 1000]) {
      view.line([[starX(tick), RAIL, -8], [starX(tick), RAIL, 8], [starX(tick), RAIL - 4, 8]], '#cbd5e1', 1, { bias: -200 });
      view.label([starX(tick), RAIL - 4, 8], 'k-muted', `${formatNumber(tick, 0)} pc`, { dy: 12 });
    }
    view.line([[x, 0, 0], [x, RAIL, 0]], '#94a3b8', 0.8, { dash: '2 3', bias: -150 });
    view.paint(kit.layer);
    kit.text(clamp(200 + x, 185, 300), 20, `${formatNumber(d, 0)} pc = ${sig(lightYears)} tahun cahaya`, 'k-strong', 'middle');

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
    reset() {
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
