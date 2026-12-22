// Menengah level: the Moon on its orbit seen from above Earth's north pole (the half facing the Sun is lit), and the Moon's face as
// seen from Earth with north up. The terminator on the face is half an ellipse with semi-axis R |cos E|, so the lit area equals the
// illuminated fraction. Numbers come from core/physics/solar-system.ts. Static scene.
import { moonElongation, moonIlluminatedFraction, moonPhaseName, moonriseHour } from '../../../core/physics/solar-system';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ROUNDING_NOTE, arrow, clock, disk, fixed, halfLitDisk, label, line, mountSvg, px } from './view';

export interface PhasesValues {
  /** Age of the Moon since new moon, days. */
  age: number;
}

const DEG = Math.PI / 180;
const EARTH = { x: 128, y: 150, r: 11 };
const ORBIT_R = 62;
const MOON_R = 8;
const FACE = { x: 306, y: 150, r: 56 };

export function createScene(host: HTMLElement): Scene<PhasesValues> {
  const { root, svg } = mountSvg(
    host,
    'Kiri: Bulan mengelilingi Bumi dengan separuh permukaannya disinari Matahari. Kanan: wajah Bulan yang tampak dari Bumi',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function drawOrbit(elongation: number): void {
    // the Sun is far to the left: parallel rays
    disk(layer, 8, EARTH.y, 14, COLORS.sun);
    label(layer, 'ss-muted', 4, EARTH.y + 30, 'Matahari');
    for (const dy of [-76, -46, 46, 76]) arrow(layer, 6, EARTH.y + dy, 44, EARTH.y + dy, COLORS.sun, 1);
    disk(layer, EARTH.x, EARTH.y, ORBIT_R, 'none', { class: 'ss-guide' });

    // counterclockwise from the Sun direction: first quarter is at the bottom of this view
    const e = elongation * DEG;
    const mx = EARTH.x - ORBIT_R * Math.cos(e);
    const my = EARTH.y + ORBIT_R * Math.sin(e);
    const below = my >= EARTH.y - 0.5;
    line(layer, EARTH.x, EARTH.y, mx, my, 'ss-dim');
    halfLitDisk(layer, EARTH.x, EARTH.y, EARTH.r, -1, 0, COLORS.day, COLORS.night);
    halfLitDisk(layer, mx, my, MOON_R, -1, 0, COLORS.moonLit, COLORS.moonDark);
    disk(layer, mx, my, MOON_R, 'none', { stroke: '#94a3b8', 'stroke-width': 1 });
    label(layer, 'ss-text', EARTH.x, below ? EARTH.y - 17 : EARTH.y + 26, 'Bumi', 'middle', COLORS.day);
    label(layer, 'ss-text', mx, below ? my + 21 : my - 13, 'Bulan', 'middle');
  }

  function drawFace(elongation: number): void {
    const { x, y, r } = FACE;
    const cos = Math.cos(elongation * DEG);
    const waxing = elongation <= 180;
    disk(layer, x, y, r, COLORS.moonDark);
    // limb from the north to the south point on the lit side, then back along the terminator
    const limbSweep = waxing ? 1 : 0;
    const terminatorSweep = cos > 0 === waxing ? 0 : 1;
    layer.append(
      svgEl('path', {
        d:
          `M${px(x)},${px(y - r)} A${r},${r} 0 0 ${limbSweep} ${px(x)},${px(y + r)} ` +
          `A${(r * Math.abs(cos)).toFixed(3)},${r} 0 0 ${terminatorSweep} ${px(x)},${px(y - r)} Z`,
        fill: COLORS.moonLit,
      }),
    );
    disk(layer, x, y, r, 'none', { stroke: '#94a3b8', 'stroke-width': 1 });
  }

  return {
    update(values: PhasesValues) {
      const { age } = values;
      const elongation = moonElongation(age);
      const lit = fixed(moonIlluminatedFraction(age) * 100, 1);
      const name = moonPhaseName(age);
      const rise = clock(moonriseHour(age));
      const ageText = fixed(age, 1);
      const eText = fixed(elongation, 1);

      layer.replaceChildren();
      label(layer, 'ss-strong', 8, 17, `Umur Bulan: ${ageText} hari`);
      label(layer, 'ss-muted', 8, 33, 'Dilihat dari atas kutub utara Bumi');
      label(layer, 'ss-strong', FACE.x, 17, name, 'middle', COLORS.sun);
      label(layer, 'ss-text', FACE.x, 33, `Bagian terang: ${lit} %`, 'middle');
      drawOrbit(elongation);
      drawFace(elongation);
      label(layer, 'ss-muted', FACE.x, 224, 'Wajah Bulan dari belahan', 'middle');
      label(layer, 'ss-muted', FACE.x, 237, 'bumi utara (utara di atas)', 'middle');
      label(layer, 'ss-text', 8, 261, `Elongasi: ${eText}°. Bulan terbit sekitar pukul ${rise} waktu Matahari.`);
      label(layer, 'ss-muted', 8, 277, 'Garis dari Bumi ke Bulan: arah pandang kita. Panah kuning: sinar Matahari.');
      label(layer, 'ss-muted', 8, 292, 'Ukuran dan jarak pada gambar kiri tidak menurut skala.');

      readout = {
        formulaHtml:
          `E = 360° × ${ageText} hari / 29,53 hari = <b>${eText}°</b>` +
          `<br>Bagian terang = (1 − cos E) / 2 = (1 − cos ${eText}°) / 2 = <b>${lit} %</b>`,
        items: [
          { label: 'Fase Bulan', value: name },
          { label: 'Umur Bulan', value: ageText, unit: 'hari' },
          { label: 'Elongasi (E)', value: eText, unit: '°' },
          { label: 'Bagian terang yang tampak', value: lit, unit: '%' },
          { label: 'Bulan terbit sekitar pukul (waktu Matahari setempat)', value: rise },
        ],
        note:
          'Jam terbit adalah perkiraan untuk pengamat di khatulistiwa saat ekuinoks. ' +
          'Nama fase dibagi menurut elongasi, masing-masing selebar 45°, jadi satu nama berlaku beberapa hari. ' +
          'Dari belahan bumi selatan gambar wajah Bulan tampak terbalik, dan di dekat khatulistiwa tampak rebah. ' +
          ROUNDING_NOTE,
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
