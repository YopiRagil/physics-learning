// Dasar level: a simple magnifier (thin convex lens) in front of the eye. Relaxed eye: the object sits at the focal point,
// the rays leave parallel and the virtual image is at infinity, M = N / f. Near point: the object sits slightly inside the
// focal point (d = f N / (f + N)) so the virtual, upright image is at N = 25 cm, M = N / f + 1. Horizontal distances are to
// scale (12 px per cm) except the eye, drawn a little behind the lens; the object height is chosen so the image fits on the stage. Static scene that can be turned.
import { formatNumber } from '../../../core/format';
import { NEAR_POINT, magnifierAtNearPoint, magnifierRelaxed, objectDistanceForVirtualImage } from '../../../core/physics/instruments';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, benchPicture, mountSvg } from './view';

const AY = 150; // principal axis
const LX = 330; // lens
const K = 12; // px per cm
const LENS_HALF = 55;
const BENCH_Y = 212; // top of the rail
const EYE_X = 374;
const MAX_IMAGE = 100; // px, tallest drawn image in near-point mode
const MAX_OBJECT = 28; // px

export interface MagnifierValues {
  /** focal length, cm */
  focal: number;
  /** 'relaxed' (image at infinity) or 'near' (image at the near point) */
  mode: string;
}

/** Pure physics for this scene: lengths in cm, magnifications as plain numbers. */
export function computeMagnifier({ focal, mode }: MagnifierValues) {
  const f = focal / 100;
  const near = mode === 'near';
  const nearCm = NEAR_POINT * 100;
  const nearObject = objectDistanceForVirtualImage(f, NEAR_POINT) * 100;
  return {
    near,
    nearCm,
    magnification: near ? magnifierAtNearPoint(f) : magnifierRelaxed(f),
    // relaxed eye: object at the focal point, image at infinity
    objectCm: near ? nearObject : focal,
    nearObject,
  };
}

const mag = (m: number): string => formatNumber(m, 2);

export function createScene(host: HTMLElement): Scene<MagnifierValues> {
  const { root, svg } = mountSvg(host, 'Lup: lensa cembung di depan mata, benda, sinar, dan bayangan maya yang diperbesar');
  const title = svgEl('text', { class: 'oi-strong oi-halo', x: 10, y: 16 });
  const detail = svgEl('text', { class: 'oi-text oi-halo', x: 10, y: 31 });
  const imageNote = svgEl('text', { class: 'oi-muted oi-halo', x: 10, y: 46 });
  svg.append(title, detail, imageNote);
  const legend = [['sinar sejajar sumbu', COLORS.ray1, 10], ['sinar lewat pusat lensa', COLORS.ray2, 128]] as const;
  for (const [text, color, x] of legend) {
    svg.append(svgEl('rect', { x, y: 284, width: 9, height: 9, fill: color }), svgEl('text', { class: 'oi-muted', x: x + 13, y: 292 }, text));
  }
  svg.append(
    svgEl('line', { x1: 266, y1: 288.5, x2: 282, y2: 288.5, stroke: COLORS.focus, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }),
    svgEl('text', { class: 'oi-muted', x: 286, y: 292 }, 'perpanjangan sinar'),
  );
  const dimText = svgEl('text', { class: 'oi-muted', x: 10, y: 273 }, 'Jarak mendatar berskala, kecuali letak mata; tinggi benda tidak.');
  svg.append(dimText);

  let readout: Readout;
  let values: MagnifierValues;

  const picture = benchPicture(svg, AY, BENCH_Y, (bench, view) => {
    const { focal } = values;
    const r = computeMagnifier(values);
    // object height chosen from the near-point geometry for this f, so switching the mode only moves the object
    const h = Math.min(MAX_OBJECT, (MAX_IMAGE * r.nearObject) / r.nearCm);
    const xo = LX - r.objectCm * K;
    const fPx = focal * K;
    bench.rail();
    bench.lens(LX, LENS_HALF, 7, 'lup');
    bench.eye(EYE_X);
    view.label(bench.at(EYE_X, AY), 'oi-muted', 'mata', { dy: 26 });
    bench.focus(LX - fPx, 'F');
    // skip the far focal mark when it would land on the eye drawing
    if (Math.abs(LX + fPx - EYE_X) >= 16) bench.focus(LX + fPx, 'F');

    // ray 1: parallel to the axis, then through the far focal point; ray 2: straight through the lens centre
    const slope1 = h / fPx; // downward after the lens
    const slope2 = h / (r.objectCm * K);
    bench.ray(COLORS.ray1, xo, AY - h, LX, AY - h);
    bench.ray(COLORS.ray1, LX, AY - h, 400, AY - h + slope1 * (400 - LX));
    bench.ray(COLORS.ray2, xo, AY - h, 400, AY - h + slope2 * (400 - xo));
    if (r.near) {
      const xi = LX - r.nearCm * K;
      const H = h * (r.nearCm / r.objectCm);
      bench.ray(COLORS.ray1, LX, AY - h, xi, AY - H, true);
      bench.ray(COLORS.ray2, xo, AY - h, xi, AY - H, true);
      bench.standing(xi, AY - H, COLORS.image, true);
      view.label(bench.at(xi, AY - H), 'oi-small', 'bayangan maya, tegak', { dx: 4, dy: -6, anchor: 'start', fill: COLORS.image });
      // near point distance, image to lens
      bench.length(xi, LX, 245, `N = ${formatNumber(r.nearCm, 0)} cm (titik dekat)`);
    } else {
      // back-extensions of the two parallel outgoing rays never meet: image at infinity
      bench.ray(COLORS.ray1, LX, AY - h, 4, AY - h - slope1 * (LX - 4), true);
      bench.ray(COLORS.ray2, xo, AY - h, 4, AY - h - slope2 * (xo - 4), true);
    }
    bench.post(xo, AY);
    bench.standing(xo, AY - h, COLORS.object);
    view.label(bench.at(xo, AY), 'oi-small', 'benda', { dy: 28 });
    bench.length(xo, LX, 229, `d = ${formatNumber(r.objectCm, 2)} cm`, 'left');
  });

  function describe(): Readout {
    const { focal } = values;
    const r = computeMagnifier(values);
    imageNote.textContent = r.near ? '' : 'Sinar keluar sejajar: bayangan maya di tak terhingga.';
    const fText = formatNumber(focal, 0);
    const nText = formatNumber(r.nearCm, 0);
    const mText = mag(r.magnification);
    title.textContent = r.near ? 'Lup, bayangan di titik dekat' : 'Lup, mata rileks';
    detail.textContent = r.near
      ? `M = N/f + 1 = ${nText} cm / ${fText} cm + 1 = ${mText}×`
      : `M = N/f = ${nText} cm / ${fText} cm = ${mText}×`;

    return {
      formulaHtml: r.near
        ? `M = N / f + 1 = ${nText} cm / ${fText} cm + 1 = <b>${mText}×</b><br>` +
          `d = f N / (f + N) = ${fText} × ${nText} / (${fText} + ${nText}) cm = <b>${formatNumber(r.objectCm, 2)} cm</b>`
        : `M = N / f = ${nText} cm / ${fText} cm = <b>${mText}×</b><br>benda di titik fokus: d = f = ${fText} cm`,
      items: [
        { label: 'Jarak fokus lup (f)', value: fText, unit: 'cm' },
        { label: 'Titik dekat (N)', value: nText, unit: 'cm' },
        { label: 'Jarak benda ke lup (d)', value: formatNumber(r.objectCm, 2), unit: 'cm' },
        { label: 'Letak bayangan maya', value: r.near ? `${nText} cm di depan lup` : 'di tak terhingga' },
        { label: 'Perbesaran sudut (M)', value: mText, unit: '×' },
      ],
      note:
        (r.near
          ? 'Benda sedikit di dalam titik fokus, jadi bayangan maya tegak terbentuk di titik dekat. Perbesaran paling besar, tetapi mata harus berakomodasi. '
          : 'Benda tepat di titik fokus, jadi sinar keluar sejajar dan mata melihat tanpa berakomodasi (rileks). ') +
        'Lensa tipis ideal dan pendekatan sudut kecil; N = 25 cm adalah titik dekat mata normal menurut konvensi buku teks.',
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
