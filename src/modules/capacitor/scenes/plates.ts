// Dasar level: a parallel-plate capacitor drawn in 3D, connected to a battery. The learner sets the plate area, the gap,
// the dielectric and the voltage; the screen shows C = kappa eps0 A / d, Q = C V, E = V / d and U = (1/2) C V^2 (closed formulas
// in core/physics/capacitor.ts). The drawing is schematic: plate length and gap follow the sliders only in direction, and the
// number of charge marks follows Q on a logarithmic scale.
import { formatNumber, formatSci } from '../../../core/format';
import { DIELECTRICS, charge, energy, field, parallelPlate } from '../../../core/physics/capacitor';
import { VACUUM_PERMITTIVITY } from '../../../core/physics/constants';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { battery, wire } from './solids';
import { COLORS, addText, chargeRow, eng, engText, markCount, mountSvg } from './view';

export interface PlatesValues {
  area: number; // cm^2
  gap: number; // mm
  dielectric: string;
  voltage: number; // V
}

/** Fill color of each dielectric in the drawing (vacuum stays empty). */
export const FILL: Record<string, string> = { vacuum: 'none', teflon: '#a78bfa', paper: '#fbbf24', glass: '#22d3ee', water: '#3b82f6' };

const materialOf = (values: PlatesValues) => DIELECTRICS.find((d) => d.id === values.dielectric) ?? DIELECTRICS[0];

const PLATE_X = 45; // px, middle of the plates in the picture
const PLATE_THICKNESS = 6;
const PLATE_DEPTH = 0.6; // of the drawn plate length
const BATTERY_X = -160;
const MARK_SPACING = 11;
const MAX_MARKS = 16;
const FIELD_LINES = 6; // fixed on purpose: the picture does not show the field strength

export function createScene(host: HTMLElement): Scene<PlatesValues> {
  const { root, svg } = mountSvg(host, 'Kapasitor keping sejajar dengan dielektrik, muatan, garis medan, dan baterai');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let current: { values: PlatesValues; q: number };

  const picture = createPicture3d(svg, { cx: 200, cy: 136, scale: 1, yaw: 0.2, pitch: 0.3 }, (view) => {
    const { values, q } = current;
    const material = materialOf(values);
    const length = Math.max(60, 220 * Math.sqrt(values.area / 200));
    const depth = length * PLATE_DEPTH;
    const gapPx = 10 + 35 * values.gap;
    const [x0, x1] = [PLATE_X - length / 2, PLATE_X + length / 2];
    const plateY = gapPx / 2 + PLATE_THICKNESS / 2;

    // wires and battery (+ pole on top, so the top plate is positive)
    const poles = battery(view, [BATTERY_X, -22, 0], 44, 12);
    wire(view, [poles.plus, [BATTERY_X, Math.max(30, plateY), 0], [x0 - 20, Math.max(30, plateY), 0], [x0 - 20, plateY, 0], [x0, plateY, 0]]);
    wire(view, [poles.minus, [BATTERY_X, -Math.max(30, plateY), 0], [x0 - 20, -Math.max(30, plateY), 0], [x0 - 20, -plateY, 0], [x0, -plateY, 0]], -50);
    view.label([BATTERY_X, 0, 0], 'cp-strong', '+', { dx: 20, dy: -12, fill: COLORS.plus });
    view.label([BATTERY_X, 0, 0], 'cp-strong', '−', { dx: 20, dy: 20, fill: COLORS.minus });
    view.label([BATTERY_X, 0, 0], 'cp-strong', engText(values.voltage, 'V'), { dx: -16, dy: 4, anchor: 'end' });

    // plates with the dielectric between them
    view.box([PLATE_X, -plateY, 0], [length, PLATE_THICKNESS, depth], '#a3b1c2', { bias: -20 });
    if (material.id === 'vacuum') {
      for (const x of [x0, x1]) view.line([[x, -gapPx / 2, depth / 2], [x, gapPx / 2, depth / 2]], '#94a3b8', 1, { dash: '3 3' });
    } else view.box([PLATE_X, 0, 0], [length, gapPx, depth], FILL[material.id], { opacity: 0.45 });
    view.box([PLATE_X, plateY, 0], [length, PLATE_THICKNESS, depth], '#b6c2d1', { bias: 20 });
    // charge marks follow Q; the field lines are a fixed schematic set (their number does not show E)
    const n = Math.min(markCount(q, 1e-12, 1e-5, MAX_MARKS), Math.floor(length / MARK_SPACING));
    chargeRow(view, x0, length, plateY, depth / 2, n, true);
    chargeRow(view, x0, length, -plateY, depth / 2, n, false);
    const lines = Math.max(2, Math.min(FIELD_LINES, Math.floor(length / MARK_SPACING)));
    for (let i = 0; i < lines; i += 1) {
      const x = x0 + (length * (i + 0.5)) / lines;
      for (const z of [-depth / 4, depth / 4]) view.arrow([x, gapPx / 2 - 1, z], [x, 1 - gapPx / 2, z], '#facc15', 1.4, { bias: z > 0 ? 10 : 5 });
    }
    view.label([x1, plateY, 0], 'cp-strong', '+Q', { dx: 8, dy: 4, anchor: 'start' });
    view.label([x1, -plateY, 0], 'cp-strong', '−Q', { dx: 8, dy: 4, anchor: 'start' });
  }, 'cp-halo', { yaw: 0.7, pitch: [0.1, 0.6] });

  function draw(values: PlatesValues, capacitance: number, q: number): void {
    current = { values, q };
    picture.redraw();
    layer.replaceChildren();
    const material = materialOf(values);
    addText(layer, 'cp-text', 200, 20, `Dielektrik: ${material.name} (κ = ${formatNumber(material.kappa, 1)})`, 'middle');
    addText(layer, 'cp-text', 200, 229, `A = ${formatNumber(values.area, 0)} cm²   d = ${formatNumber(values.gap, 1)} mm`, 'middle');
    addText(layer, 'cp-strong', 200, 248, `C = ${engText(capacitance, 'F')}`, 'middle');
    addText(layer, 'cp-muted', 200, 270, 'Gambar skematis (bukan skala): makin besar Q, makin banyak tanda', 'middle');
    addText(layer, 'cp-muted', 200, 283, '+ dan −; garis medan menunjuk dari keping + ke keping −.', 'middle');
  }

  return {
    update(values: PlatesValues) {
      const material = materialOf(values);
      const area = values.area * 1e-4; // m^2
      const gap = values.gap * 1e-3; // m
      const c = parallelPlate(area, gap, material.kappa);
      const q = charge(c, values.voltage);
      const e = field(values.voltage, gap);
      const u = energy(c, values.voltage);
      draw(values, c, q);
      readout = {
        formulaHtml:
          `C = κ ε<sub>0</sub> A / d = ${formatNumber(material.kappa, 1)} × ${formatSci(VACUUM_PERMITTIVITY, 3)} F/m × ${formatNumber(area, 4)} m² / ${formatNumber(gap, 4)} m = <b>${engText(c, 'F')}</b><br>` +
          `Q = C V = <b>${engText(q, 'C')}</b>, E = V / d = <b>${engText(e, 'V/m')}</b>, U = ½ C V² = <b>${engText(u, 'J')}</b>`,
        items: [
          { label: 'Konstanta dielektrik (κ)', value: formatNumber(material.kappa, 1) },
          { label: 'Kapasitansi (C)', ...eng(c, 'F') },
          { label: 'Muatan di keping + (Q = C V)', ...eng(q, 'C') },
          { label: 'Medan listrik antar keping (E = V / d)', ...eng(e, 'V/m') },
          { label: 'Energi tersimpan (U = ½ C V²)', ...eng(u, 'J') },
        ],
        note: 'Keping + menyimpan +Q dan keping − menyimpan −Q, jadi muatan totalnya nol; yang tersimpan adalah energi di medan antar keping. C hanya bergantung pada A, d, dan bahan; Q dan U bergantung pula pada V.',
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
