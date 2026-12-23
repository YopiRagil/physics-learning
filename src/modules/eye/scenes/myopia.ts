// Menengah level: myopia (rabun jauh). The eye sees clearly only between the near point (25 cm, textbook value) and its far
// point PR. A diverging lens P = -1/PR, treated as touching the eye, forms a virtual image of the object at |d_i| in front of
// the lens (1/d_i = P - 1/d_o); the object is seen clearly when that image lies between the near point and PR. Two panels:
// the same object without and with the glasses. Static scene that can be turned.
import { formatFixed, formatNumber } from '../../../core/format';
import {
  NORMAL_NEAR_POINT, RETINA_DISTANCE, canFocus, eyePowerFor, imageDistance, lensPower, maxAccommodation, myopiaCorrection,
} from '../../../core/physics/eye';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS, type EyeGeometry, eyePicture, focusPlace, focusX, imageText, logScale, mmText, mountSvg, signedDiopter, zoneMark,
} from './view';

const AY1 = 88; // without glasses
const AY2 = 172; // with glasses
const EYE_BASE = { lensX: 288, retinaX: 348, lensHalf: 22, rx: 33, ry: 30, pxPerMm: 20 };
const EYE1: EyeGeometry = { ...EYE_BASE, axisY: AY1 };
const EYE2: EyeGeometry = { ...EYE_BASE, axisY: AY2 };
const GX = 266; // glasses lens, drawn just in front of the eye (treated as touching it)
const RAY_H = 15;
const BAND_TOP = 64;
const SCALE_Y = 212;
const DEPTH = 44; // px, of the ruler and the zone on it
const PIVOT_Y = 138; // stage height the picture turns around
const X0 = 20;
const X1 = 235;
const toX = logScale(10, 500, X1, X0); // near objects on the right, next to the eye
const EPS = 1e-9; // tolerance on distances in m for the clear/blurred tests

export interface MyopiaValues {
  /** far point PR, cm */
  far: number;
  /** object distance, cm */
  object: number;
}

/** What a myopic eye (near point 25 cm, far point `far`) does with a point at `distance` m in front of it. */
function eyeLooksAt(distance: number, far: number) {
  const relaxed = eyePowerFor(far);
  const strongest = lensPower(RETINA_DISTANCE) + maxAccommodation(NORMAL_NEAR_POINT);
  const needed = eyePowerFor(distance);
  const eyePower = Math.min(strongest, Math.max(relaxed, needed));
  const clear = canFocus(distance + EPS, NORMAL_NEAR_POINT) && distance <= far + EPS;
  return { clear, eyePower, image: imageDistance(distance, eyePower) };
}

/** Pure physics for this scene (dioptre, metres). */
export function computeMyopia({ far, object }: MyopiaValues) {
  const pr = far / 100;
  const d = object / 100;
  const power = myopiaCorrection(pr);
  const focal = 1 / power;
  const image = imageDistance(d, power); // negative: virtual, in front of the lens
  // the eye looks at the image the glasses form; a diverging lens always gives a virtual image, so this is |d_i|
  const seenAt = Math.abs(image);
  return { pr, d, power, focal, image, seenAt, bare: eyeLooksAt(d, pr), glasses: eyeLooksAt(seenAt, pr) };
}

export function createScene(host: HTMLElement): Scene<MyopiaValues> {
  const { root, svg } = mountSvg(host, 'Rabun jauh: mata tanpa dan dengan kacamata lensa cekung, bayangan maya, titik dekat dan titik jauh');
  const title = svgEl('text', { class: 'ey-strong ey-halo', x: 10, y: 16 });
  const detail = svgEl('text', { class: 'ey-text ey-halo', x: 10, y: 31 });
  svg.append(title, detail);
  svg.append(
    svgEl('rect', { ...zoneMark(COLORS.clear), y: 249 }),
    svgEl('text', { class: 'ey-muted', x: 23, y: 257 }, 'daerah jelas mata: titik dekat (25 cm) sampai titik jauh'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 273 }, 'Model mata tereduksi; kacamata dianggap menempel pada mata.'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 288 }, 'Jarak logaritmik, mata tidak berskala, geseran titik fokus dibesar-besarkan.'),
  );

  let readout: Readout;
  let values: MyopiaValues;

  const picture = eyePicture(svg, PIVOT_Y, (parts, view) => {
    const { far, object } = values;
    const r = computeMyopia(values);
    parts.ruler(toX, [10, 25, 50, 100, 200, 500], SCALE_Y, X0, X1, DEPTH);
    // clear region of this eye, from the near point to the far point
    const xn = toX(NORMAL_NEAR_POINT * 100);
    const xf = toX(far);
    parts.zone(xf, Math.max(xf + 1.5, xn), BAND_TOP, SCALE_Y, DEPTH, COLORS.clear);
    view.label(parts.at(xn, SCALE_Y - 8, DEPTH / 2), 'ey-small', 'titik dekat', { dx: 4, dy: 2, anchor: 'start' });
    view.label(parts.at(xf, SCALE_Y - 8, DEPTH / 2), 'ey-small', `PR ${formatNumber(far, 0)} cm`, { dx: -6, dy: 2, anchor: 'end' });
    const xo = toX(object);
    const thing = (y: number) => {
      view.ball(parts.at(xo, y), 5, COLORS.object, { bias: 80 });
      view.label(parts.at(xo, y), 'ey-small', 'benda', { dy: 17 });
    };

    // without glasses: rays from the object straight into the eye
    parts.eye(EYE1, r.bare.eyePower);
    parts.axis(10, EYE1.lensX - 4, AY1);
    for (const s of [-1, 0, 1]) parts.ray(xo, AY1, EYE1.lensX, AY1 + s * RAY_H);
    parts.eyeRays(EYE1, RAY_H, focusX(EYE1, r.bare.image));
    thing(AY1);

    // with glasses: rays from the object to the diverging lens, then as if from the virtual image
    parts.eye(EYE2, r.glasses.eyePower);
    parts.lens(GX, AY2, 20, -4, COLORS.glasses);
    parts.axis(10, GX - 6, AY2);
    const xi = toX(r.seenAt * 100);
    const hg = 13;
    const hEye = (hg * (EYE2.lensX - xi)) / (GX - xi);
    for (const s of [-1, 1]) {
      parts.ray(xo, AY2, GX, AY2 + s * hg);
      parts.ray(GX, AY2 + s * hg, EYE2.lensX, AY2 + s * hEye);
      parts.ray(GX, AY2 + s * hg, xi, AY2, true, COLORS.image);
    }
    parts.ray(xo, AY2, EYE2.lensX, AY2);
    parts.eyeRays(EYE2, hEye, focusX(EYE2, r.glasses.image));
    thing(AY2);
    parts.image(xi, AY2);
    view.label(parts.at(xi, AY2), 'ey-small', 'bayangan maya', { dy: -11, fill: COLORS.image });
    view.label(parts.at(10, AY1 - 30), 'ey-small', 'Tanpa kacamata', { anchor: 'start' });
    view.label(parts.at(10, AY2 - 30), 'ey-small', `Dengan kacamata ${signedDiopter(r.power, 2)} D`, { anchor: 'start' });
    parts.state(378, AY1 - 20, r.bare.clear);
    parts.state(378, AY2 - 20, r.glasses.clear);
    view.label(parts.at(318, AY1 + EYE1.ry), 'ey-muted', `fokus ${focusPlace(r.bare.image)}`, { dy: 12 });
    view.label(parts.at(318, AY2 + EYE2.ry), 'ey-muted', `fokus ${focusPlace(r.glasses.image)}`, { dy: 12 });
  });

  function describe(): Readout {
    const { far, object } = values;
    const r = computeMyopia(values);
    const pText = signedDiopter(r.power, 2);
    const fText = formatNumber(Math.abs(r.focal) * 100, 1);
    const seenText = formatNumber(r.seenAt * 100, 1);
    const invImage = r.power - 1 / r.d;
    const img = imageText(r.image);
    title.textContent = `Rabun jauh: titik jauh ${formatNumber(far, 0)} cm, benda ${formatNumber(object, 0)} cm`;
    detail.textContent = `Kacamata P = −1/PR = ${pText} D, bayangan maya ${seenText} cm`;

    return {
      formulaHtml:
        `P = −1/PR = −1/${formatFixed(r.pr, 2)} m = <b>${pText} D</b>,   f = 1/P = <b>−${fText} cm</b><br>` +
        `1/d<sub>i</sub> = P − 1/d<sub>o</sub> = ${pText} D − ${formatFixed(1 / r.d, 2)} D = ${signedDiopter(invImage, 2)} D, ` +
        `d<sub>i</sub> = <b>${img.signed}</b> (bayangan ${img.place})<br>` +
        (r.glasses.clear
          ? `${seenText} cm ada di antara titik dekat 25 cm dan titik jauh ${formatNumber(far, 0)} cm: <b>jelas</b>`
          : `${seenText} cm lebih dekat dari titik dekat 25 cm: <b>kabur</b>`),
      items: [
        { label: 'Titik jauh (PR)', value: formatNumber(far, 0), unit: 'cm' },
        { label: 'Titik dekat (nilai buku teks)', value: formatNumber(NORMAL_NEAR_POINT * 100, 0), unit: 'cm' },
        { label: 'Kekuatan kacamata (P)', value: pText, unit: 'dioptri (D)' },
        { label: 'Jarak fokus kacamata (f)', value: `−${fText}`, unit: 'cm' },
        { label: 'Jarak benda (dₒ)', value: formatNumber(object, 0), unit: 'cm' },
        { label: 'Bayangan benda oleh kacamata', value: img.place },
        { label: 'Tanpa kacamata', value: `${r.bare.clear ? 'jelas' : 'kabur'} (fokus ${focusPlace(r.bare.image)}, ${mmText(r.bare.image)} mm dari lensa mata)` },
        { label: 'Dengan kacamata', value: `${r.glasses.clear ? 'jelas' : 'kabur'} (fokus ${focusPlace(r.glasses.image)}, ${mmText(r.glasses.image)} mm dari lensa mata)` },
      ],
      note:
        'Lensa cekung membuat benda tampak lebih dekat: mata melihat bayangan mayanya, yang selalu berada di dalam titik jauh. ' +
        'Kacamata dianggap menempel pada mata dan mata memakai model mata tereduksi (lensa 17 mm dari retina). ' +
        'Ini model fisika; resep kacamata sungguhan hanya dari tenaga kesehatan mata yang berwenang.',
      done: true,
    };
  }

  return {
    update(next) {
      values = next;
      readout = describe();
      picture.redraw();
      return readout;
    },
    tick: () => readout,
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
