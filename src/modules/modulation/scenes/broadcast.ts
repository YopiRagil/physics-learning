// Lanjut level: broadcast frequency, wavelength and quarter-wave antenna.
import { radioWavelength } from '../../../core/physics/signals';
import { formatFixed, formatNumber } from '../../../core/format';
import { arc, floor } from '../../../core/picture3d';
import type { Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { turnableScene } from './wave';

type V = { band: string; am: number; fm: number };

const MAST: Vec3 = [-110, 0, 0]; // px, foot of the mast from the middle of the picture
const MAST_HEIGHT = 130;
const RADIO_X = 140;
const REACH = 300; // px, how far a wavefront is drawn

/** Lattice mast on four legs. */
function drawMast(view: View3d): void {
  const [x] = MAST;
  const corners = (level: number): Vec3[] => {
    const half = 17 * (1 - level / MAST_HEIGHT) + 1.5;
    return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([dx, dz]): Vec3 => [x + dx * half, level, dz * half]);
  };
  const levels = [0, 32, 60, 84, 104, 120];
  levels.forEach((level, i) => {
    const now = corners(level);
    if (i > 0) view.line([...now, now[0]], '#94a3b8', 1.2);
    const next = corners(levels[i + 1] ?? MAST_HEIGHT);
    now.forEach((corner, k) => {
      view.line([corner, next[k]], '#cbd5e1', 2.4);
      if (i < levels.length - 1) view.line([corner, next[(k + 1) % 4]], '#64748b', 1);
    });
  });
  view.ball([x, MAST_HEIGHT + 3, 0], 4, '#f87171');
}

function drawRadio(view: View3d): void {
  view.box([RADIO_X, 17, 0], [50, 34, 22], '#475569');
  view.wheel([RADIO_X - 11, 17, 12], 10, 3, '#94a3b8', { bias: 30 });
  view.face([[RADIO_X + 4, 20, 11], [RADIO_X + 21, 20, 11], [RADIO_X + 21, 28, 11], [RADIO_X + 4, 28, 11]], '#fde68a', { bias: 30 });
  for (const dx of [8, 17]) view.ball([RADIO_X + dx, 11, 11], 2.8, '#e2e8f0', { bias: 31 });
  view.line([[RADIO_X + 18, 34, -4], [RADIO_X + 30, 76, -4]], '#e2e8f0', 2.2);
}

export function createScene(host: HTMLElement): Scene<V> {
  return turnableScene<V>(host, 'Menara pemancar memancarkan gelombang radio ke segala arah mendatar sampai ke radio penerima', { cx: 200, cy: 196, scale: 1, yaw: 0.2, pitch: 0.3 }, (view, kit, v, time) => {
    const fm = v.band === 'fm';
    const hertz = fm ? v.fm * 1e6 : v.am * 1e3;
    const wavelength = radioWavelength(hertz);
    const gap = fm ? 30 : 90;
    floor(view, -185, 185, 0, 150, '#4d7c0f');
    drawMast(view);
    drawRadio(view);
    // wavefronts run out level with the top of the mast, along the ground
    for (let r = (time * 60) % gap; r < REACH; r += gap) {
      if (r < 6) continue;
      view.line(arc([MAST[0], MAST_HEIGHT * 0.75, 0], r, 0, 2 * Math.PI, 'level'), '#38bdf8', 1.8, { opacity: 0.2 + 0.75 * (1 - r / REACH) });
    }
    view.paint(kit.layer);
    kit.text(200, 262, `${fm ? `FM ${formatFixed(v.fm, 1)} MHz` : `AM ${v.am} kHz`}: λ = ${formatNumber(wavelength, 1)} m`, 'k-strong', 'middle');
    kit.text(200, 284, `antena seperempat gelombang ≈ ${formatNumber(wavelength / 4, 2)} m`, 'k-muted', 'middle');
    return {
      formulaHtml: `λ = c / f = <b>${formatNumber(wavelength, 2)} m</b><br>antena λ/4 = <b>${formatNumber(wavelength / 4, 2)} m</b>`,
      items: [
        { label: 'Panjang gelombang', value: formatNumber(wavelength, 2), unit: 'm' },
        { label: 'Antena seperempat gelombang', value: formatNumber(wavelength / 4, 2), unit: 'm' },
      ],
      note: 'Hanya slider pita yang dipilih dipakai. Jarak antarlingkaran tidak sesuai skala.',
    };
  }, { pitch: [0.12, 0.5] });
}
