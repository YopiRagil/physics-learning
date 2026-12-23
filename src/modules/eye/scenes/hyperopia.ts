// Lanjut level: hyperopia (rabun dekat). The eye's near point PP is farther than the page at reading distance s. A converging
// lens P = 1/s - 1/PP, treated as touching the eye, forms a virtual image of the page at the near point, so the eye can focus
// it; f = 1/P. When the page is already at or beyond the near point no lens is needed (P = 0). Two panels: the page without
// and with the glasses. Static scene that can be turned.
import { formatFixed, formatNumber } from '../../../core/format';
import {
  RETINA_DISTANCE, canFocus, eyePowerFor, hyperopiaCorrection, imageDistance, lensPower, maxAccommodation,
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
const toX = logScale(10, 200, X1, X0); // near objects on the right, next to the eye
const EPS = 1e-9; // tolerance on distances in m for the clear/blurred test (the image lands on the near point up to rounding)

export interface HyperopiaValues {
  /** near point PP, cm */
  near: number;
  /** reading distance, cm */
  reading: number;
}

/** What an eye with near point `pp` (far point at infinity) does with a point at `distance` m in front of it. */
function eyeLooksAt(distance: number, pp: number) {
  const relaxed = lensPower(RETINA_DISTANCE);
  const strongest = relaxed + maxAccommodation(pp);
  const eyePower = Math.min(strongest, Math.max(relaxed, eyePowerFor(distance)));
  return { clear: canFocus(distance + EPS, pp), eyePower, image: imageDistance(distance, eyePower) };
}

/** Pure physics for this scene (dioptre, metres). */
export function computeHyperopia({ near, reading }: HyperopiaValues) {
  const pp = near / 100;
  const s = reading / 100;
  const power = hyperopiaCorrection(pp, s);
  const needLens = power > 0;
  const image = imageDistance(s, power); // with no lens (P = 0) this is -s: the eye sees the page itself
  // the eye looks at the image the glasses form; for a reading distance inside the focal length it is virtual, so this is |d_i|
  const seenAt = Math.abs(image);
  return {
    pp, s, power, needLens, focal: needLens ? 1 / power : Infinity, image, seenAt,
    bare: eyeLooksAt(s, pp), glasses: eyeLooksAt(seenAt, pp),
  };
}

export function createScene(host: HTMLElement): Scene<HyperopiaValues> {
  const { root, svg } = mountSvg(host, 'Rabun dekat: mata tanpa dan dengan kacamata lensa cembung, bayangan maya halaman di titik dekat');
  const title = svgEl('text', { class: 'ey-strong ey-halo', x: 10, y: 16 });
  const detail = svgEl('text', { class: 'ey-text ey-halo', x: 10, y: 31 });
  svg.append(title, detail);
  svg.append(
    svgEl('rect', { ...zoneMark(COLORS.clear), y: 249 }),
    svgEl('text', { class: 'ey-muted', x: 23, y: 257 }, 'daerah jelas mata: titik dekat sampai jauh tak hingga'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 273 }, 'Model mata tereduksi; kacamata dianggap menempel pada mata.'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 288 }, 'Jarak logaritmik, mata tidak berskala, geseran titik fokus dibesar-besarkan.'),
  );

  let readout: Readout;
  let values: HyperopiaValues;

  const picture = eyePicture(svg, PIVOT_Y, (parts, view) => {
    const { near, reading } = values;
    const r = computeHyperopia(values);
    parts.ruler(toX, [10, 20, 30, 50, 100, 200], SCALE_Y, X0, X1, DEPTH);
    // clear region of this eye, from the near point out to the far end of the scale
    const xn = toX(near);
    parts.zone(X0, Math.max(X0 + 1.5, xn), BAND_TOP, SCALE_Y, DEPTH, COLORS.clear);
    view.label(parts.at(xn, SCALE_Y - 8, DEPTH / 2), 'ey-small', `PP ${formatNumber(near, 0)} cm`, { dx: 5, dy: 2, anchor: 'start' });
    const xo = toX(reading);
    const page = (y: number) => {
      view.box(parts.at(xo, y), [3, 18, 26], COLORS.object, { bias: 30 });
      view.label(parts.at(xo, y), 'ey-small', 'halaman', { dy: 22 });
    };

    // without glasses: rays from the page straight into the eye
    parts.eye(EYE1, r.bare.eyePower);
    parts.axis(10, EYE1.lensX - 4, AY1);
    for (const s of [-1, 0, 1]) parts.ray(xo, AY1, EYE1.lensX, AY1 + s * RAY_H);
    parts.eyeRays(EYE1, RAY_H, focusX(EYE1, r.bare.image));
    page(AY1);

    // with glasses: rays from the page to the converging lens, then as if from the virtual image at the near point
    parts.eye(EYE2, r.glasses.eyePower);
    let hEye = RAY_H;
    if (r.needLens) {
      parts.lens(GX, AY2, 20, 5, COLORS.glasses);
      parts.axis(10, GX - 6, AY2);
      const xi = toX(r.seenAt * 100);
      const hg = 13;
      hEye = (hg * (EYE2.lensX - xi)) / (GX - xi);
      for (const s of [-1, 1]) {
        parts.ray(xo, AY2, GX, AY2 + s * hg);
        parts.ray(GX, AY2 + s * hg, EYE2.lensX, AY2 + s * hEye);
        parts.ray(GX, AY2 + s * hg, xi, AY2, true, COLORS.image);
      }
      parts.image(xi, AY2);
      view.label(parts.at(xi, AY2), 'ey-small', 'bayangan maya', { dy: -11, fill: COLORS.image });
    } else {
      parts.axis(10, EYE2.lensX - 4, AY2);
      for (const s of [-1, 1]) parts.ray(xo, AY2, EYE2.lensX, AY2 + s * RAY_H);
    }
    parts.ray(xo, AY2, EYE2.lensX, AY2);
    parts.eyeRays(EYE2, hEye, focusX(EYE2, r.glasses.image));
    page(AY2);
    view.label(parts.at(10, AY1 - 30), 'ey-small', 'Tanpa kacamata', { anchor: 'start' });
    view.label(parts.at(10, AY2 - 30), 'ey-small', r.needLens ? `Dengan kacamata ${signedDiopter(r.power, 2)} D` : 'Tanpa lensa (tidak perlu)', { anchor: 'start' });
    parts.state(378, AY1 - 20, r.bare.clear);
    parts.state(378, AY2 - 20, r.glasses.clear);
    view.label(parts.at(318, AY1 + EYE1.ry), 'ey-muted', `fokus ${focusPlace(r.bare.image)}`, { dy: 12 });
    view.label(parts.at(318, AY2 + EYE2.ry), 'ey-muted', `fokus ${focusPlace(r.glasses.image)}`, { dy: 12 });
  });

  function describe(): Readout {
    const { near, reading } = values;
    const r = computeHyperopia(values);
    const pText = signedDiopter(r.power, 2);
    const fText = r.needLens ? formatNumber(r.focal * 100, 1) : '';
    const img = imageText(r.image);
    const invS = formatFixed(1 / r.s, 2);
    const invPP = formatFixed(1 / r.pp, 2);
    const rawPower = 1 / r.s - 1 / r.pp;
    title.textContent = `Rabun dekat: titik dekat ${formatNumber(near, 0)} cm, jarak baca ${formatNumber(reading, 0)} cm`;
    detail.textContent = r.needLens
      ? `Kacamata P = 1/s − 1/PP = ${pText} D, f = ${fText} cm`
      : 'Halaman sudah tidak lebih dekat dari titik dekat: tidak perlu lensa';

    const lensLine = `P = 1/s − 1/PP = 1/${formatFixed(r.s, 2)} m − 1/${formatFixed(r.pp, 2)} m = ${invS} D − ${invPP} D`;
    return {
      formulaHtml: r.needLens
        ? `${lensLine} = <b>${pText} D</b>,   f = 1/P = <b>${fText} cm</b><br>` +
          `1/d<sub>i</sub> = P − 1/d<sub>o</sub> = ${pText} D − ${invS} D = ${signedDiopter(r.power - 1 / r.s, 2)} D, d<sub>i</sub> = <b>${img.signed}</b> ` +
          `(bayangan ${img.place})<br>` +
          (r.glasses.clear
            ? `bayangan ada di titik dekat ${formatNumber(near, 0)} cm: <b>jelas</b>`
            : `bayangan lebih dekat dari titik dekat ${formatNumber(near, 0)} cm: <b>kabur</b>`)
        : `${lensLine} ${rawPower < -1e-9 ? '&lt; 0' : '= 0'}, jadi P = <b>0 D</b> (tidak perlu lensa)<br>` +
          `halaman ${formatNumber(reading, 0)} cm sudah tidak lebih dekat dari titik dekat ${formatNumber(near, 0)} cm: <b>jelas</b> tanpa lensa`,
      items: [
        { label: 'Titik dekat (PP)', value: formatNumber(near, 0), unit: 'cm' },
        { label: 'Jarak baca (s)', value: formatNumber(reading, 0), unit: 'cm' },
        r.needLens ? { label: 'Kekuatan kacamata (P)', value: pText, unit: 'dioptri (D)' } : { label: 'Kekuatan kacamata (P)', value: '0', unit: 'D (tidak perlu lensa)' },
        r.needLens ? { label: 'Jarak fokus kacamata (f)', value: fText, unit: 'cm' } : { label: 'Jarak fokus kacamata (f)', value: 'tidak ada (tanpa lensa)' },
        r.needLens
          ? { label: 'Bayangan halaman oleh kacamata', value: img.place }
          : { label: 'Yang dilihat mata', value: `halaman itu sendiri, ${formatNumber(reading, 0)} cm di depan mata` },
        { label: 'Tanpa kacamata', value: `${r.bare.clear ? 'jelas' : 'kabur'} (fokus ${focusPlace(r.bare.image)}, ${mmText(r.bare.image)} mm dari lensa mata)` },
        { label: r.needLens ? 'Dengan kacamata' : 'Tanpa lensa', value: `${r.glasses.clear ? 'jelas' : 'kabur'} (fokus ${focusPlace(r.glasses.image)}, ${mmText(r.glasses.image)} mm dari lensa mata)` },
      ],
      note:
        (r.needLens
          ? 'Lensa cembung membuat halaman tampak lebih jauh: bayangan mayanya jatuh di titik dekat, jarak terdekat yang masih bisa difokuskan mata ini. '
          : 'Jarak baca tidak lebih dekat dari titik dekat, jadi mata bisa memfokuskan halaman tanpa lensa. ') +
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
