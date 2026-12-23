// Dasar level: a long straight wire in 3D, current toward the viewer. Field circles around it run counter-clockwise
// (right-hand rule). The learner sets the current and the distance r of point P; the screen shows B = mu0 I / (2 pi r) at P and
// the force per metre between two parallel wires carrying the same current at that distance (core/physics/magnetic-field.ts).
import { formatNumber, formatSci } from '../../../core/format';
import { VACUUM_PERMEABILITY } from '../../../core/physics/constants';
import { parallelWireForcePerLength, straightWireField } from '../../../core/physics/magnetic-field';
import { arc, around, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, addText, drum, eng, engText, mountSvg, sciFixed } from './view';

export interface WireValues {
  current: number; // A
  distance: number; // cm
}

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
  const { root, svg } = mountSvg(host, 'Kawat lurus panjang yang mengarah ke pengamat, garis medan magnet melingkar, dan kuat medan di titik P');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let current: WireValues;

  function earthText(field: number): string {
    // compare the value as shown (three significant digits), so 65,0 μT on screen counts as inside the range
    const shown = Number(field.toPrecision(3));
    if (shown < EARTH_MIN) return 'lebih lemah';
    if (shown > EARTH_MAX) return 'lebih kuat';
    return 'setara';
  }

  // The wire lies along z with the current toward the viewer (+z); the field circles lie in the plane z = 0.
  const picture = createPicture3d(svg, { cx: 128, cy: 152, scale: 1, yaw: -0.3, pitch: 0.25 }, (view) => {
    // the far half is painted behind the circles, the near half in front of them
    drum(view, [0, 0, -120], [0, 0, 0], WIRE_R, '#d97706', { bias: -20 });
    drum(view, [0, 0, 0], [0, 0, 70], WIRE_R, '#d97706', { bias: 20 });
    view.arrow([0, 0, 72], [0, 0, 128], COLORS.current, 5, { bias: 100 });
    view.label([0, 0, 128], 'mf-strong', 'I', { dx: -9, dy: 9, fill: COLORS.current });
    // field circles, fainter farther out (B falls as 1/r); arrow heads show the counter-clockwise direction
    for (const rcm of CIRCLES_CM) {
      const r = rcm * PX_PER_CM;
      const opacity = 0.25 + 0.6 * (CIRCLES_CM[0] / rcm);
      view.line(arc([0, 0, 0], r), COLORS.field, 1.3, { opacity });
      for (const deg of [45, 225]) {
        const a = (deg * Math.PI) / 180;
        const tip = around([0, 0, 0], r, a + 5 / r);
        const tail = around([0, 0, 0], r, a - 5 / r);
        view.arrow(tail, tip, COLORS.field, 1, { opacity: Math.min(1, opacity + 0.25), bias: 2 });
      }
    }
    // the circle through P, and B at P: along the tangent, upward to the right of the wire (z cross x = y)
    const drawn = drawnDistance(current.distance);
    const p: Vec3 = [drawn, 0, 0];
    view.line(arc([0, 0, 0], drawn), COLORS.field, 2, { dash: '5 3', bias: 3 });
    view.line([[0, 0, 0], p], '#cbd5e1', 1, { dash: '3 3', bias: 30 });
    view.arrow(p, [drawn, 38, 0], COLORS.field, 4, { bias: 60 });
    view.ball(p, 4, '#e2e8f0', { bias: 70 });
    view.label(p, 'mf-strong', 'P', { dx: 6, dy: 15, anchor: 'start' });
    view.label([drawn / 2, 0, 0], 'mf-muted', 'r', { dy: 14 });
    const labelRight = drawn < 100;
    view.label([drawn, 32, 0], 'mf-strong', 'B', { dx: labelRight ? 7 : -7, dy: 4, anchor: labelRight ? 'start' : 'end', fill: COLORS.field });
  }, 'mf-halo', { yaw: 0.28, pitch: [0.1, 0.6] });

  function draw(values: WireValues, field: number, forcePerLength: number): void {
    current = values;
    picture.redraw();
    layer.replaceChildren();
    addText(layer, 'mf-text', 200, 20, 'Kawat menembus bidang garis medan; arus keluar ke arah kita', 'middle');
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
    reset() {
      picture.resetView();
      if (current) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
