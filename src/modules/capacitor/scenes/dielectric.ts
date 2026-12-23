// Lanjut level: a 10 cm x 10 cm, 1 mm parallel-plate capacitor, charged to V0 with air between the plates. A dielectric slab then
// slides in over a fraction of the plate length (edge effects ignored: two capacitors in parallel, core/physics/capacitor.ts).
// The battery either stays connected (V stays V0, Q changes) or is removed first (Q stays, V changes). The drawing is schematic:
// the 1 mm gap is drawn far wider than to scale, and the charge marks only follow Q on a logarithmic scale.
import { formatNumber } from '../../../core/format';
import { DIELECTRICS, changeCapacitance, partialSlab } from '../../../core/physics/capacitor';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { FILL } from './plates';
import { battery, wire } from './solids';
import { COLORS, addText, chargeRow, eng, engText, markCount, mountSvg } from './view';

export interface DielectricValues {
  dielectric: string;
  fraction: number; // percent of the plate length
  voltage: number; // V, before the slab goes in
  battery: string; // 'connected' | 'removed'
}

const PLATE_SIDE = 0.1; // m
const GAP = 0.001; // m

const materialOf = (values: DielectricValues) => DIELECTRICS.find((d) => d.id === values.dielectric) ?? DIELECTRICS[0];

// px, world coordinates around the middle of the plate gap
const PLATE_X = -104;
const PLATE_PX = 140;
const GAP_PX = 34;
const PLATE_THICKNESS = 6;
const PLATE_Y = GAP_PX / 2 + PLATE_THICKNESS / 2;
const BATTERY_X = -172;
const TERMINAL_BATTERY = -148;
const TERMINAL_PLATES = -126;
const LEAD_Y = 34; // height of the wires above and below the middle

export function createScene(host: HTMLElement): Scene<DielectricValues> {
  const { root, svg } = mountSvg(host, 'Kapasitor keping sejajar dengan lempeng dielektrik yang masuk sebagian, dengan baterai terhubung atau dilepas');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let current: { values: DielectricValues; connected: boolean; q: number };

  const picture = createPicture3d(svg, { cx: 200, cy: 104, scale: 1, yaw: 0.15, pitch: 0.32 }, (view) => {
    const { values, connected, q } = current;
    const material = materialOf(values);
    // slab: as long as the plates, entering from the right; the part that is not between the plates sticks out to the right
    const slab: Vec3 = [PLATE_X + PLATE_PX - (values.fraction / 100) * PLATE_PX + PLATE_PX / 2, 0, 0];
    if (material.id === 'vacuum') {
      const [a, b, c] = [PLATE_PX / 2, GAP_PX / 2, PLATE_PX / 2];
      for (const y of [-b, b]) view.line([[-a, y, c], [a, y, c], [a, y, -c], [-a, y, -c], [-a, y, c]].map(([x, h, z]): Vec3 => [slab[0] + x, h, z]), '#94a3b8', 1, { dash: '3 3' });
    } else view.box(slab, [PLATE_PX, GAP_PX, PLATE_PX], FILL[material.id], { opacity: 0.7 });
    view.label(slab, 'cp-strong', `κ = ${formatNumber(material.kappa, 1)}`, { dy: 26 });

    // battery and wires; a removed battery leaves both wires with open ends
    const poles = battery(view, [BATTERY_X, -20, 0], 40, 11);
    for (const [pole, side] of [[poles.plus, 1], [poles.minus, -1]] as const) {
      const y = side * LEAD_Y;
      const plateEnd: Vec3[] = [[PLATE_X - 8, y, 0], [PLATE_X - 8, side * PLATE_Y, 0], [PLATE_X, side * PLATE_Y, 0]];
      if (connected) wire(view, [pole, [BATTERY_X, y, 0], ...plateEnd], side * 30);
      else {
        wire(view, [pole, [BATTERY_X, y, 0], [TERMINAL_BATTERY, y, 0]], side * 30);
        wire(view, [[TERMINAL_PLATES, y, 0], ...plateEnd], side * 30);
        for (const x of [TERMINAL_BATTERY, TERMINAL_PLATES]) view.ball([x, y, 0], 3.2, '#94a3b8', { bias: 40 });
      }
    }
    view.label([BATTERY_X, 0, 0], 'cp-strong', '+', { dx: 18, dy: -10, fill: COLORS.plus });
    view.label([BATTERY_X, 0, 0], 'cp-strong', '−', { dx: 18, dy: 16, fill: COLORS.minus });
    view.label([BATTERY_X, -LEAD_Y, 0], 'cp-strong', engText(values.voltage, 'V'), { dy: 18 });

    // plates and charge marks (even spacing: only the amount of Q is schematic)
    const middle = PLATE_X + PLATE_PX / 2;
    view.box([middle, -PLATE_Y, 0], [PLATE_PX, PLATE_THICKNESS, PLATE_PX], '#a3b1c2', { bias: -40 });
    view.box([middle, PLATE_Y, 0], [PLATE_PX, PLATE_THICKNESS, PLATE_PX], '#b6c2d1', { bias: 40 });
    const n = markCount(q, 1e-10, 1e-6, 10);
    chargeRow(view, PLATE_X, PLATE_PX, PLATE_Y, PLATE_PX / 2, n, true);
    chargeRow(view, PLATE_X, PLATE_PX, -PLATE_Y, PLATE_PX / 2, n, false);
  }, 'cp-halo', { yaw: 0.6, pitch: [0.1, 0.55] });

  function draw(values: DielectricValues, connected: boolean, c0: number, c1: number, q: number): void {
    current = { values, connected, q };
    picture.redraw();
    layer.replaceChildren();
    addText(layer, 'cp-muted', 10, 20, connected ? 'Baterai terhubung: tegangan V tetap.' : 'Baterai dilepas: muatan Q tetap.');
    addText(layer, 'cp-text', 200, 190, 'Keping 10 cm × 10 cm, jarak 1 mm', 'middle');
    addText(layer, 'cp-big', 200, 215, `C₀ = ${engText(c0, 'F')}  →  C = ${engText(c1, 'F')}`, 'middle');
    addText(layer, 'cp-text', 200, 236, `${materialOf(values).name} masuk ${formatNumber(values.fraction, 0)} % dari panjang keping`, 'middle');
    addText(layer, 'cp-muted', 200, 270, 'Gambar skematis: jarak 1 mm digambar jauh lebih lebar dari skala,', 'middle');
    addText(layer, 'cp-muted', 200, 283, 'dan tanda + dan − hanya menunjukkan besar Q, bukan sebarannya.', 'middle');
  }

  return {
    update(values: DielectricValues) {
      const material = materialOf(values);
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
    reset() {
      picture.resetView();
      if (current) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
