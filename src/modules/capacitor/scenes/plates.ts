// Dasar level: a parallel-plate capacitor seen from the side, connected to a battery. The learner sets the plate area, the gap,
// the dielectric and the voltage; the screen shows C = kappa eps0 A / d, Q = C V, E = V / d and U = (1/2) C V^2 (closed formulas
// in core/physics/capacitor.ts). The drawing is schematic: plate length and gap follow the sliders only in direction, and the
// number of charge marks follows Q on a logarithmic scale.
import { formatNumber, formatSci } from '../../../core/format';
import { DIELECTRICS, charge, energy, field, parallelPlate } from '../../../core/physics/capacitor';
import { VACUUM_PERMITTIVITY } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { BAT, COLORS, addText, drawBattery, drawChargeMark, drawWire, eng, engText, markCount, mountSvg } from './view';

export interface PlatesValues {
  area: number; // cm^2
  gap: number; // mm
  dielectric: string;
  voltage: number; // V
}

/** Fill color of each dielectric in the drawing (vacuum stays empty). */
export const FILL: Record<string, string> = { vacuum: 'none', teflon: '#a78bfa', paper: '#fbbf24', glass: '#22d3ee', water: '#3b82f6' };

const CENTER_X = 240;
const CENTER_Y = 150;
const PLATE_THICKNESS = 6;
const BATTERY_X = 40;
const MARK_SPACING = 11;
const MAX_MARKS = 16;
const FIELD_LINES = 6; // fixed on purpose: the picture does not show the field strength

export function createScene(host: HTMLElement): Scene<PlatesValues> {
  const { root, svg } = mountSvg(host, 'Kapasitor keping sejajar dengan dielektrik, muatan, garis medan, dan baterai');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function draw(values: PlatesValues, capacitance: number, q: number): void {
    layer.replaceChildren();
    const material = DIELECTRICS.find((d) => d.id === values.dielectric) ?? DIELECTRICS[0];
    const length = Math.max(60, 220 * Math.sqrt(values.area / 200));
    const gapPx = 10 + 35 * values.gap;
    const x0 = CENTER_X - length / 2;
    const x1 = CENTER_X + length / 2;
    const top = CENTER_Y - gapPx / 2;
    const bottom = CENTER_Y + gapPx / 2;
    const yTop = top - PLATE_THICKNESS / 2;
    const yBottom = bottom + PLATE_THICKNESS / 2;

    // dielectric between the plates
    layer.append(
      svgEl('rect', {
        x: x0, y: top, width: length, height: gapPx,
        fill: FILL[material.id] ?? 'none', 'fill-opacity': 0.35,
        stroke: '#94a3b8', 'stroke-width': 1, 'stroke-dasharray': material.id === 'vacuum' ? '3 3' : 'none',
      }),
    );
    // wires and battery (+ plate on top, so the top plate is positive)
    drawWire(layer, [[BATTERY_X, CENTER_Y - BAT], [BATTERY_X, yTop], [x0, yTop]]);
    drawWire(layer, [[BATTERY_X, CENTER_Y + BAT], [BATTERY_X, yBottom], [x0, yBottom]]);
    drawBattery(layer, BATTERY_X, CENTER_Y);
    addText(layer, 'cp-strong', BATTERY_X, Math.max(CENTER_Y + BAT + 18, yBottom + 18), engText(values.voltage, 'V'), 'middle');
    // plates
    layer.append(
      svgEl('rect', { class: 'cp-plate', x: x0, y: top - PLATE_THICKNESS, width: length, height: PLATE_THICKNESS, rx: 2 }),
      svgEl('rect', { class: 'cp-plate', x: x0, y: bottom, width: length, height: PLATE_THICKNESS, rx: 2 }),
    );
    // charge marks follow Q; the field lines are a fixed schematic set (their number does not show E)
    const n = Math.min(markCount(q, 1e-12, 1e-5, MAX_MARKS), Math.floor(length / MARK_SPACING));
    for (let i = 0; i < n; i += 1) {
      const x = x0 + (length * (i + 0.5)) / n;
      drawChargeMark(layer, x, yTop, true);
      drawChargeMark(layer, x, yBottom, false);
    }
    const lines = Math.max(2, Math.min(FIELD_LINES, Math.floor(length / MARK_SPACING)));
    for (let i = 0; i < lines; i += 1) {
      const x = x0 + (length * (i + 0.5)) / lines;
      const tip = bottom - 1;
      layer.append(
        svgEl('line', { class: 'cp-field', x1: x, y1: top + 1, x2: x, y2: tip - 4 }),
        svgEl('polygon', { class: 'cp-field-head', points: `${x - 3},${tip - 5} ${x + 3},${tip - 5} ${x},${tip}` }),
      );
    }
    const labelX = x1 + 8;
    addText(layer, 'cp-strong', labelX, yTop + 4, '+Q');
    addText(layer, 'cp-strong', labelX, yBottom + 4, '−Q');
    addText(layer, 'cp-text', CENTER_X, top - PLATE_THICKNESS - 10, `Dielektrik: ${material.name} (κ = ${formatNumber(material.kappa, 1)})`, 'middle');
    addText(layer, 'cp-text', CENTER_X, bottom + PLATE_THICKNESS + 16, `A = ${formatNumber(values.area, 0)} cm²   d = ${formatNumber(values.gap, 1)} mm`, 'middle');
    addText(layer, 'cp-strong', CENTER_X, bottom + PLATE_THICKNESS + 38, `C = ${engText(capacitance, 'F')}`, 'middle');
    addText(layer, 'cp-muted', 200, 270, 'Gambar skematis (bukan skala): makin besar Q, makin banyak tanda', 'middle');
    addText(layer, 'cp-muted', 200, 283, '+ dan −; garis medan menunjuk dari keping + ke keping −.', 'middle');
  }

  return {
    update(values: PlatesValues) {
      const material = DIELECTRICS.find((d) => d.id === values.dielectric) ?? DIELECTRICS[0];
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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
