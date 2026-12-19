// Menengah level: a straight wire in the uniform field between two magnet poles. Field (from N to S, to the right) and wire lie
// in the page, so the angle theta between them and the wire length are drawn true to scale. The learner sets B, I, L and theta;
// the force F = B I L sin(theta) (core/physics/magnetic-field.ts) is perpendicular to both, here out of the page toward the
// viewer by the right-hand rule (current flows to the right and downward). A force out of the page cannot be drawn as an arrow
// in the page, so it is shown only as a force-coloured dot symbol on the wire, labelled F and "keluar bidang"; its size is not drawn.
import { formatFixed, formatNumber } from '../../../core/format';
import { wireForce } from '../../../core/physics/magnetic-field';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, addArrow, addChevron, addText, isZero, mountSvg, sig3 } from './view';

export interface ForceValues {
  field: number; // T
  current: number; // A
  length: number; // m
  angle: number; // degrees, between wire and field
}

const OX = 200;
const OY = 138;
/** Wire half-length in px per metre of wire (1.0 m is drawn 160 px long). */
const PX_PER_M = 80;
const FIELD_YS = [68, 98, 128, 158, 188, 218];
/** Distance of the force label from the wire's middle, px, perpendicular to the wire on the side away from the angle arc. */
const FORCE_LABEL_PX = 20;
/** Wire half-lengths below this (px) are redrawn over the force symbol. */
const SHORT_WIRE_PX = 20;
const DEG = Math.PI / 180;

export function createScene(host: HTMLElement): Scene<ForceValues> {
  const { root, svg } = mountSvg(host, 'Kawat berarus di antara kutub magnet, sudut antara kawat dan medan, dan arah gaya magnet');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function draw(values: ForceValues, force: number): void {
    layer.replaceChildren();
    // magnet poles and the uniform field between them, from N to S
    layer.append(
      svgEl('rect', { x: 14, y: 60, width: 28, height: 166, rx: 3, fill: COLORS.north, 'fill-opacity': 0.85 }),
      svgEl('rect', { x: 358, y: 60, width: 28, height: 166, rx: 3, fill: COLORS.south, 'fill-opacity': 0.85 }),
    );
    addText(layer, 'mf-big', 28, 148, 'N', 'middle');
    addText(layer, 'mf-big', 372, 148, 'S', 'middle');
    for (const y of FIELD_YS) {
      layer.append(svgEl('line', { class: 'mf-fieldline', x1: 48, y1: y, x2: 352, y2: y, opacity: 0.6 }));
      addChevron(layer, 96, y, 1, 0, COLORS.field, 4.5, 0.85);
      addChevron(layer, 316, y, 1, 0, COLORS.field, 4.5, 0.85);
    }
    addText(layer, 'mf-strong', 330, FIELD_YS[0] - 5, 'B', 'start', COLORS.field);

    // wire from upper left to lower right at angle theta below the field direction; the arrow head shows the current
    const ux = Math.cos(values.angle * DEG);
    const uy = Math.sin(values.angle * DEG); // screen y grows downward
    const half = values.length * PX_PER_M;
    const x0 = OX - ux * half;
    const y0 = OY - uy * half;
    const x1 = OX + ux * half;
    const y1 = OY + uy * half;
    // the field direction through the wire's middle, for reading the angle
    layer.append(svgEl('line', { class: 'mf-guide', x1: OX, y1: OY, x2: OX + 60, y2: OY }));
    addArrow(layer, x0, y0, x1, y1, COLORS.current, 4);
    addText(layer, 'mf-strong', x1 + (values.angle > 45 ? 8 : 0), y1 + (values.angle > 45 ? 4 : 16), 'I', 'start', COLORS.current);

    if (values.angle > 0) {
      const radius = 30;
      const points: string[] = [];
      for (let i = 0; i <= 24; i += 1) {
        const a = (values.angle * DEG * i) / 24;
        points.push(`${(OX + radius * Math.cos(a)).toFixed(1)},${(OY + radius * Math.sin(a)).toFixed(1)}`);
      }
      layer.append(svgEl('polyline', { points: points.join(' '), fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.2 }));
      const mid = (values.angle * DEG) / 2;
      addText(layer, 'mf-text', OX + 42 * Math.cos(mid), OY + 42 * Math.sin(mid) + 4, 'θ', 'middle');
    }

    // force: out of the page, shown as a force-coloured dot symbol on the wire; the label sits beside it, perpendicular to the wire
    // on the side away from the angle arc (screen direction (-sin, cos))
    if (!isZero(force)) {
      layer.append(
        svgEl('circle', { cx: OX, cy: OY, r: 7, fill: '#1e293b', stroke: COLORS.force, 'stroke-width': 2 }),
        svgEl('circle', { cx: OX, cy: OY, r: 2.2, fill: COLORS.force }),
      );
      const lx = OX - uy * FORCE_LABEL_PX;
      const ly = OY + ux * FORCE_LABEL_PX;
      const anchor = uy > 0.5 ? 'end' : 'middle';
      addText(layer, 'mf-strong', lx, ly + 4, 'F', anchor, COLORS.force);
      addText(layer, 'mf-muted', lx, ly + 16, 'keluar bidang', anchor, COLORS.force);
      // a short wire would hide under the symbol: draw it again on top so the current's arrow head stays visible
      if (half < SHORT_WIRE_PX) addArrow(layer, x0, y0, x1, y1, COLORS.current, 4);
    }

    addText(layer, 'mf-text', 200, 20, 'Kawat lurus dalam medan seragam B, dari kutub N ke kutub S', 'middle');
    addText(layer, 'mf-muted', 200, 36, `B = ${formatFixed(values.field, 2)} T,  I = ${formatNumber(values.current, 0)} A,  L = ${formatFixed(values.length, 1)} m,  θ = ${formatNumber(values.angle, 0)}°`, 'middle');
    addText(layer, 'mf-big', 200, 245, `F = B I L sin θ = ${sig3(force)} N`, 'middle', COLORS.force);
    addText(layer, 'mf-text', 200, 262, isZero(force) ? 'F = 0: kawat sejajar medan' : 'Arah F (⊙): keluar dari bidang gambar, ke arah kita', 'middle');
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
          'Medan dianggap seragam di seluruh panjang L dan nol di luarnya. Kawat dan sudutnya digambar dengan skala; gaya menunjuk keluar dari bidang gambar, ke arah kita, sehingga hanya ditandai dengan ⊙ merah muda berlabel F; besar gaya tidak digambar, jadi dibaca dari angka. Bila arah arus dibalik, gaya berbalik masuk ke bidang gambar.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
