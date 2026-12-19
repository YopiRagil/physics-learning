// Lanjut level: Keplerian refracting telescope in normal adjustment. Parallel rays from a very distant object (the Moon)
// meet in the common focal plane, where the objective forms a real, inverted image; the eyepiece sends them out parallel
// again at a larger angle. M = f_ob / f_ok, length f_ob + f_ok (refractingTelescope). The ray diagram is schematic (the two
// focal lengths use different horizontal scales and the angles are exaggerated); the lower panel compares the apparent
// size of the Moon (about 0.5 deg, a rounded value) with the naked eye and through the telescope, beta = M x 0.5 deg
// (small-angle approximation). Static scene.
import { formatNumber } from '../../../core/format';
import { refractingTelescope } from '../../../core/physics/instruments';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, convexLens, eye, focusMark, mountSvg, ray, setSubText, uprightArrow } from './view';

const AY = 95; // principal axis
const XOB = 40; // objective
const K_OB = 1.2; // px per cm along the objective focal length (schematic)
const K_OK = 4; // px per cm along the eyepiece focal length (schematic)
const Y1 = 16; // px, drawn height of the real image at the focal point (below the axis)
const OB_HALF = 30;
const OK_HALF = 45;
const EYE_X = 378;
const HITS = [-24, 0, 24]; // px, where the three incoming rays meet the objective
/** Apparent angular diameter of the Moon, degrees (rounded textbook value). */
const MOON_DEG = 0.5;
const VIEW = { y: 246, r: 38, naked: 100, scope: 300, pxPerDeg: 2 };

export interface TelescopeValues {
  /** objective focal length, cm */
  objective: number;
  /** eyepiece focal length, cm */
  eyepiece: number;
}

/** Pure physics for this scene: lengths in cm, angles in degrees. */
export function computeTelescope({ objective, eyepiece }: TelescopeValues) {
  const t = refractingTelescope(objective / 100, eyepiece / 100);
  return { magnification: t.magnification, lengthCm: t.length * 100, moonDeg: MOON_DEG, apparentDeg: t.magnification * MOON_DEG };
}

const one = (v: number): string => formatNumber(v, 1);

export function createScene(host: HTMLElement): Scene<TelescopeValues> {
  const { root, svg } = mountSvg(host, 'Teleskop bias Kepler: sinar sejajar dari Bulan, lensa objektif, bayangan di bidang fokus bersama (bidang yang melewati titik fokus), lensa okuler, dan perbandingan ukuran tampak Bulan');
  const rays = svgEl('g');
  const shapes = svgEl('g');
  const title = svgEl('text', { class: 'oi-strong oi-halo', x: 10, y: 16 }, 'Teleskop bias (Kepler), penyetelan normal');
  const detail = svgEl('text', { class: 'oi-text oi-halo', x: 10, y: 31 });
  svg.append(
    svgEl('line', { class: 'oi-axis', x1: 0, y1: AY, x2: 400, y2: AY }),
    convexLens(XOB, AY, OB_HALF, 5),
    svgEl('text', { class: 'oi-text oi-halo', x: XOB, y: AY - OB_HALF - 6, 'text-anchor': 'middle' }, 'objektif'),
    eye(EYE_X, AY),
    rays, shapes, title, detail,
    svgEl('text', { class: 'oi-muted', x: 10, y: 187 }, 'Diagram sinar skematis: jarak tidak berskala dan sudut dibesar-besarkan.'),
  );

  // lower panel: two equal fields of view, Moon diameter proportional to its apparent angle
  const nakedLabel = svgEl('text', { class: 'oi-text', x: VIEW.naked, y: 200, 'text-anchor': 'middle' });
  const scopeLabel = svgEl('text', { class: 'oi-text', x: VIEW.scope, y: 200, 'text-anchor': 'middle' });
  const nakedMoon = svgEl('circle', { cx: VIEW.naked, cy: VIEW.y, fill: COLORS.moon });
  const scopeMoon = svgEl('circle', { cx: VIEW.scope, cy: VIEW.y, fill: COLORS.moon });
  svg.append(
    svgEl('circle', { cx: VIEW.naked, cy: VIEW.y, r: VIEW.r, fill: '#0b1220', stroke: '#475569', 'stroke-width': 1 }),
    svgEl('circle', { cx: VIEW.scope, cy: VIEW.y, r: VIEW.r, fill: '#0b1220', stroke: '#475569', 'stroke-width': 1 }),
    nakedMoon, scopeMoon, nakedLabel, scopeLabel,
    svgEl('text', { class: 'oi-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'Diameter Bulan di gambar sebanding dengan sudut tampaknya.'),
  );
  const eyepieceLens = svgEl('g');
  svg.insertBefore(eyepieceLens, rays);

  let readout: Readout;

  function update(values: TelescopeValues): Readout {
    const { objective, eyepiece } = values;
    const r = computeTelescope(values);
    rays.replaceChildren();
    shapes.replaceChildren();

    const xF = XOB + objective * K_OB;
    const xE = xF + eyepiece * K_OK;
    const slopeIn = Y1 / (xF - XOB); // downward, parallel incoming rays
    const slopeOut = -Y1 / (xE - xF); // upward, parallel outgoing rays
    eyepieceLens.replaceChildren(
      convexLens(xE, AY, OK_HALF, 7),
      svgEl('text', { class: 'oi-text oi-halo', x: xE, y: AY - OK_HALF - 6, 'text-anchor': 'middle' }, 'okuler'),
    );
    const colors = [COLORS.ray1, COLORS.ray2, COLORS.ray3];
    HITS.forEach((y0, i) => {
      const yLens = AY + y0;
      const yEye = AY + Y1 + (Y1 - y0) * ((xE - xF) / (xF - XOB));
      ray(rays, colors[i], 4, yLens - slopeIn * (XOB - 4), XOB, yLens);
      ray(rays, colors[i], XOB, yLens, xE, yEye);
      ray(rays, colors[i], xE, yEye, 400, yEye + slopeOut * (400 - xE));
    });
    focusMark(shapes, xF, AY, 'F', false);
    shapes.append(
      uprightArrow(xF, AY, AY + Y1, COLORS.image),
      svgEl('text', { class: 'oi-small oi-halo', x: xF - 3, y: 134, 'text-anchor': 'end', fill: COLORS.image }, 'bayangan nyata'),
      svgEl('text', { class: 'oi-small oi-halo', x: 6, y: 45 }, 'dari Bulan'),
      // focal lengths and length of the tube
      svgEl('line', { class: 'oi-dim', x1: XOB, y1: 152, x2: xF, y2: 152 }),
      setSubText(svgEl('text', { class: 'oi-muted', x: (XOB + xF) / 2, y: 148, 'text-anchor': 'middle' }), `f_ob = ${formatNumber(objective, 0)} cm`),
      svgEl('line', { class: 'oi-dim', x1: xF, y1: 152, x2: xE, y2: 152 }),
      setSubText(svgEl('text', { class: 'oi-muted', x: xE + 4, y: 156 }), `f_ok = ${formatNumber(eyepiece, 0)} cm`),
      svgEl('line', { class: 'oi-dim', x1: XOB, y1: 171, x2: xE, y2: 171 }),
      svgEl('line', { class: 'oi-axis', x1: XOB, y1: 166, x2: XOB, y2: 176 }),
      svgEl('line', { class: 'oi-axis', x1: xE, y1: 166, x2: xE, y2: 176 }),
      svgEl('text', { class: 'oi-muted', x: (XOB + xE) / 2, y: 167, 'text-anchor': 'middle' }, `panjang ${formatNumber(r.lengthCm, 0)} cm`),
    );

    const mText = one(r.magnification);
    const moonText = formatNumber(r.moonDeg, 1);
    const betaText = one(r.apparentDeg);
    setSubText(detail, `M = f_ob / f_ok = ${formatNumber(objective, 0)} cm / ${formatNumber(eyepiece, 0)} cm = ${mText}×`);
    nakedLabel.textContent = `mata telanjang: ${moonText}°`;
    scopeLabel.textContent = `lewat teleskop: ≈ ${betaText}°`;
    nakedMoon.setAttribute('r', ((r.moonDeg * VIEW.pxPerDeg) / 2).toFixed(2));
    scopeMoon.setAttribute('r', Math.min(VIEW.r - 1, (r.apparentDeg * VIEW.pxPerDeg) / 2).toFixed(2));

    readout = {
      formulaHtml:
        `M = f<sub>ob</sub> / f<sub>ok</sub> = ${formatNumber(objective, 0)} cm / ${formatNumber(eyepiece, 0)} cm = <b>${mText}×</b>,   ` +
        `panjang = f<sub>ob</sub> + f<sub>ok</sub> = <b>${formatNumber(r.lengthCm, 0)} cm</b><br>` +
        `Bulan: β ≈ M α = ${mText} × ${moonText}° ≈ <b>${betaText}°</b> (hitungan sudut kecil)`,
      items: [
        { label: 'Jarak fokus objektif (f_ob)', value: formatNumber(objective, 0), unit: 'cm' },
        { label: 'Jarak fokus okuler (f_ok)', value: formatNumber(eyepiece, 0), unit: 'cm' },
        { label: 'Perbesaran sudut (M)', value: mText, unit: '×' },
        { label: 'Panjang teleskop', value: formatNumber(r.lengthCm, 0), unit: 'cm' },
        { label: 'Sudut tampak Bulan tanpa teleskop (α)', value: moonText, unit: '°' },
        { label: 'Sudut tampak Bulan lewat teleskop (β)', value: `≈ ${betaText}`, unit: '°' },
      ],
      note:
        'Bayangan akhir terbalik dan berada di tak terhingga, jadi mata melihatnya tanpa berakomodasi. ' +
        (r.apparentDeg > 20
          ? 'Untuk sudut sebesar ini hitungan sudut kecil β ≈ M α hanya perkiraan kasar. '
          : '') +
        'Sudut tampak Bulan 0,5° adalah nilai yang dibulatkan. Lensa tipis ideal.',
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
