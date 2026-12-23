// Dasar level: accommodation of a reduced eye. The eye lens needs P = 1/d_o + 1/d_i (d_i = 17 mm) to put an object on the
// retina; relaxed (object at infinity) it has 1/d_i, and it can add at most 1/near point. An object closer than the near
// point cannot be focused: the eye stays at its strongest power and the image falls behind the retina. Static scene that can be turned.
import { formatFixed, formatNumber } from '../../../core/format';
import {
  RETINA_DISTANCE, accommodationFor, canFocus, eyePowerFor, imageDistance, lensPower, maxAccommodation,
} from '../../../core/physics/eye';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, type EyeGeometry, eyePicture, focusPlace, focusX, logScale, mmText, mountSvg, signedDiopter, zoneMark } from './view';

const AY = 132;
const EYE: EyeGeometry = { lensX: 250, retinaX: 340, axisY: AY, lensHalf: 26, rx: 49, ry: 46, pxPerMm: 18 };
const RAY_H = 19;
const SCALE_Y = 208;
const TOO_NEAR_TOP = 72;
const DEPTH = 56; // px, of the ruler and the zone on it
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
  const title = svgEl('text', { class: 'ey-strong ey-halo', x: 10, y: 16 });
  const detail = svgEl('text', { class: 'ey-text ey-halo', x: 10, y: 31 });
  const place = svgEl('text', { class: 'ey-muted ey-halo', x: 10, y: 46 });
  svg.append(title, detail, place);
  svg.append(
    svgEl('rect', { ...zoneMark(COLORS.blurred), y: 248 }),
    svgEl('text', { class: 'ey-muted', x: 23, y: 256 }, 'lebih dekat dari titik dekat: tidak bisa difokuskan'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 272 }, 'Model mata tereduksi: satu lensa, 17 mm ke retina (mata tidak berskala).'),
    svgEl('text', { class: 'ey-muted', x: 10, y: 287 }, 'Jarak benda berskala logaritmik; geseran titik fokus dibesar-besarkan.'),
  );

  let readout: Readout;
  let values: FocusValues;

  const picture = eyePicture(svg, AY, (parts, view) => {
    const { distance, near } = values;
    const r = computeFocus(values);
    parts.ruler(toX, [10, 25, 50, 100, 250, 500], SCALE_Y, 20, 225, DEPTH);
    // region closer than the near point
    const xn = toX(near);
    parts.zone(xn, 225, TOO_NEAR_TOP, SCALE_Y, DEPTH, COLORS.blurred);
    view.label(parts.at(xn, TOO_NEAR_TOP, DEPTH / 2), 'ey-small', `titik dekat ${formatNumber(near, 0)} cm`, { dx: -4, dy: 3, anchor: 'end' });

    parts.eye(EYE, r.eyePower);
    parts.axis(10, EYE.lensX - 4, AY);
    const xo = toX(distance);
    for (const s of [-1, 0, 1]) parts.ray(xo, AY, EYE.lensX, AY + s * RAY_H);
    parts.eyeRays(EYE, RAY_H, focusX(EYE, r.image));
    view.line([parts.at(xo, SCALE_Y), parts.at(xo, AY)], '#94a3b8', 2.5, { bias: 30 });
    view.ball(parts.at(xo, AY), 5, COLORS.object, { bias: 80 });
    view.label(parts.at(xo, AY), 'ey-small', 'benda', { dy: 18 });
    view.label(parts.at(EYE.lensX, AY + EYE.ry), 'ey-small', 'lensa mata', { dx: 6, dy: 14 });
    view.label(parts.at(EYE.retinaX, AY + EYE.ry), 'ey-small', 'retina', { dx: 4, dy: 14 });
    parts.state((EYE.lensX + EYE.retinaX) / 2, AY - EYE.ry - 8, r.clear);
  });

  function describe(): Readout {
    const { distance, near } = values;
    const r = computeFocus(values);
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

    return {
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
