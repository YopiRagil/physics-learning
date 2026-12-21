// Menengah level: myopia (rabun jauh). The eye sees clearly only between the near point (25 cm, textbook value) and its far
// point PR. A diverging lens P = -1/PR, treated as touching the eye, forms a virtual image of the object at |d_i| in front of
// the lens (1/d_i = P - 1/d_o); the object is seen clearly when that image lies between the near point and PR. Two panels:
// the same object without and with the glasses. Static scene.
import { formatFixed, formatNumber } from '../../../core/format';
import {
  NORMAL_NEAR_POINT, RETINA_DISTANCE, canFocus, eyePowerFor, imageDistance, lensPower, maxAccommodation, myopiaCorrection,
} from '../../../core/physics/eye';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS, type EyeGeometry, drawEye, drawScale, eyeRays, focusPlace, focusX, glassesLens, imageText, logScale, mmText, mountSvg, ray,
  setState, signedDiopter,
} from './view';

const AY1 = 88; // without glasses
const AY2 = 172; // with glasses
const EYE_BASE = { lensX: 288, retinaX: 348, lensHalf: 22, rx: 33, ry: 30, pxPerMm: 20 };
const EYE1: EyeGeometry = { ...EYE_BASE, axisY: AY1 };
const EYE2: EyeGeometry = { ...EYE_BASE, axisY: AY2 };
const GX = 266; // glasses lens, drawn just in front of the eye (treated as touching it)
const RAY_H = 15;
const BAND_TOP = 64;
const BAND_BOTTOM = 210;
const SCALE_Y = 226;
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
  const band = svgEl('g');
  const scale = svgEl('g');
  const eyes = svgEl('g');
  const rays = svgEl('g');
  const marks = svgEl('g');
  const title = svgEl('text', { class: 'ey-strong ey-halo', x: 10, y: 16 });
  const detail = svgEl('text', { class: 'ey-text ey-halo', x: 10, y: 31 });
  const state1 = svgEl('text', { class: 'ey-state ey-halo', x: 378, y: AY1 - 20, 'text-anchor': 'middle' });
  const state2 = svgEl('text', { class: 'ey-state ey-halo', x: 378, y: AY2 - 20, 'text-anchor': 'middle' });
  const place1 = svgEl('text', { class: 'ey-muted ey-halo', x: 318, y: AY1 + 43, 'text-anchor': 'middle' });
  const place2 = svgEl('text', { class: 'ey-muted ey-halo', x: 318, y: AY2 + 43, 'text-anchor': 'middle' });
  const glassesTitle = svgEl('text', { class: 'ey-small ey-halo', x: 10, y: AY2 - 30 });
  svg.append(band, scale, eyes, rays, marks, title, detail, state1, state2, place1, place2, glassesTitle);
  svg.append(
    svgEl('text', { class: 'ey-small ey-halo', x: 10, y: AY1 - 30 }, 'Tanpa kacamata'),
    svgEl('line', { class: 'ey-axis', x1: 10, y1: AY1, x2: EYE1.lensX - 4, y2: AY1, 'stroke-dasharray': '2 3' }),
    svgEl('line', { class: 'ey-axis', x1: 10, y1: AY2, x2: GX - 6, y2: AY2, 'stroke-dasharray': '2 3' }),
    svgEl('rect', { x: 10, y: 246, width: 9, height: 9, fill: COLORS.band, stroke: COLORS.clear, 'stroke-width': 0.8 }),
    svgEl('text', { class: 'ey-muted', x: 23, y: 254 }, 'daerah jelas mata: titik dekat (25 cm) sampai titik jauh'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 271 }, 'Model mata tereduksi; kacamata dianggap menempel pada mata.'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 286 }, 'Jarak logaritmik, mata tidak berskala, geseran titik fokus dibesar-besarkan.'),
  );
  drawScale(scale, toX, [10, 25, 50, 100, 200, 500], SCALE_Y, X0, X1);

  let readout: Readout;

  function update(values: MyopiaValues): Readout {
    const { far, object } = values;
    const r = computeMyopia(values);
    band.replaceChildren();
    eyes.replaceChildren();
    rays.replaceChildren();
    marks.replaceChildren();

    // clear region of this eye, from the near point to the far point
    const xn = toX(NORMAL_NEAR_POINT * 100);
    const xf = toX(far);
    band.append(
      svgEl('rect', { x: xf.toFixed(1), y: BAND_TOP, width: Math.max(1.5, xn - xf).toFixed(1), height: BAND_BOTTOM - BAND_TOP, fill: COLORS.band, stroke: COLORS.clear, 'stroke-width': 0.6 }),
      svgEl('text', { class: 'ey-small ey-halo', x: (xn + 3).toFixed(1), y: BAND_BOTTOM + 8 }, 'titik dekat'),
      svgEl('text', { class: 'ey-small ey-halo', x: (xf - 3).toFixed(1), y: BAND_BOTTOM + 8, 'text-anchor': 'end' }, `PR ${formatNumber(far, 0)} cm`),
    );

    // without glasses: rays from the object straight into the eye
    drawEye(eyes, EYE1, r.bare.eyePower);
    const xo = toX(object);
    for (const s of [-1, 1]) ray(rays, xo, AY1, EYE1.lensX, AY1 + s * RAY_H);
    ray(rays, xo, AY1, EYE1.lensX, AY1);
    eyeRays(rays, EYE1, RAY_H, focusX(EYE1, r.bare.image));
    marks.append(
      svgEl('circle', { cx: xo.toFixed(1), cy: AY1, r: 3.5, fill: COLORS.object }),
      svgEl('text', { class: 'ey-small ey-halo', x: xo.toFixed(1), y: AY1 + 16, 'text-anchor': 'middle' }, 'benda'),
    );

    // with glasses: rays from the object to the diverging lens, then as if from the virtual image
    drawEye(eyes, EYE2, r.glasses.eyePower);
    eyes.append(glassesLens(GX, AY2, 20, false));
    const xi = toX(r.seenAt * 100);
    const hg = 13;
    const hEye = (hg * (EYE2.lensX - xi)) / (GX - xi);
    for (const s of [-1, 1]) {
      ray(rays, xo, AY2, GX, AY2 + s * hg);
      ray(rays, GX, AY2 + s * hg, EYE2.lensX, AY2 + s * hEye);
      ray(rays, GX, AY2 + s * hg, xi, AY2, true, COLORS.image);
    }
    ray(rays, xo, AY2, EYE2.lensX, AY2);
    eyeRays(rays, EYE2, hEye, focusX(EYE2, r.glasses.image));
    marks.append(
      svgEl('circle', { cx: xo.toFixed(1), cy: AY2, r: 3.5, fill: COLORS.object }),
      svgEl('text', { class: 'ey-small ey-halo', x: xo.toFixed(1), y: AY2 + 16, 'text-anchor': 'middle' }, 'benda'),
      svgEl('circle', { cx: xi.toFixed(1), cy: AY2, r: 3.5, fill: 'none', stroke: COLORS.image, 'stroke-width': 1.5 }),
      svgEl('text', { class: 'ey-small ey-halo', x: Math.max(42, xi).toFixed(1), y: AY2 - 9, 'text-anchor': 'middle', fill: COLORS.image }, 'bayangan maya'),
    );

    const pText = signedDiopter(r.power, 2);
    const fText = formatNumber(Math.abs(r.focal) * 100, 1);
    const seenText = formatNumber(r.seenAt * 100, 1);
    const invImage = r.power - 1 / r.d;
    const img = imageText(r.image);
    setState(state1, r.bare.clear);
    setState(state2, r.glasses.clear);
    place1.textContent = `fokus ${focusPlace(r.bare.image)}`;
    place2.textContent = `fokus ${focusPlace(r.glasses.image)}`;
    title.textContent = `Rabun jauh: titik jauh ${formatNumber(far, 0)} cm, benda ${formatNumber(object, 0)} cm`;
    detail.textContent = `Kacamata P = −1/PR = ${pText} D, bayangan maya ${seenText} cm`;
    glassesTitle.textContent = `Dengan kacamata ${pText} D`;

    readout = {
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
