// Menengah level: density of a metal from its cell, and a compression wave running through the rows of atoms.
import { block, density, METALS, nearestDistance, packing, sideAs, STRUCTURES, type StructureId } from '../../../core/physics/crystal-lattice';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  metal: string;
  arrangement: string;
  wave: number; // wavelength in cells
}

const [NX, NY, NZ] = [6, 2, 2];
const SWING = 0.13; // cell sides on screen, far more than in a real metal
const SPEED = 2.4; // cells per second on screen
const NAMES: Record<StructureId, string> = { sc: 'kubus sederhana', bcc: 'kubus pusat badan', fcc: 'kubus pusat muka' };
const BAR = { x: 328, width: 32, top: 54, step: 26, max: 21000 };

/** Mixes two "#rrggbb" colours. */
function mix(a: string, b: string, part: number): string {
  const [p, q] = [Number.parseInt(a.slice(1), 16), Number.parseInt(b.slice(1), 16)];
  const channel = (shift: number) => Math.round(((p >> shift) & 255) * (1 - part) + ((q >> shift) & 255) * part);
  return `#${((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, '0')}`;
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 148, scale: 32, yaw: 0.35, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Balok kristal logam yang dilewati gelombang rapat dan renggang, dengan perbandingan massa jenis enam logam', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.15, 0.9] });
  let v: Values = { metal: 'iron', arrangement: 'own', wave: 6 };
  let time = 0;

  const draw = (): Readout => {
    const metal = METALS[v.metal];
    const id = (v.arrangement === 'own' ? metal.structure : v.arrangement) as StructureId;
    const own = id === metal.structure;
    const side = sideAs(metal, id);
    const value = density(metal, id);
    const k = (2 * Math.PI) / v.wave;
    const r = (STRUCTURES[id].nearest / 2) * camera.scale * 0.62;

    kit.clear();
    for (const { at: [x, y, z] } of block(id, NX, NY, NZ)) {
      const phase = k * (x - SPEED * time);
      const crowd = 0.5 - 0.5 * Math.cos(phase); // strain is -cos: 1 where the atoms are closest together
      const color = crowd > 0.5 ? mix('#cbd5e1', COLORS.hot, 2 * crowd - 1) : mix(COLORS.cold, '#cbd5e1', 2 * crowd);
      view.ball([x - NX / 2 + SWING * Math.sin(phase), y - NY / 2, z - NZ / 2], r, color);
    }
    view.arrow([-1.2, NY / 2 + 1.3, 0], [1.2, NY / 2 + 1.3, 0], COLORS.accent, 3, { bias: 20 });
    view.label([0, NY / 2 + 1.3, 0], 'k-text', 'arah gelombang', { dy: -10 });
    view.paint(kit.layer);

    kit.text(12, 18, `${metal.name}, ${NAMES[id]}`, 'k-strong');
    kit.text(12, 34, `Rusuk sel ${formatNumber(side * 1e9, 3)} nm, ${STRUCTURES[id].atoms} atom tiap sel`);
    kit.text(388, 18, 'Massa jenis (g/cm³)', 'k-strong', 'end');
    Object.entries(METALS).forEach(([key, other], i) => {
      const chosen = key === v.metal;
      const amount = chosen ? value : density(other);
      const y = BAR.top + i * BAR.step;
      kit.text(BAR.x - 5, y + 10, other.name, chosen ? 'k-strong' : 'k-muted', 'end');
      kit.rect(BAR.x, y, (amount / BAR.max) * BAR.width, 13, chosen ? COLORS.accent : COLORS.muted);
      kit.text(388, y + 10, formatNumber(amount / 1000, 1), chosen ? 'k-strong' : 'k-muted', 'end');
    });
    kit.text(128, 240, 'merah: sedang rapat, biru: sedang renggang', 'k-muted', 'middle');
    const shownDensity = formatNumber(value / 1000, 2);
    kit.text(200, 272, own ? `Dari hitungan sel: ${shownDensity} g/cm³, terukur ${formatNumber(metal.measured / 1000, 2)} g/cm³` : `Andai tersusun begini, massa jenisnya ${shownDensity} g/cm³`, 'k-strong', 'middle');
    kit.text(200, 288, own ? 'Ayunan atom dibesar-besarkan dan sangat diperlambat' : `Ukuran atomnya tetap, hanya susunannya yang diganti`, 'k-muted', 'middle');
    return {
      formulaHtml: 'ρ = n M / (N<sub>A</sub> a³)',
      items: [
        { label: 'Massa jenis hitungan', value: shownDensity, unit: 'g/cm³' },
        { label: 'Jarak atom terdekat', value: formatNumber(nearestDistance(metal) * 1e9, 3), unit: 'nm' },
        { label: 'Ruang terisi', value: formatNumber(100 * packing(id), 0), unit: '%' },
        { label: 'Panjang gelombang', value: formatNumber(v.wave * side * 1e9, 2), unit: 'nm' },
        own ? { label: 'Frekuensi', value: formatNumber(metal.sound / (v.wave * side) / 1e12, 2), unit: 'THz' } : { label: 'Frekuensi', value: 'tidak dihitung' },
      ],
      note: own ? 'Frekuensi memakai cepat bunyi pada batang logam, jadi nilainya perkiraan.' : 'Ini pengandaian. Cepat bunyi untuk susunan ini tidak diketahui, jadi frekuensinya tidak dihitung.',
    };
  };

  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
