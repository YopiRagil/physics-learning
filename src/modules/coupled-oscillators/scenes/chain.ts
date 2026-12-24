// Lanjut level: a row of masses has as many modes as masses, and short waves run slower.
import { chain, SPACING } from '../../../core/physics/coupled-oscillators';
import { spring } from '../../../core/picture3d';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  way: string;
  count: number;
  mode: number;
  spring: number; // N/m
  mass: number; // kg
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const SLOW = 2;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 140, scale: 1, yaw: 0.3, pitch: 0.34 };
  const { kit, view, svg } = stage(host, 'Deretan beban dan pegas yang bergetar dalam satu ragam, dan grafik frekuensi terhadap beda fase', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { way: 'across', count: 8, mode: 2, spring: 20, mass: 0.1 };
  let time = 0;

  const draw = (): Readout => {
    const n = Math.min(v.mode, v.count);
    const now = chain(v.count, n, v.spring, v.mass);
    const swing = Math.cos((now.omega * time) / SLOW);

    kit.clear();
    const gap = 176 / (v.count + 1);
    const along = v.way === 'along';
    view.box([0, -48, 0], [196, 5, 60], COLORS.floor, { bias: -500 });
    for (const x of [-91, 91]) view.box([x, -8, 0], [6, 78, 40], COLORS.frame, { bias: x < 0 ? -100 : 100 });
    const size = Math.min(7.5, gap * 0.3) * (0.6 + 0.4 * Math.cbrt(v.mass / 0.5));
    const reach = along ? Math.min(gap * 0.2, 14) : 30;
    const spot = (j: number, s: number): Vec3 => {
      const u = reach * now.shape(j) * s;
      return along ? [-88 + j * gap + u, -2, 0] : [-88 + j * gap, -2 + u, 0];
    };
    if (!along) {
      const smooth = (s: number) => Array.from({ length: 97 }, (_, i): Vec3 => { const j = (i / 96) * (v.count + 1); return [-88 + j * gap, -2 + reach * Math.sin(now.phase * j) * s, 0]; });
      view.line(smooth(1), COLORS.wave, 1, { dash: '3 3', opacity: 0.55, bias: -60 });
      view.line(smooth(-1), COLORS.wave, 1, { dash: '3 3', opacity: 0.55, bias: -60 });
    }
    for (let j = 0; j <= v.count; j += 1) spring(view, spot(j, swing), spot(j + 1, swing), 2.6, 6, COLORS.spring, 1.2);
    for (let j = 1; j <= v.count; j += 1) {
      const p = spot(j, swing);
      view.line([[-88 + j * gap, -45, 0], [-88 + j * gap, -41, 0]], '#94a3b8', 1.4, { bias: -300 });
      view.ball(p, size, now.shape(j) >= 0 ? COLORS.first : COLORS.second, { bias: 30 });
    }
    view.paint(kit.layer);

    const top = niceMax(now.highest);
    const { X, Y } = axes(kit, GRAPH, 180, top, 'beda fase tetangga (°)', 'frekuensi (Hz)');
    const straight = (Math.PI * now.slowWave) / (2 * Math.PI * SPACING); // Hz at 180 degrees without dispersion
    const end = Math.min(1, top / straight);
    kit.line(X(0), Y(0), X(180 * end), Y(straight * end), COLORS.muted, 1.2, '4 3');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => `${X(i * 3).toFixed(1)} ${Y(now.highest * Math.sin((i * Math.PI) / 120)).toFixed(1)}`).join(' L ')}`, COLORS.wave, 1.8);
    for (let i = 1; i <= v.count; i += 1) {
      const one = chain(v.count, i, v.spring, v.mass);
      kit.circle(X((one.phase * 180) / Math.PI), Y(one.frequency), i === n ? 5 : 2.6, i === n ? '#ffffff' : COLORS.wave, '#0f172a');
    }
    kit.text(326, 240, 'titik: ragam yang mungkin', 'k-muted', 'middle');

    const lost = 1 - now.energySpeed / now.slowWave;
    kit.text(12, 18, `Ragam ${n} dari ${v.count}`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.frequency, 2)} Hz`, 'k-strong', 'end', COLORS.wave);
    kit.text(12, 34, v.mode > v.count ? `hanya ada ${v.count} ragam, jadi dipakai yang tertinggi` : `panjang gelombang ${formatNumber(now.wavelength / SPACING, 1)} kali jarak beban`, 'k-text');
    kit.text(200, 272, n === 1 ? 'Ragam terendah: semua beban bergerak ke arah yang sama' : lost > 0.6 ? 'Tetangga hampir berlawanan: energinya sulit merambat' : lost > 0.12 ? 'Gelombang pendek: titiknya mulai di bawah garis lurus' : 'Gelombang panjang: deretan ini mirip tali biasa', 'k-strong', 'middle', lost > 0.12 && n > 1 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Putus-putus di grafik: tali biasa. Gerak diperlambat 2 kali.', 'k-muted', 'middle');
    return {
      formulaHtml: `ω<sub>n</sub> = 2 √(k / m) sin[n π / (2N + 2)] = 2 × ${formatNumber(Math.sqrt(v.spring / v.mass), 1)} × sin ${formatNumber((now.phase * 90) / Math.PI, 1)}° = <b>${formatNumber(now.omega, 1)} rad/s</b>`,
      items: [
        { label: 'Frekuensi tertinggi yang mungkin', value: formatNumber(now.highest, 2), unit: 'Hz' },
        { label: 'Cepat rambat gelombang panjang', value: formatNumber(now.slowWave, 2), unit: 'm/s' },
        { label: 'Cepat rambat energi pada ragam ini', value: formatNumber(now.energySpeed, 2), unit: 'm/s' },
      ],
      note: 'Jarak beban 10 cm, kedua ujung terikat, tanpa gesekan. Untuk getaran melintang, k berarti tegangan dibagi jarak beban. Simpangannya digambar diperbesar.',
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
