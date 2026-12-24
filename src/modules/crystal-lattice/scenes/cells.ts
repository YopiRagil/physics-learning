// Dasar level: a crystal grows layer by layer from repeated cells; counting atoms per cell and the filled part of the space.
import { block, packing, SALT, saltPacking, STRUCTURES, type Site, type StructureId } from '../../../core/physics/crystal-lattice';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  structure: string;
  cells: number;
  look: string;
}

const PLAY = 9;
const FALL = 0.7; // s for one atom to come down
const HEIGHT = 200; // px available for the block
const NAMES: Record<string, string> = { sc: 'Kubus sederhana', bcc: 'Kubus pusat badan', fcc: 'Kubus pusat muka', salt: 'Garam dapur' };
const SHARES: Record<string, { site: Site; text: string }[]> = {
  sc: [{ site: 'corner', text: '8 sudut × 1/8 = 1' }],
  bcc: [{ site: 'corner', text: '8 sudut × 1/8 = 1' }, { site: 'centre', text: '1 di tengah = 1' }],
  fcc: [{ site: 'corner', text: '8 sudut × 1/8 = 1' }, { site: 'face', text: '6 muka × 1/2 = 3' }],
  salt: [{ site: 'chlorine', text: '4 ion Cl⁻' }, { site: 'sodium', text: '4 ion Na⁺' }],
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 150, scale: 1, yaw: 0.5, pitch: 0.38 };
  const { kit, view, svg } = stage(host, 'Atom-atom tersusun berulang membentuk kristal, dengan hitungan isi satu sel di sebelahnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.1, 0.9] });
  let v: Values = { structure: 'sc', cells: 2, look: 'touch' };
  let played: number | null = null;
  let atoms = block('sc', 2, 2, 2);

  const radius = (site: Site): number => {
    if (site === 'sodium') return SALT.sodium / SALT.side;
    if (site === 'chlorine') return SALT.chlorine / SALT.side;
    return STRUCTURES[v.structure as StructureId].nearest / 2;
  };

  const draw = (): Readout => {
    const n = v.cells;
    const salt = v.structure === 'salt';
    const small = v.look === 'small';
    const largest = radius(salt ? 'chlorine' : 'corner');
    camera.scale = HEIGHT / (1.45 * n + 2 * largest);
    const time = played ?? PLAY;
    const building = time < PLAY;
    const levels = salt || v.structure !== 'sc' ? 2 * n + 1 : n + 1;
    const slot = (PLAY - FALL - 0.5) / levels;
    const level = (y: number) => Math.round((y * (levels - 1)) / n);
    const centred = ([x, y, z]: Vec3): Vec3 => [x - n / 2, y - n / 2, z - n / 2];

    kit.clear();
    let shown = 0;
    let layer = 1;
    const perLevel = new Map<number, number>();
    for (const atom of atoms) perLevel.set(level(atom.at[1]), (perLevel.get(level(atom.at[1])) ?? 0) + 1);
    const seen = new Map<number, number>();
    for (const atom of atoms) {
      const own = level(atom.at[1]);
      const index = seen.get(own) ?? 0;
      seen.set(own, index + 1);
      const age = time - (own + index / (perLevel.get(own) ?? 1)) * slot;
      if (building && age <= 0) continue;
      shown += 1;
      layer = Math.max(layer, own + 1);
      const left = building ? Math.max(0, 1 - age / FALL) : 0;
      const [x, y, z] = atom.at;
      view.ball(centred([x, y + 0.5 * left * left, z]), radius(atom.site) * camera.scale * (small ? 0.4 : 1), COLORS[atom.site], left > 0 ? { opacity: 1 - 0.8 * left } : {});
    }
    // edges of the cells: all of them between small balls, one cell on top of touching balls
    const edge = (a: Vec3, b: Vec3, strong: boolean) => view.line([centred(a), centred(b)], COLORS.cell, strong ? 1.8 : 0.8, strong ? { bias: small ? 0 : 50 } : { opacity: 0.45 });
    if (small) {
      for (let i = 0; i <= n; i += 1) for (let j = 0; j <= n; j += 1) {
        edge([0, i, j], [n, i, j], false);
        edge([i, 0, j], [i, n, j], false);
        edge([i, j, 0], [i, j, n], false);
      }
    }
    if (!building) {
      const [x0, y0, z0] = [n - 1, n - 1, n - 1];
      for (const a of [0, 1]) for (const b of [0, 1]) {
        edge([x0, y0 + a, z0 + b], [n, y0 + a, z0 + b], true);
        edge([x0 + a, y0, z0 + b], [x0 + a, n, z0 + b], true);
        edge([x0 + a, y0 + b, z0], [x0 + a, y0 + b, n], true);
      }
    }
    view.paint(kit.layer);

    const count = salt ? SALT.atoms : STRUCTURES[v.structure as StructureId].atoms;
    const near = salt ? SALT.neighbours : STRUCTURES[v.structure as StructureId].neighbours;
    const filled = 100 * (salt ? saltPacking() : packing(v.structure as StructureId));
    kit.text(12, 18, NAMES[v.structure], 'k-strong');
    kit.text(388, 18, 'Isi satu sel', 'k-strong', 'end');
    SHARES[v.structure].forEach(({ site, text }, i) => {
      kit.circle(276, 50 + 22 * i, 6, COLORS[site], '#0f172a');
      kit.text(288, 54 + 22 * i, text);
    });
    kit.text(270, 106, `Jumlah: ${count} ${salt ? 'ion' : 'atom'}`, 'k-strong');
    kit.text(270, 140, 'Ruang yang terisi', 'k-muted');
    kit.rect(270, 148, 118, 16, '#1e293b', COLORS.muted);
    kit.rect(270, 148, 1.18 * filled, 16, COLORS.accent);
    kit.text(270, 180, `${formatNumber(filled, 0)}%`, 'k-strong');
    kit.text(270, 210, `Tetangga terdekat: ${near}`);
    const what = salt ? 'ion' : 'atom';
    const status = building ? `Lapis ${layer} dari ${levels} sedang terisi` : `Pola yang sama berulang: ${count} ${what} untuk setiap sel`;
    kit.text(200, 272, status, 'k-strong', 'middle');
    kit.text(200, 288, building ? `${shown} dari ${atoms.length} ${what} sudah di tempatnya` : 'Kotak putih = satu sel. Geser gambar untuk memutarnya', 'k-muted', 'middle');
    return {
      formulaHtml: `terisi = volume ${what} dalam sel / volume sel`,
      items: [
        { label: `${salt ? 'Ion' : 'Atom'} tiap sel`, value: count },
        { label: 'Tetangga terdekat', value: near },
        { label: 'Ruang terisi', value: formatNumber(filled, 0), unit: '%' },
        { label: 'Bola pada gambar', value: shown },
      ],
      note: salt ? 'Ukuran ion memakai tabel jari-jari ion. Pada garam, ion yang bertetangga selalu berbeda jenis.' : 'Atom digambar sebagai bola keras. Atom sebenarnya tidak bertepi tegas.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      atoms = block(v.structure as StructureId | 'salt', v.cells, v.cells, v.cells);
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
