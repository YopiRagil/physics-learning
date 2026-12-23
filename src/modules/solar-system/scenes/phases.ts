// Menengah level, drawn in 3D: the Moon on its orbit seen from the north side (the half facing the Sun is lit), and the Moon's face as
// seen from Earth with north up. The face is a ball lit from the direction given by the elongation, always seen from Earth, so its lit
// area equals the illuminated fraction; only the orbit turns with the learner. Numbers come from core/physics/solar-system.ts. Static scene.
import { moonElongation, moonIlluminatedFraction, moonPhaseName, moonriseHour } from '../../../core/physics/solar-system';
import { arc, around, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { lineAround, litBall } from '../../../core/globe3d';
import { COLORS, ROUNDING_NOTE, clock, fixed, label, mountSvg } from './view';

export interface PhasesValues {
  /** Age of the Moon since new moon, days. */
  age: number;
}

const DEG = Math.PI / 180;
const EARTH: Vec3 = [0, 0, 0];
const EARTH_R = 13;
const ORBIT_R = 74;
const MOON_R = 9;
const TO_SUN: Vec3 = [-1, 0, 0]; // the Sun is far to the left: parallel rays
const FACE = { x: 312, y: 150, r: 56 };

export function createScene(host: HTMLElement): Scene<PhasesValues> {
  const { root, svg } = mountSvg(
    host,
    'Kiri: Bulan mengelilingi Bumi dengan separuh permukaannya disinari Matahari. Kanan: wajah Bulan yang tampak dari Bumi',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  let elongation = 0; // degrees
  const camera: Camera = { cx: 134, cy: 142, scale: 1, yaw: 0, pitch: 0.75 };
  const picture = createPicture3d(svg, camera, (view) => {
    litBall(view, camera, [-114, 0, 0], 14, 'glow', COLORS.sun);
    view.label([-114, 0, 0], 'ss-muted', 'Matahari', { dy: -20 });
    for (const z of [-92, -56, 56, 92]) view.arrow([-126, 0, z], [-88, 0, z], COLORS.sun, 1);
    lineAround(view, EARTH, arc(EARTH, ORBIT_R, 0, 2 * Math.PI, 'level'), '#94a3b8', 1, { dash: '3 3' });

    // counterclockwise from the Sun direction: first quarter is at the near side of this view
    const moon = around(EARTH, ORBIT_R, Math.PI + elongation * DEG, 'level');
    lineAround(view, EARTH, [EARTH, moon], '#94a3b8', 1.2);
    litBall(view, camera, EARTH, EARTH_R, TO_SUN, COLORS.day, COLORS.night);
    litBall(view, camera, moon, MOON_R, TO_SUN, COLORS.moonLit, COLORS.moonDark);
    const below = view.at(moon).y >= view.at(EARTH).y - 0.5;
    view.label(EARTH, 'ss-text', 'Bumi', { dy: below ? -19 : 28, fill: COLORS.day });
    view.label(moon, 'ss-text', 'Bulan', { dy: below ? 22 : -14 });
  }, 'ss-halo', { yaw: 0.45, pitch: [0.35, 1.1] });

  const faceCamera: Camera = { cx: FACE.x, cy: FACE.y, scale: 1, yaw: 0, pitch: 0 };
  const faceView = createView3d(faceCamera, (target, cls, x, y, content, anchor, fill) => label(target, cls, x, y, content, anchor, fill));
  function drawFace(): void {
    // at new moon the light comes from behind the Moon, at first quarter from the right
    litBall(faceView, faceCamera, EARTH, FACE.r, [Math.sin(elongation * DEG), 0, -Math.cos(elongation * DEG)], COLORS.moonLit, COLORS.moonDark);
    faceView.paint(layer);
  }

  return {
    update(values: PhasesValues) {
      const { age } = values;
      elongation = moonElongation(age);
      const lit = fixed(moonIlluminatedFraction(age) * 100, 1);
      const name = moonPhaseName(age);
      const rise = clock(moonriseHour(age));
      const ageText = fixed(age, 1);
      const eText = fixed(elongation, 1);

      layer.replaceChildren();
      label(layer, 'ss-strong', 8, 17, `Umur Bulan: ${ageText} hari`);
      label(layer, 'ss-muted', 8, 33, 'Dilihat miring dari sisi utara Bumi');
      label(layer, 'ss-strong', FACE.x, 17, name, 'middle', COLORS.sun);
      label(layer, 'ss-text', FACE.x, 33, `Bagian terang: ${lit} %`, 'middle');
      picture.redraw();
      drawFace();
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
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
