// Dasar level: two heavy bodies circle each other, ripple space, and a far ring of free particles is stretched and squeezed.
import { orbitFrequency, PROTON, strain } from '../../../core/physics/gravitational-wave';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { bodySize, COLORS, pair, spiralSheet, stage } from './view';

interface Values {
  m1: number;
  m2: number;
  separation: number; // km
  distance: number; // Mpc
}

const RING = { x: 318, y: 128, r: 38 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.2, pitch: 0.62 };
  const { kit, view, svg } = stage(host, 'Dua lubang hitam saling mengitari dan mengirim riak ruang; cincin partikel jauh ikut meregang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { m1: 36, m2: 29, separation: 1000, distance: 440 };
  let phase = 0; // orbit angle on screen

  const wave = () => strain(v.m1, v.m2, v.separation * 1000, v.distance);
  /** Turns per second on screen: slower than real, but in the same order. */
  const pace = () => 0.25 + 0.012 * orbitFrequency(v.m1, v.m2, v.separation * 1000);

  const draw = (): Readout => {
    const f = orbitFrequency(v.m1, v.m2, v.separation * 1000);
    const h = wave();
    const size = Math.min(1, Math.max(0.12, 0.5 + 0.28 * Math.log10(h / 7e-22)));

    kit.clear();
    const gap = 24 + (v.separation - 900) / 80;
    spiralSheet(view, 106, 16, 46, phase, 10 * size, 16);
    const [a, b] = pair(v.m1, v.m2, gap, phase, 8);
    view.ball(a, bodySize(v.m1), COLORS.first, { bias: 60 });
    view.ball(b, bodySize(v.m2), COLORS.second, { bias: 60 });
    view.paint(kit.layer);

    // the ring lies across the direction of the wave
    const stretch = 0.32 * size * Math.cos(2 * phase);
    kit.text(RING.x, 58, 'cincin partikel di Bumi', 'k-text', 'middle');
    kit.circle(RING.x, RING.y, RING.r, 'none', '#475569');
    for (let i = 0; i < 16; i += 1) {
      const t = (Math.PI * i) / 8;
      kit.circle(RING.x + RING.r * (1 + stretch) * Math.cos(t), RING.y + RING.r * (1 - stretch) * Math.sin(t), 3.2, COLORS.ring, '#0f172a');
    }
    kit.text(RING.x, 200, `regangan h = ${formatSci(h, 1)}`, 'k-strong', 'middle', COLORS.ring);
    kit.text(RING.x, 216, '(gambar sangat dilebihkan)', 'k-muted', 'middle');

    kit.text(12, 18, `Mengitari ${formatFixed(f, 1)} kali tiap detik`, 'k-strong');
    kit.text(388, 18, `gelombang ${formatFixed(2 * f, 1)} Hz`, 'k-strong', 'end', COLORS.ripple);
    kit.text(200, 272, 'Satu kali mengitari membuat dua gelombang', 'k-strong', 'middle');
    kit.text(200, 288, 'Gerak diperlambat, riak tidak berskala. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `h = 4 G² m₁ m₂ / (c⁴ r d) = <b>${formatSci(h, 2)}</b>`,
      items: [
        { label: 'Frekuensi gelombang', value: formatFixed(2 * f, 1), unit: 'Hz' },
        { label: 'Perubahan panjang pada 4 km', value: formatSci(h * 4000, 1), unit: 'm' },
        { label: 'Itu setara garis tengah proton dibagi', value: formatNumber(PROTON / (h * 4000), 0), unit: '' },
        { label: 'Waktu tempuh cahaya dari sana', value: formatNumber(v.distance * 3.2616, 0), unit: 'juta tahun' },
      ],
      note: 'Massa dalam massa Matahari, jarak dalam megaparsek (1 Mpc = 3,26 juta tahun cahaya). Orbit dihitung dengan hukum Newton dan dilihat tepat dari atas. Di dunia nyata orbitnya perlahan mengecil.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      phase += 2 * Math.PI * pace() * dt;
      return draw();
    },
    reset() {
      phase = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
