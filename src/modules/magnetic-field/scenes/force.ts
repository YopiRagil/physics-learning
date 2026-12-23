// Menengah level: a straight wire in the uniform field between two magnet poles. Field (from N to S, to the right) and wire lie
// in one upright plane, so the angle theta between them and the wire length are drawn true to scale. The learner sets B, I, L and
// theta; the force F = B I L sin(theta) (core/physics/magnetic-field.ts) is perpendicular to both, here toward the viewer by the
// right-hand rule (current flows to the right and downward). The force is drawn as an arrow along z that starts at a ring on the
// wire; its length is fixed, so its size is read from the number.
import { formatFixed, formatNumber } from '../../../core/format';
import { wireForce } from '../../../core/physics/magnetic-field';
import { arc, around, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, addText, drum, isZero, mountSvg, sig3 } from './view';

export interface ForceValues {
  field: number; // T
  current: number; // A
  length: number; // m
  angle: number; // degrees, between wire and field
}

/** Wire half-length in px per metre of wire (1.0 m is drawn 160 px long). */
const PX_PER_M = 80;
const FIELD_YS = [-70, -42, -14, 14, 42, 70];
/** Length of the force arrow, px: only its direction means something, its size is read from the number. */
const FORCE_PX = 92;
const DEG = Math.PI / 180;

export function createScene(host: HTMLElement): Scene<ForceValues> {
  const { root, svg } = mountSvg(host, 'Kawat berarus di antara kutub magnet, sudut antara kawat dan medan, dan arah gaya magnet');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let current: { values: ForceValues; force: number };

  // Wire and field lie in the plane z = 0 (x to the right, y up); the force L x B points to +z, toward the viewer.
  const picture = createPicture3d(svg, { cx: 200, cy: 134, scale: 1, yaw: -0.28, pitch: 0.28 }, (view) => {
    const { values, force } = current;
    view.box([-166, 0, 0], [26, 160, 56], COLORS.north, { bias: -300 });
    view.box([166, 0, 0], [26, 160, 56], COLORS.south, { bias: -300 });
    view.label([-166, 0, 28], 'mf-big', 'N', { dy: 5, fill: '#fff' });
    view.label([166, 0, 28], 'mf-big', 'S', { dy: 5, fill: '#fff' });
    for (const y of FIELD_YS) {
      view.arrow([-152, y, 0], [-90, y, 0], COLORS.field, 1, { opacity: 0.7, bias: -20 });
      view.arrow([-90, y, 0], [150, y, 0], COLORS.field, 1, { opacity: 0.7, bias: -20 });
    }
    view.label([128, FIELD_YS[5], 0], 'mf-strong', 'B', { dy: -6, fill: COLORS.field });

    // wire from upper left to lower right at angle theta below the field direction; the arrow beside it shows the current
    const [ux, uy] = [Math.cos(values.angle * DEG), -Math.sin(values.angle * DEG)];
    const half = values.length * PX_PER_M;
    const on = (along: number, aside = 0): Vec3 => [ux * along + uy * aside, uy * along - ux * aside, 0];
    drum(view, on(-half), on(half), 4, '#d97706', { bias: 10 });
    const lead = Math.min(half, 34);
    view.arrow(on(-half, 11), on(lead - half, 11), COLORS.current, 3, { bias: 20 });
    view.label(on(lead / 2 - half, 22), 'mf-strong', 'I', { dy: 4, fill: COLORS.current });

    // the field direction through the wire's middle, for reading the angle
    view.line([[0, 0, 0], [60, 0, 0]], '#e2e8f0', 1, { dash: '3 3', bias: 15 });
    if (values.angle > 0) {
      view.line(arc([0, 0, 0], 30, 0, -values.angle * DEG), '#e2e8f0', 1.4, { bias: 15 });
      view.label(around([0, 0, 0], 42, (-values.angle * DEG) / 2), 'mf-text', 'θ', { dy: 4 });
    }

    // force: toward the viewer, from a dot-in-circle mark on the wire
    if (!isZero(force)) {
      view.ball([0, 0, 0], 7, '#1e293b', { bias: 25 });
      view.line(arc([0, 0, 0], 8), COLORS.force, 2.5, { bias: 26 });
      view.arrow([0, 0, 4], [0, 0, FORCE_PX], COLORS.force, 5, { bias: 300 });
      view.label([0, 0, FORCE_PX], 'mf-strong', 'F', { dx: -8, dy: 10, anchor: 'end', fill: COLORS.force });
    }
  }, 'mf-halo', { yaw: 0.28, pitch: [0.1, 0.38] });

  function draw(values: ForceValues, force: number): void {
    current = { values, force };
    picture.redraw();
    layer.replaceChildren();
    addText(layer, 'mf-text', 200, 20, 'Kawat lurus dalam medan seragam B, dari kutub N ke kutub S', 'middle');
    addText(layer, 'mf-muted', 200, 36, `B = ${formatFixed(values.field, 2)} T,  I = ${formatNumber(values.current, 0)} A,  L = ${formatFixed(values.length, 1)} m,  θ = ${formatNumber(values.angle, 0)}°`, 'middle');
    addText(layer, 'mf-big', 200, 245, `F = B I L sin θ = ${sig3(force)} N`, 'middle', COLORS.force);
    addText(layer, 'mf-text', 200, 262, isZero(force) ? 'F = 0: kawat sejajar medan' : 'Arah F: keluar dari bidang gambar, ke arah kita (panjang panah tetap)', 'middle');
    addText(layer, 'mf-muted', 200, 278, 'Kaidah tangan kanan: ibu jari = arah I, empat jari = arah B,', 'middle');
    addText(layer, 'mf-muted', 200, 292, 'telapak tangan mendorong ke arah F.', 'middle');
  }

  return {
    update(values: ForceValues) {
      const force = wireForce(values.field, values.current, values.length, values.angle);
      const maxForce = wireForce(values.field, values.current, values.length, 90);
      draw(values, force);
      readout = {
        formulaHtml: `F = B I L sin θ = ${formatFixed(values.field, 2)} T × ${formatNumber(values.current, 0)} A × ${formatFixed(values.length, 1)} m × sin ${formatNumber(values.angle, 0)}° = <b>${sig3(force)} N</b>`,
        items: [
          { label: 'Kuat medan (B)', value: formatFixed(values.field, 2), unit: 'T' },
          { label: 'Arus (I)', value: formatNumber(values.current, 0), unit: 'A' },
          { label: 'Panjang kawat dalam medan (L)', value: formatFixed(values.length, 1), unit: 'm' },
          { label: 'Sudut kawat dan medan (θ)', value: formatNumber(values.angle, 0), unit: '°' },
          { label: 'sin θ', value: formatFixed(Math.sin(values.angle * DEG), 3) },
          { label: 'Gaya pada kawat (F)', value: sig3(force), unit: 'N' },
          { label: 'Gaya terbesar, pada θ = 90° (B I L)', value: sig3(maxForce), unit: 'N' },
          { label: 'Arah gaya', value: isZero(force) ? 'tidak ada gaya' : 'keluar dari bidang gambar' },
        ],
        note:
          'Medan dianggap seragam di seluruh panjang L dan nol di luarnya. Kawat dan sudutnya digambar dengan skala; gaya menunjuk keluar dari bidang gambar, ke arah kita, digambar sebagai panah merah muda F; panjang panah tetap, jadi besar gaya dibaca dari angka. Bila arah arus dibalik, gaya berbalik masuk ke bidang gambar.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      if (current) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
