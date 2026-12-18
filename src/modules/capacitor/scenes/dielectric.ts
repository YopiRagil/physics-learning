// Lanjut level: a 10 cm x 10 cm, 1 mm parallel-plate capacitor, charged to V0 with air between the plates. A dielectric slab then
// slides in over a fraction of the plate length (edge effects ignored: two capacitors in parallel, core/physics/capacitor.ts).
// The battery either stays connected (V stays V0, Q changes) or is removed first (Q stays, V changes). The drawing is schematic:
// the 1 mm gap is drawn far wider than to scale, and the charge marks only follow Q on a logarithmic scale.
import { formatNumber } from '../../../core/format';
import { DIELECTRICS, changeCapacitance, partialSlab } from '../../../core/physics/capacitor';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { FILL } from './plates';
import { BAT, addText, drawBattery, drawChargeMark, drawWire, eng, engText, markCount, mountSvg } from './view';

export interface DielectricValues {
  dielectric: string;
  fraction: number; // percent of the plate length
  voltage: number; // V, before the slab goes in
  battery: string; // 'connected' | 'removed'
}

const PLATE_SIDE = 0.1; // m
const GAP = 0.001; // m

const PLATE_X = 96;
const PLATE_PX = 140;
const CENTER_Y = 130;
const GAP_PX = 34;
const PLATE_THICKNESS = 6;
const BATTERY_X = 30;
const TERMINAL_BATTERY = 46;
const TERMINAL_PLATES = 66;

export function createScene(host: HTMLElement): Scene<DielectricValues> {
  const { root, svg } = mountSvg(host, 'Kapasitor keping sejajar dengan lempeng dielektrik yang masuk sebagian, dengan baterai terhubung atau dilepas');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function draw(values: DielectricValues, connected: boolean, c0: number, c1: number, q: number): void {
    layer.replaceChildren();
    const material = DIELECTRICS.find((d) => d.id === values.dielectric) ?? DIELECTRICS[0];
    const fraction = values.fraction / 100;
    const top = CENTER_Y - GAP_PX / 2;
    const bottom = CENTER_Y + GAP_PX / 2;
    const yTop = top - PLATE_THICKNESS / 2;
    const yBottom = bottom + PLATE_THICKNESS / 2;
    const plateEnd = PLATE_X + PLATE_PX;

    // slab: as long as the plates, entering from the right; the part that is not between the plates sticks out to the right
    const slabX = plateEnd - fraction * PLATE_PX;
    layer.append(
      svgEl('rect', {
        class: 'cp-slab', x: slabX, y: top, width: PLATE_PX, height: GAP_PX,
        fill: FILL[material.id] ?? 'none', 'fill-opacity': 0.45, 'stroke-dasharray': material.id === 'vacuum' ? '3 3' : 'none',
      }),
    );
    addText(layer, 'cp-strong', slabX + PLATE_PX / 2, CENTER_Y + 4, `κ = ${formatNumber(material.kappa, 1)}`, 'middle');

    // wires and battery
    if (connected) {
      drawWire(layer, [[PLATE_X, yTop], [BATTERY_X, yTop], [BATTERY_X, CENTER_Y - BAT]]);
      drawWire(layer, [[PLATE_X, yBottom], [BATTERY_X, yBottom], [BATTERY_X, CENTER_Y + BAT]]);
    } else {
      // the battery is taken away: both wires end in open terminals
      drawWire(layer, [[PLATE_X, yTop], [TERMINAL_PLATES, yTop]]);
      drawWire(layer, [[PLATE_X, yBottom], [TERMINAL_PLATES, yBottom]]);
      drawWire(layer, [[TERMINAL_BATTERY, yTop], [BATTERY_X, yTop], [BATTERY_X, CENTER_Y - BAT]]);
      drawWire(layer, [[TERMINAL_BATTERY, yBottom], [BATTERY_X, yBottom], [BATTERY_X, CENTER_Y + BAT]]);
      for (const x of [TERMINAL_BATTERY, TERMINAL_PLATES]) {
        for (const y of [yTop, yBottom]) layer.append(svgEl('circle', { cx: x, cy: y, r: 3, fill: 'var(--c-stage)', stroke: '#94a3b8', 'stroke-width': 1.5 }));
      }
    }
    drawBattery(layer, BATTERY_X, CENTER_Y);
    addText(layer, 'cp-strong', BATTERY_X, CENTER_Y + BAT + 36, engText(values.voltage, 'V'), 'middle');

    // plates and charge marks (even spacing: only the amount of Q is schematic)
    layer.append(
      svgEl('rect', { class: 'cp-plate', x: PLATE_X, y: top - PLATE_THICKNESS, width: PLATE_PX, height: PLATE_THICKNESS, rx: 2 }),
      svgEl('rect', { class: 'cp-plate', x: PLATE_X, y: bottom, width: PLATE_PX, height: PLATE_THICKNESS, rx: 2 }),
    );
    const n = markCount(q, 1e-10, 1e-6, 10);
    for (let i = 0; i < n; i += 1) {
      const x = PLATE_X + (PLATE_PX * (i + 0.5)) / n;
      drawChargeMark(layer, x, yTop, true);
      drawChargeMark(layer, x, yBottom, false);
    }

    addText(layer, 'cp-muted', 10, 20, connected ? 'Baterai terhubung: tegangan V tetap.' : 'Baterai dilepas: muatan Q tetap.');
    addText(layer, 'cp-text', PLATE_X + PLATE_PX / 2, bottom + PLATE_THICKNESS + 16, 'Keping 10 cm × 10 cm, jarak 1 mm', 'middle');
    addText(layer, 'cp-big', 200, 205, `C₀ = ${engText(c0, 'F')}  →  C = ${engText(c1, 'F')}`, 'middle');
    addText(layer, 'cp-text', 200, 228, `${material.name} masuk ${formatNumber(values.fraction, 0)} % dari panjang keping`, 'middle');
    addText(layer, 'cp-muted', 200, 270, 'Gambar skematis: jarak 1 mm digambar jauh lebih lebar dari skala,', 'middle');
    addText(layer, 'cp-muted', 200, 283, 'dan tanda + dan − hanya menunjukkan besar Q, bukan sebarannya.', 'middle');
  }

  return {
    update(values: DielectricValues) {
      const material = DIELECTRICS.find((d) => d.id === values.dielectric) ?? DIELECTRICS[0];
      const connected = values.battery === 'connected';
      const v0 = values.voltage;
      const c0 = partialSlab(PLATE_SIDE, PLATE_SIDE, GAP, material.kappa, 0);
      const c1 = partialSlab(PLATE_SIDE, PLATE_SIDE, GAP, material.kappa, values.fraction / 100);
      const start = changeCapacitance(c0, v0, c0, connected);
      const now = changeCapacitance(c0, v0, c1, connected);
      const other = changeCapacitance(c0, v0, c1, !connected);
      // rounding noise (for example kappa = 1) must not print as a tiny non-zero change
      const delta = (state: { energy: number }): number => (Math.abs(state.energy - start.energy) < 1e-12 * start.energy ? 0 : state.energy - start.energy);
      const dU = delta(now);
      const dUOther = delta(other);
      draw(values, connected, c0, c1, now.charge);
      const otherText = connected
        ? `Bila baterai dilepas lebih dulu (Q tetap ${engText(other.charge, 'C')}), V turun menjadi ${engText(other.voltage, 'V')} dan ΔU = ${engText(dUOther, 'J')}.`
        : `Bila baterai tetap terhubung (V tetap ${engText(other.voltage, 'V')}), Q naik menjadi ${engText(other.charge, 'C')} dan ΔU = ${engText(dUOther, 'J')}.`;
      readout = {
        formulaHtml:
          `C = ε<sub>0</sub> w [κ x + (L − x)] / d, w = L = 0,1 m, d = 0,001 m, x = ${formatNumber(values.fraction / 100, 1)} L<br>` +
          `C<sub>0</sub> = <b>${engText(c0, 'F')}</b> → C = <b>${engText(c1, 'F')}</b> (C / C<sub>0</sub> = ${formatNumber(c1 / c0, 2)})`,
        items: [
          { label: 'Kapasitansi tanpa lempeng (C₀)', ...eng(c0, 'F') },
          { label: 'Kapasitansi dengan lempeng (C)', ...eng(c1, 'F') },
          { label: 'Perbandingan C / C₀', value: formatNumber(c1 / c0, 2) },
          { label: 'Muatan (Q)', ...eng(now.charge, 'C') },
          { label: 'Tegangan (V)', ...eng(now.voltage, 'V') },
          { label: 'Medan listrik antar keping (E = V / d)', ...eng(now.voltage / GAP, 'V/m') },
          { label: 'Energi tersimpan (U)', ...eng(now.energy, 'J') },
          { label: 'Perubahan energi (ΔU = U − U₀)', ...eng(dU, 'J') },
          { label: 'Yang tetap', value: connected ? 'V (baterai terhubung)' : 'Q (baterai dilepas)' },
        ],
        note: `${connected ? 'V tetap, sedangkan Q berubah karena baterai memasok atau menarik muatan.' : 'Q tetap karena tidak ada jalan bagi muatan untuk masuk atau keluar, sedangkan V berubah.'} U₀ = ${engText(start.energy, 'J')} adalah energi sebelum lempeng masuk. ${otherText}`,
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
