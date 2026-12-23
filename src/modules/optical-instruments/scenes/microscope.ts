// Menengah level: compound microscope with a relaxed eye. The objective forms a real, inverted, enlarged first image at
// the eyepiece's object-side focal point; the eyepiece works as a magnifier and sends parallel rays to the eye (final
// image at infinity). M_ob = L / f_ob, M_ok = N / f_ok, M = M_ob x M_ok (compoundMicroscope). Schematic drawing: right of
// the objective 10 px per cm; left of the objective the distances are drawn three times wider (30 px per cm) so the object
// and the front focal point stay visible. Static scene that can be turned.
import { formatFixed, formatNumber } from '../../../core/format';
import { NEAR_POINT, compoundMicroscope } from '../../../core/physics/instruments';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, benchPicture, mountSvg, setSubText } from './view';

const AY = 130; // principal axis
const XOB = 80; // objective
const K_LEFT = 30; // px per cm left of the objective (widened)
const K_RIGHT = 10; // px per cm right of the objective
const H1 = 35; // px, drawn height of the first image (below the axis)
const OB_HALF = 42;
const OK_HALF = 62;
const EYE_X = 384;
const BENCH_Y = 198; // top of the rail

export interface MicroscopeValues {
  /** objective focal length, cm */
  objective: number;
  /** eyepiece focal length, cm */
  eyepiece: number;
  /** tube length L between the objective's back focal point and the eyepiece's front focal point, cm */
  tube: number;
}

/** Pure physics for this scene: lengths in cm, magnifications as plain numbers. */
export function computeMicroscope({ objective, eyepiece, tube }: MicroscopeValues) {
  return { ...compoundMicroscope(objective / 100, eyepiece / 100, tube / 100), nearCm: NEAR_POINT * 100 };
}

const one = (v: number): string => formatNumber(v, 1);

export function createScene(host: HTMLElement): Scene<MicroscopeValues> {
  const { root, svg } = mountSvg(host, 'Mikroskop majemuk: lensa objektif, bayangan nyata pertama, lensa okuler, dan sinar ke mata');
  const title = svgEl('text', { class: 'oi-strong oi-halo', x: 10, y: 16 }, 'Mikroskop majemuk, mata rileks');
  const detail = svgEl('text', { class: 'oi-text oi-halo', x: 10, y: 31 });
  svg.append(
    title, detail,
    svgEl('text', { class: 'oi-muted', x: 10, y: 254 }, 'Gambar skematis: jarak di kiri objektif digambar 3 kali lebih lebar.'),
    svgEl('text', { class: 'oi-muted', x: 10, y: 268 }, 'Sinar keluar okuler sejajar: bayangan akhir di tak terhingga, terbalik.'),
  );
  const legend = [['sinar sejajar sumbu', COLORS.ray1, 10], ['sinar lewat titik fokus', COLORS.ray2, 130], ['sinar lewat pusat okuler', COLORS.ray3, 262]] as const;
  for (const [text, color, x] of legend) {
    svg.append(svgEl('rect', { x, y: 284, width: 9, height: 9, fill: color }), svgEl('text', { class: 'oi-muted', x: x + 13, y: 292 }, text));
  }

  let readout: Readout;
  let values: MicroscopeValues;

  const picture = benchPicture(svg, AY, BENCH_Y, (bench, view) => {
    const { objective, eyepiece, tube } = values;
    const r = computeMicroscope(values);
    // Layout only (not shown as numbers): Newton's form x x' = f^2 with x' = L puts the object f^2 / L outside the
    // front focal point, which gives exactly the lateral magnification L / f_ob of compoundMicroscope.
    const objectCm = objective + (objective * objective) / tube;
    const xo = XOB - objectCm * K_LEFT;
    const xFront = XOB - objective * K_LEFT;
    const xBack = XOB + objective * K_RIGHT;
    const xI1 = XOB + (objective + tube) * K_RIGHT;
    const xE = xI1 + eyepiece * K_RIGHT;
    const xEyeF = xE + eyepiece * K_RIGHT;
    // object height in the same vertical scale, but at least 4 px so it and its arrowhead stay visible (schematic)
    const h = Math.max(4, H1 / r.objective);

    bench.rail();
    bench.lens(XOB, OB_HALF, 6, 'objektif');
    bench.lens(xE, OK_HALF, 7, 'okuler');
    bench.eye(EYE_X);
    bench.focus(xFront, 'F');
    bench.focus(xBack, xBack - XOB >= 10 ? 'F' : '', false);
    // skip the eyepiece's back focal mark when it would land on the eye drawing
    if (Math.abs(xEyeF - EYE_X) >= 16) bench.focus(xEyeF, 'F', false);

    // ray A: parallel to the axis, through the back focal point, to the first image, on to the eyepiece
    const slopeA = (H1 + h) / (xI1 - XOB);
    const yA = AY + H1 + slopeA * (xE - xI1);
    // after the eyepiece every ray leaves parallel to the ray through the eyepiece centre
    const out = -H1 / (xE - xI1); // dy/dx, upward
    bench.ray(COLORS.ray1, xo, AY - h, XOB, AY - h);
    bench.ray(COLORS.ray1, XOB, AY - h, xE, yA);
    bench.ray(COLORS.ray1, xE, yA, 400, yA + out * (400 - xE));
    // ray B: through the front focal point, parallel inside the tube, through the eyepiece's back focal point
    bench.ray(COLORS.ray2, xo, AY - h, XOB, AY + H1);
    bench.ray(COLORS.ray2, XOB, AY + H1, xE, AY + H1);
    bench.ray(COLORS.ray2, xE, AY + H1, 400, AY + H1 + out * (400 - xE));
    // ray C: from the first image straight through the eyepiece centre
    bench.ray(COLORS.ray3, xI1, AY + H1, 400, AY + H1 + out * (400 - xI1));

    bench.post(xo, AY);
    bench.standing(xo, AY - h, COLORS.object);
    view.label(bench.at(xo, AY), 'oi-small', 'benda', { dx: 3, dy: -13, anchor: 'end' });
    bench.standing(xI1, AY + H1, COLORS.image, true);
    view.label(bench.at(xI1, AY + H1), 'oi-small', 'bayangan 1', { dy: 13, fill: COLORS.image });
    // tube length L between the two inner focal points
    bench.length(xBack, xI1, 220, `L = ${formatNumber(tube, 0)} cm`);
  });

  function describe(): Readout {
    const { objective, eyepiece, tube } = values;
    const r = computeMicroscope(values);
    const fob = formatFixed(objective, 1);
    const fok = formatFixed(eyepiece, 1);
    const nText = formatNumber(r.nearCm, 0);
    setSubText(detail, `M = M_ob × M_ok = ${one(r.objective)} × ${one(r.eyepiece)} = ${one(r.total)}×`);

    return {
      formulaHtml:
        `M<sub>ob</sub> = L / f<sub>ob</sub> = ${formatNumber(tube, 0)} cm / ${fob} cm = ${one(r.objective)}×,   ` +
        `M<sub>ok</sub> = N / f<sub>ok</sub> = ${nText} cm / ${fok} cm = ${one(r.eyepiece)}×<br>` +
        `M = M<sub>ob</sub> × M<sub>ok</sub> = <b>${one(r.total)}×</b>`,
      items: [
        { label: 'Jarak fokus objektif (f_ob)', value: fob, unit: 'cm' },
        { label: 'Jarak fokus okuler (f_ok)', value: fok, unit: 'cm' },
        { label: 'Panjang tabung (L)', value: formatNumber(tube, 0), unit: 'cm' },
        { label: 'Perbesaran objektif (M_ob)', value: one(r.objective), unit: '×' },
        { label: 'Perbesaran okuler (M_ok)', value: one(r.eyepiece), unit: '×' },
        { label: 'Perbesaran total (M)', value: one(r.total), unit: '×' },
      ],
      note:
        'Objektif membentuk bayangan nyata, terbalik, dan diperbesar pada bidang fokus depan okuler; okuler bekerja sebagai lup untuk mata rileks. ' +
        'Hasil kali dihitung dari nilai yang belum dibulatkan. Lensa tipis ideal, sudut kecil, N = 25 cm; angka ilustratif, mikroskop nyata memakai banyak lensa.',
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
