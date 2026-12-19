// Dasar level: a long straight wire seen end-on, current out of the page. Field circles around it run counter-clockwise
// (right-hand rule). The learner sets the current and the distance r of point P; the screen shows B = mu0 I / (2 pi r) at P and
// the force per metre between two parallel wires carrying the same current at that distance (core/physics/magnetic-field.ts).
import { formatNumber, formatSci } from '../../../core/format';
import { VACUUM_PERMEABILITY } from '../../../core/physics/constants';
import { parallelWireForcePerLength, straightWireField } from '../../../core/physics/magnetic-field';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, addArrow, addChevron, addConductor, addText, eng, engText, mountSvg, sciFixed } from './view';

export interface WireValues {
  current: number; // A
  distance: number; // cm
}

const CX = 128;
const CY = 150;
const PX_PER_CM = 5.5;
/** Below this distance (cm) P is drawn farther out than to scale, so it stays visible next to the wire symbol. */
const NEAR_CM = 3;

/** Drawn distance of P from the wire centre, px: to scale from 3 cm on; 12 + 1.5 r px below (13.5 px for 1 cm, 15 px for 2 cm), so the
 * points stay distinct and the mapping is continuous at 3 cm. */
function drawnDistance(distanceCm: number): number {
  return distanceCm < NEAR_CM ? 12 + 1.5 * distanceCm : distanceCm * PX_PER_CM;
}
const WIRE_R = 7;
/** Radii (cm) of the background field circles. */
const CIRCLES_CM = [4, 8, 12, 16, 20];
/** Rough range of the Earth's magnetic field at the surface, T (hedged on screen with "kira-kira"). */
const EARTH_MIN = 25e-6;
const EARTH_MAX = 65e-6;
const PANEL_X = 256;

export function createScene(host: HTMLElement): Scene<WireValues> {
  const { root, svg } = mountSvg(host, 'Kawat lurus panjang dilihat dari ujung, garis medan magnet melingkar, dan kuat medan di titik P');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function earthText(field: number): string {
    // compare the value as shown (three significant digits), so 65,0 μT on screen counts as inside the range
    const shown = Number(field.toPrecision(3));
    if (shown < EARTH_MIN) return 'lebih lemah';
    if (shown > EARTH_MAX) return 'lebih kuat';
    return 'setara';
  }

  function draw(values: WireValues, field: number, forcePerLength: number): void {
    layer.replaceChildren();
    // background field circles, fainter farther out (B falls as 1/r); chevrons show the counter-clockwise direction
    for (const rcm of CIRCLES_CM) {
      const r = rcm * PX_PER_CM;
      const opacity = 0.25 + 0.6 * (CIRCLES_CM[0] / rcm);
      layer.append(svgEl('circle', { class: 'mf-fieldline', cx: CX, cy: CY, r, opacity }));
      for (const deg of [45, 225]) {
        const a = (deg * Math.PI) / 180;
        // point on the circle (screen y grows downward) and the counter-clockwise tangent as seen by the viewer
        const x = CX + r * Math.cos(a);
        const y = CY - r * Math.sin(a);
        addChevron(layer, x, y, -Math.sin(a), -Math.cos(a), COLORS.field, 4.5, opacity);
      }
    }
    // the circle through P
    const drawn = drawnDistance(values.distance);
    layer.append(svgEl('circle', { cx: CX, cy: CY, r: drawn, fill: 'none', stroke: COLORS.field, 'stroke-width': 2, 'stroke-dasharray': '5 3' }));
    addConductor(layer, CX, CY, WIRE_R, true);
    // distance marker and point P
    const px = CX + drawn;
    layer.append(svgEl('line', { class: 'mf-guide', x1: CX, y1: CY, x2: px, y2: CY }));
    layer.append(svgEl('circle', { cx: px, cy: CY, r: 3.5, fill: '#e2e8f0' }));
    addText(layer, 'mf-strong', px + 5, CY + 15, 'P');
    addText(layer, 'mf-muted', CX + drawn / 2, CY + 14, 'r', 'middle');
    // B at P: tangent, upward for a point to the right of a wire carrying current out of the page
    addArrow(layer, px, CY - 4, px, CY - 40, COLORS.field, 4);
    // label on the left of the arrow when P is close to the value panel
    const labelRight = px + 20 < PANEL_X;
    addText(layer, 'mf-strong', labelRight ? px + 6 : px - 6, CY - 32, 'B', labelRight ? 'start' : 'end', COLORS.field);

    addText(layer, 'mf-text', 200, 20, 'Kawat dilihat dari ujungnya; arus keluar bidang (⊙)', 'middle');
    // value panel
    let y = 64;
    const line = (cls: string, text: string, gap = 15, fill?: string): void => {
      addText(layer, cls, PANEL_X, y, text, 'start', fill);
      y += gap;
    };
    line('mf-text', `I = ${formatNumber(values.current, 0)} A`);
    line('mf-text', `r = ${formatNumber(values.distance, 0)} cm`, 22);
    line('mf-muted', 'Kuat medan di P:');
    line('mf-big', `B = ${engText(field, 'T')}`, 22, COLORS.field);
    line('mf-muted', 'Dibanding medan Bumi');
    line('mf-muted', '(kira-kira 25–65 μT):');
    line('mf-strong', earthText(field), 26);
    line('mf-muted', 'Kawat kedua di P, arus');
    line('mf-muted', `searah ${formatNumber(values.current, 0)} A: gaya tarik`);
    line('mf-strong', `${sciFixed(forcePerLength, 2)} N/m`, 15, COLORS.force);
    if (values.distance < NEAR_CM) {
      addText(layer, 'mf-muted', 200, 272, 'Untuk r = 1 dan 2 cm, jarak P digambar lebih besar dari skala.', 'middle');
    }
    addText(layer, 'mf-muted', 200, 288, 'Kawat dianggap sangat panjang; tanda panah biru menunjukkan arah medan.', 'middle');
  }

  return {
    update(values: WireValues) {
      const r = values.distance / 100; // m
      const field = straightWireField(values.current, r);
      const forcePerLength = parallelWireForcePerLength(values.current, values.current, r);
      draw(values, field, forcePerLength);
      readout = {
        formulaHtml:
          `B = μ<sub>0</sub> I / (2π r) = ${formatSci(VACUUM_PERMEABILITY, 3)} N/A² × ${formatNumber(values.current, 0)} A / (2π × ${formatNumber(r, 2)} m) = <b>${engText(field, 'T')}</b><br>` +
          `F / ℓ = μ<sub>0</sub> I² / (2π r) = <b>${sciFixed(forcePerLength, 2)} N/m</b> (dua kawat sejajar, arus searah: tarik-menarik)`,
        items: [
          { label: 'Arus (I)', value: formatNumber(values.current, 0), unit: 'A' },
          { label: 'Jarak dari kawat (r)', value: formatNumber(values.distance, 0), unit: 'cm' },
          { label: 'Kuat medan di P (B)', ...eng(field, 'T') },
          { label: 'Dibanding medan Bumi (kira-kira 25–65 μT)', value: earthText(field) },
          { label: 'Gaya per meter antara dua kawat sejajar (F / ℓ)', value: sciFixed(forcePerLength, 2), unit: 'N/m' },
        ],
        note:
          'Arah medan mengikuti kaidah tangan kanan: ibu jari menunjuk arah arus, lipatan jari menunjuk arah garis medan. Arus keluar bidang menghasilkan medan berlawanan arah jarum jam. Kawat dianggap sangat panjang dan lurus. Gaya per meter dihitung untuk kawat kedua yang sejajar di jarak r dengan arus sama besar dan searah.',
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
