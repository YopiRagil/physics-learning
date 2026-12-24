// Lanjut level: scanning a grid takes time, and reading whole lines gives ghost points with two fingers.
import { candidates, scan } from '../../../core/physics/touchscreen';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, flatRing, niceMax, stage } from './view';

interface Values {
  method: string;
  fingers: string;
  lines: number;
  ohm: number; // Ω per crossing
  samples: number;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const SIDE = 140; // px
const LIMIT = 1000 / 120; // ms for 120 scans per second

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 158, scale: 1, yaw: 0.35, pitch: 0.72 };
  const { kit, view, svg } = stage(host, 'Kisi baris dan kolom dipindai satu per satu dengan jari di atasnya, dan grafik waktu pindai terhadap banyak baris', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { method: 'mutual', fingers: 'cross', lines: 20, ohm: 500, samples: 16 };
  let time = 0;

  const draw = (): Readout => {
    const method = v.method === 'self' ? 'self' : 'mutual';
    const n = v.lines;
    const info = scan(method, n, v.ohm, v.samples);
    const node = (part: number) => Math.round(part * (n - 1));
    const points: [number, number][] = [[node(0.24), node(0.28)]];
    if (v.fingers === 'row') points.push([node(0.76), node(0.28)]);
    if (v.fingers === 'cross') points.push([node(0.76), node(0.74)]);
    const { real, ghosts } = candidates(method, points);

    kit.clear();
    const at = (i: number) => (i / (n - 1) - 0.5) * SIDE;
    const step = Math.floor(time * 8) % info.steps;
    const edge = SIDE / 2 + 5;
    view.face([[-edge - 4, -4, -edge - 4], [edge + 4, -4, -edge - 4], [edge + 4, -4, edge + 4], [-edge - 4, -4, edge + 4]], '#0b2536', { bias: -400, stroke: '#38bdf8' });
    for (let i = 0; i < n; i += 1) {
      const rowTouched = method === 'self' && points.some((p) => p[1] === i);
      const colTouched = method === 'self' && points.some((p) => p[0] === i);
      const rowOn = step === i;
      const colOn = method === 'self' && step === n + i;
      view.line([[-edge, 0, at(i)], [edge, 0, at(i)]], rowOn ? '#ffffff' : rowTouched ? COLORS.field : COLORS.drive, rowOn ? 3 : rowTouched ? 2.2 : 0.9, { bias: rowOn || rowTouched ? -250 : -300, opacity: rowOn || rowTouched ? 1 : 0.75 });
      view.line([[at(i), 0, -edge], [at(i), 0, edge]], colOn ? '#ffffff' : colTouched ? COLORS.field : COLORS.sense, colOn ? 3 : colTouched ? 2.2 : 0.9, { bias: colOn || colTouched ? -240 : -290, opacity: colOn || colTouched ? 1 : 0.85 });
    }
    for (const [c, r] of ghosts) {
      view.line(flatRing(at(c), 1, at(r), 10), COLORS.bad, 2.4, { bias: 20 });
      view.label([at(c), 1, at(r)], 'k-text', 'hantu', { dy: -12, fill: '#fca5a5' });
    }
    real.forEach(([c, r]) => {
      view.line(flatRing(at(c), 1, at(r), 12), COLORS.good, 2.4, { bias: 20 });
      view.ball([at(c), 9, at(r)], 8, COLORS.skin, { bias: 40 });
      view.cylinder([at(c), 9, at(r)], 8, 34, COLORS.skin, { bias: 45 });
    });
    view.paint(kit.layer);

    const time40 = scan(method, 40, v.ohm, v.samples).frame * 1000;
    const { X, Y } = axes(kit, GRAPH, 40, Math.max(10, niceMax(time40)), 'banyak baris', 'pindai (ms)');
    kit.line(276, Y(LIMIT), 384, Y(LIMIT), COLORS.muted, 1, '4 3');
    kit.path(`M ${Array.from({ length: 41 }, (_, i) => `${X(i).toFixed(1)} ${Y(scan(method, i, v.ohm, v.samples).frame * 1000).toFixed(1)}`).join(' L ')}`, COLORS.drive, 2);
    kit.circle(X(n), Y(info.frame * 1000), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: 8,3 ms', 'k-muted', 'middle');

    const slow = info.frame * 1000 > LIMIT;
    const noisy = info.ratio < 5;
    kit.text(12, 18, `Satu pindai ${formatNumber(info.frame * 1000, info.frame < 1e-3 ? 3 : 2)} ms`, 'k-strong');
    kit.text(388, 18, `sinyal ${formatNumber(info.ratio, 1)} kali derau`, 'k-strong', 'end', noisy ? COLORS.warn : COLORS.good);
    kit.text(12, 34, method === 'self' ? `${2 * n} jalur, tiap jalur satu angka` : `${n} × ${n} = ${n * n} titik silang`, 'k-text');
    kit.text(200, 272, ghosts.length > 0 ? 'Dua jari, empat tempat yang mungkin: dua adalah hantu' : slow ? 'Terlalu lambat untuk 120 pindai tiap detik' : noisy ? 'Cepat, tetapi sinyalnya belum jauh di atas derau' : 'Cukup cepat dan sinyalnya jelas', 'k-strong', 'middle', ghosts.length > 0 ? COLORS.bad : slow || noisy ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Putih: jalur yang sedang diukur, sangat diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `τ = R C = ${formatNumber((n * v.ohm) / 1000, 1)} kΩ × ${formatNumber(n * 2, 0)} pF = <b>${formatNumber(info.tau * 1e6, 3)} µs</b>, waktu = langkah × pengulangan × 10 τ`,
      items: [
        { label: 'Langkah tiap pindai', value: String(info.steps), unit: '' },
        { label: 'Pindai tiap detik', value: formatNumber(info.rate, 0), unit: '' },
        { label: 'Tempat yang terbaca', value: String(real.length + ghosts.length), unit: '' },
      ],
      note: 'Contoh: 2 pF tiap titik silang, sinyal jari 1 pF (jalur) atau 0,3 pF (titik silang), derau 0,1 pF sekali baca. Batas yang dianggap jelas: 5 kali derau.',
    };
  };

  return {
    update(values) {
      v = values;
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
