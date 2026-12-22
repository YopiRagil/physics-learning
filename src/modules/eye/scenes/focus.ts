// Dasar level: accommodation of a reduced eye. The eye lens needs P = 1/d_o + 1/d_i (d_i = 17 mm) to put an object on the
// retina; relaxed (object at infinity) it has 1/d_i, and it can add at most 1/near point. An object closer than the near
// point cannot be focused: the eye stays at its strongest power and the image falls behind the retina. Static scene.
import { formatFixed, formatNumber } from '../../../core/format';
import {
  RETINA_DISTANCE, accommodationFor, canFocus, eyePowerFor, imageDistance, lensPower, maxAccommodation,
} from '../../../core/physics/eye';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS, type EyeGeometry, drawEye, drawScale, eyeRays, focusPlace, focusX, logScale, mmText, mountSvg, ray, setState, signedDiopter,
} from './view';

const AY = 132;
const EYE: EyeGeometry = { lensX: 250, retinaX: 340, axisY: AY, lensHalf: 26, rx: 49, ry: 46, pxPerMm: 18 };
const RAY_H = 19;
const SCALE_Y = 214;
const toX = logScale(10, 500, 225, 20); // near objects on the right, next to the eye

export interface FocusValues {
  /** object distance, cm */
  distance: number;
  /** near point, cm */
  near: number;
}

/** Pure physics for this scene (dioptre, metres). */
export function computeFocus({ distance, near }: FocusValues) {
  const d = distance / 100;
  const n = near / 100;
  const needed = eyePowerFor(d);
  const relaxed = lensPower(RETINA_DISTANCE);
  const accommodation = accommodationFor(d);
  const maxAcc = maxAccommodation(n);
  const clear = canFocus(d, n);
  // a blurred eye stays at its strongest power, relaxed power plus the largest accommodation
  const eyePower = clear ? needed : relaxed + maxAcc;
  return { d, n, needed, relaxed, accommodation, maxAcc, clear, eyePower, strongest: relaxed + maxAcc, image: imageDistance(d, eyePower) };
}

export function createScene(host: HTMLElement): Scene<FocusValues> {
  const { root, svg } = mountSvg(host, 'Mata tereduksi melihat benda: lensa mata, retina, sinar, dan titik dekat');
  const band = svgEl('g');
  const scale = svgEl('g');
  const eyeLayer = svgEl('g');
  const rays = svgEl('g');
  const marks = svgEl('g');
  const title = svgEl('text', { class: 'ey-strong ey-halo', x: 10, y: 16 });
  const detail = svgEl('text', { class: 'ey-text ey-halo', x: 10, y: 31 });
  const place = svgEl('text', { class: 'ey-muted ey-halo', x: 10, y: 46 });
  const state = svgEl('text', { class: 'ey-state ey-halo', x: (EYE.lensX + EYE.retinaX) / 2, y: AY - EYE.ry - 8, 'text-anchor': 'middle' });
  svg.append(band, scale, eyeLayer, rays, marks, title, detail, place, state);
  svg.append(
    svgEl('line', { class: 'ey-axis', x1: 10, y1: AY, x2: EYE.lensX - 4, y2: AY, 'stroke-dasharray': '2 3' }),
    svgEl('text', { class: 'ey-small ey-halo', x: EYE.lensX, y: AY + EYE.ry + 14, 'text-anchor': 'middle' }, 'lensa mata'),
    svgEl('text', { class: 'ey-small ey-halo', x: EYE.retinaX + 4, y: AY + EYE.ry + 14, 'text-anchor': 'middle' }, 'retina'),
    svgEl('rect', { x: 10, y: 240, width: 9, height: 9, fill: COLORS.tooNear, stroke: COLORS.blurred, 'stroke-width': 0.8 }),
    svgEl('text', { class: 'ey-muted', x: 23, y: 248 }, 'lebih dekat dari titik dekat: tidak bisa difokuskan'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 266 }, 'Model mata tereduksi: satu lensa, 17 mm ke retina (mata tidak berskala).'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 281 }, 'Jarak benda berskala logaritmik; geseran titik fokus dibesar-besarkan.'),
  );
  drawScale(scale, toX, [10, 25, 50, 100, 250, 500], SCALE_Y, 20, 225);

  let readout: Readout;

  function update(values: FocusValues): Readout {
    const { distance, near } = values;
    const r = computeFocus(values);
    band.replaceChildren();
    eyeLayer.replaceChildren();
    rays.replaceChildren();
    marks.replaceChildren();

    // region closer than the near point
    const xn = toX(near);
    band.append(
      svgEl('rect', { x: xn.toFixed(1), y: 70, width: (225 - xn).toFixed(1), height: SCALE_Y - 70, fill: COLORS.tooNear }),
      svgEl('line', { x1: xn.toFixed(1), y1: 66, x2: xn.toFixed(1), y2: SCALE_Y, stroke: COLORS.blurred, 'stroke-width': 1, 'stroke-dasharray': '3 3' }),
      svgEl('text', { class: 'ey-small ey-halo', x: (xn - 3).toFixed(1), y: 72, 'text-anchor': 'end' }, `titik dekat ${formatNumber(near, 0)} cm`),
    );

    drawEye(eyeLayer, EYE, r.eyePower);
    const xo = toX(distance);
    for (const s of [-1, 1]) ray(rays, xo, AY, EYE.lensX, AY + s * RAY_H);
    ray(rays, xo, AY, EYE.lensX, AY);
    eyeRays(rays, EYE, RAY_H, focusX(EYE, r.image));
    marks.append(
      svgEl('circle', { cx: xo.toFixed(1), cy: AY, r: 3.5, fill: COLORS.object }),
      svgEl('text', { class: 'ey-small ey-halo', x: Math.max(24, xo).toFixed(1), y: AY + 17, 'text-anchor': 'middle' }, 'benda'),
    );

    const neededText = signedDiopter(r.needed, 1);
    const relaxedText = signedDiopter(r.relaxed, 1);
    const accText = formatFixed(r.accommodation, 2);
    const maxText = formatFixed(r.maxAcc, 2);
    const placeText = focusPlace(r.image);
    title.textContent = `Benda ${formatNumber(distance, 0)} cm, titik dekat ${formatNumber(near, 0)} cm`;
    detail.textContent = r.clear
      ? `Lensa mata ${neededText} D (rileks ${signedDiopter(r.relaxed, 2)} D, akomodasi +${accText} D)`
      : `Perlu ${neededText} D, lensa mata paling kuat ${signedDiopter(r.strongest, 1)} D`;
    place.textContent = `Sinar bertemu ${placeText}.`;
    setState(state, r.clear);

    readout = {
      formulaHtml:
        `P = 1/d<sub>o</sub> + 1/d<sub>i</sub> = 1/${formatFixed(r.d, 2)} m + 1/${formatFixed(RETINA_DISTANCE, 3)} m = ${accText} D + ${formatFixed(r.relaxed, 2)} D ≈ <b>${neededText} D</b><br>` +
        (r.clear
          ? `akomodasi ${accText} D ≤ akomodasi maksimum 1/${formatFixed(r.n, 2)} m = ${maxText} D: <b>jelas</b>`
          : `akomodasi ${accText} D > akomodasi maksimum 1/${formatFixed(r.n, 2)} m = ${maxText} D: <b>kabur</b>`),
      items: [
        { label: 'Jarak benda (dₒ)', value: formatNumber(distance, 0), unit: 'cm' },
        { label: 'Titik dekat', value: formatNumber(near, 0), unit: 'cm' },
        { label: 'Kekuatan lensa mata yang diperlukan', value: neededText, unit: 'dioptri (D)' },
        { label: 'Kekuatan lensa mata saat rileks', value: relaxedText, unit: 'D' },
        { label: 'Akomodasi yang diperlukan (1/dₒ)', value: `+${accText}`, unit: 'D' },
        { label: 'Akomodasi maksimum (1/titik dekat)', value: `+${maxText}`, unit: 'D' },
        { label: 'Bayangan di dalam mata', value: `${mmText(r.image)} mm dari lensa (${placeText})` },
        { label: 'Keadaan', value: r.clear ? 'jelas' : 'kabur' },
      ],
      note:
        (r.clear
          ? 'Benda tidak lebih dekat dari titik dekat, jadi lensa mata bisa menambah kekuatannya (berakomodasi) sampai bayangan tepat di retina. '
          : `Benda lebih dekat dari titik dekat. Lensa mata sudah sekuat mungkin (${signedDiopter(r.strongest, 1)} D), tetapi bayangan tetap jatuh di belakang retina. `) +
        'Model mata tereduksi: satu lensa dengan jarak tetap 17 mm ke retina (nilai buku teks yang dibulatkan) dan titik jauh di tak hingga. Ini model fisika, bukan pemeriksaan mata.',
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
