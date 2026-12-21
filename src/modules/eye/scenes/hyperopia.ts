// Lanjut level: hyperopia (rabun dekat). The eye's near point PP is farther than the page at reading distance s. A converging
// lens P = 1/s - 1/PP, treated as touching the eye, forms a virtual image of the page at the near point, so the eye can focus
// it; f = 1/P. When the page is already at or beyond the near point no lens is needed (P = 0). Two panels: the page without
// and with the glasses. Static scene.
import { formatFixed, formatNumber } from '../../../core/format';
import {
  RETINA_DISTANCE, canFocus, eyePowerFor, hyperopiaCorrection, imageDistance, lensPower, maxAccommodation,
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
    svgEl('rect', { x: 10, y: 246, width: 9, height: 9, fill: COLORS.band, stroke: COLORS.clear, 'stroke-width': 0.8 }),
    svgEl('text', { class: 'ey-muted', x: 23, y: 254 }, 'daerah jelas mata: titik dekat sampai jauh tak hingga'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 271 }, 'Model mata tereduksi; kacamata dianggap menempel pada mata.'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 286 }, 'Jarak logaritmik, mata tidak berskala, geseran titik fokus dibesar-besarkan.'),
  );
  // x2 is set in update (it depends on whether glasses are needed)
  const axis2 = svgEl('line', { class: 'ey-axis', x1: 10, y1: AY2, y2: AY2, 'stroke-dasharray': '2 3' });
  svg.append(axis2);
  drawScale(scale, toX, [10, 20, 30, 50, 100, 200], SCALE_Y, X0, X1);

  let readout: Readout;

  function update(values: HyperopiaValues): Readout {
    const { near, reading } = values;
    const r = computeHyperopia(values);
    band.replaceChildren();
    eyes.replaceChildren();
    rays.replaceChildren();
    marks.replaceChildren();

    // clear region of this eye, from the near point out to the far end of the scale
    const xn = toX(near);
    band.append(
      svgEl('rect', { x: X0, y: BAND_TOP, width: Math.max(1.5, xn - X0).toFixed(1), height: BAND_BOTTOM - BAND_TOP, fill: COLORS.band, stroke: COLORS.clear, 'stroke-width': 0.6 }),
      svgEl('text', { class: 'ey-small ey-halo', x: (xn + 3).toFixed(1), y: BAND_BOTTOM + 8 }, `PP ${formatNumber(near, 0)} cm`),
    );

    const xo = toX(reading);
    const page = (y: number) => svgEl('rect', { x: (xo - 2).toFixed(1), y: y - 7, width: 4, height: 14, fill: COLORS.object });

    // without glasses: rays from the page straight into the eye
    drawEye(eyes, EYE1, r.bare.eyePower);
    for (const s of [-1, 1]) ray(rays, xo, AY1, EYE1.lensX, AY1 + s * RAY_H);
    ray(rays, xo, AY1, EYE1.lensX, AY1);
    eyeRays(rays, EYE1, RAY_H, focusX(EYE1, r.bare.image));
    marks.append(page(AY1), svgEl('text', { class: 'ey-small ey-halo', x: xo.toFixed(1), y: AY1 + 19, 'text-anchor': 'middle' }, 'halaman'));

    // with glasses: rays from the page to the converging lens, then as if from the virtual image at the near point
    drawEye(eyes, EYE2, r.glasses.eyePower);
    let hEye = RAY_H;
    if (r.needLens) {
      eyes.append(glassesLens(GX, AY2, 20, true));
      axis2.setAttribute('x2', String(GX - 6));
      const xi = toX(r.seenAt * 100);
      const hg = 13;
      hEye = (hg * (EYE2.lensX - xi)) / (GX - xi);
      for (const s of [-1, 1]) {
        ray(rays, xo, AY2, GX, AY2 + s * hg);
        ray(rays, GX, AY2 + s * hg, EYE2.lensX, AY2 + s * hEye);
        ray(rays, GX, AY2 + s * hg, xi, AY2, true, COLORS.image);
      }
      marks.append(
        svgEl('circle', { cx: xi.toFixed(1), cy: AY2, r: 3.5, fill: 'none', stroke: COLORS.image, 'stroke-width': 1.5 }),
        svgEl('text', { class: 'ey-small ey-halo', x: Math.max(42, xi).toFixed(1), y: AY2 - 11, 'text-anchor': 'middle', fill: COLORS.image }, 'bayangan maya'),
      );
    } else {
      axis2.setAttribute('x2', String(EYE2.lensX - 4));
      for (const s of [-1, 1]) ray(rays, xo, AY2, EYE2.lensX, AY2 + s * RAY_H);
    }
    ray(rays, xo, AY2, EYE2.lensX, AY2);
    eyeRays(rays, EYE2, hEye, focusX(EYE2, r.glasses.image));
    marks.append(page(AY2), svgEl('text', { class: 'ey-small ey-halo', x: xo.toFixed(1), y: AY2 + 19, 'text-anchor': 'middle' }, 'halaman'));

    const pText = signedDiopter(r.power, 2);
    const fText = r.needLens ? formatNumber(r.focal * 100, 1) : '';
    const img = imageText(r.image);
    const invS = formatFixed(1 / r.s, 2);
    const invPP = formatFixed(1 / r.pp, 2);
    const rawPower = 1 / r.s - 1 / r.pp;
    setState(state1, r.bare.clear);
    setState(state2, r.glasses.clear);
    place1.textContent = `fokus ${focusPlace(r.bare.image)}`;
    place2.textContent = `fokus ${focusPlace(r.glasses.image)}`;
    title.textContent = `Rabun dekat: titik dekat ${formatNumber(near, 0)} cm, jarak baca ${formatNumber(reading, 0)} cm`;
    detail.textContent = r.needLens
      ? `Kacamata P = 1/s − 1/PP = ${pText} D, f = ${fText} cm`
      : 'Halaman sudah tidak lebih dekat dari titik dekat: tidak perlu lensa';
    glassesTitle.textContent = r.needLens ? `Dengan kacamata ${pText} D` : 'Tanpa lensa (tidak perlu)';

    const lensLine = `P = 1/s − 1/PP = 1/${formatFixed(r.s, 2)} m − 1/${formatFixed(r.pp, 2)} m = ${invS} D − ${invPP} D`;
    readout = {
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
