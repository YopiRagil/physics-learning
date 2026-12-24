// Dasar level: a finger takes over part of the field above the electrodes; other things take much less.
import { added, signal, THINGS } from '../../../core/physics/touchscreen';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  thing: string;
  air: number; // mm above the glass
  threshold: string;
}

const PLAY = 4;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const AWAY = 5; // mm, where the thing starts

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 172, scale: 1, yaw: 0.42, pitch: 0.34 };
  const { kit, view, svg } = stage(host, 'Benda turun ke kaca layar sentuh dengan garis medan listrik dari elektrode, dan grafik sinyal terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { thing: 'finger', air: 0, threshold: 'normal' };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const thing = THINGS[v.thing];
    const limit = v.threshold === 'normal' ? 30 : 8; // percent
    const air = played === null ? v.air : v.air + (AWAY - v.air) * (1 - Math.min(1, time / (PLAY - 1))) ** 2;
    const share = signal(thing, air / 1000);
    const seen = share * 100 >= limit;

    kit.clear();
    const colX = [-60, -30, 0, 30, 60];
    const rowZ = [-36, 0, 36];
    for (const x of colX) view.box([x, -30, 0], [9, 3, 112], COLORS.drive, { bias: -300 });
    for (const z of rowZ) view.box([0, -20, z], [156, 3, 9], COLORS.sense, { bias: -200 });
    view.box([0, -7, 0], [164, 14, 120], COLORS.glass, { opacity: 0.22, bias: -100 });

    const top = air * 10; // px, the gap is drawn enlarged
    const wide = v.thing === 'pen' ? 3 : v.thing === 'stylus' ? 8 : 14;
    // field lines leave the driven strip in the middle; those nearest to the thing are taken first
    const lines = [0, 1, 2].flatMap((size) => [0, -36, 36].flatMap((z) => [-1, 1].map((side) => ({ size, z, side }))));
    const order = [...lines].sort((a, b) => Math.abs(a.z) - Math.abs(b.z) || b.size - a.size);
    const count = Math.round(share * 12); // even a finger leaves part of the field alone;
    order.forEach(({ size, z, side }, i) => {
      const reach = 16 + size * 7;
      if (i < count) {
        const end: Vec3 = [side * wide * (0.25 + 0.25 * size), top + 2, (z / 36) * wide * 0.6];
        const path = Array.from({ length: 13 }, (_, k): Vec3 => {
          const s = k / 12;
          return [side * 4 * (1 - s) + end[0] * s + side * 7 * Math.sin(Math.PI * s), -29 + (end[1] + 29) * s, z * (1 - s) + end[2] * s];
        });
        view.line(path, COLORS.taken, 1.7, { bias: 60 });
        return;
      }
      const high = 20 + size * 13;
      view.line(Array.from({ length: 15 }, (_, k): Vec3 => {
        const s = k / 14;
        return [side * (4 + reach * s), -29 + 10 * s + high * Math.sin(Math.PI * s), z];
      }), COLORS.field, 1.3, { bias: 40, opacity: 0.85 });
    });

    if (v.thing === 'stylus') {
      view.cylinder([0, top + 12, 0], 5.5, 74, '#64748b', { bias: 90 });
      view.ball([0, top + 8, 0], 9, '#cbd5e1', { bias: 150 });
    } else if (v.thing === 'pen') {
      view.cylinder([0, top + 14, 0], 6, 72, '#a78bfa', { bias: 90 });
      view.line([[0, top, 0], [0, top + 15, 0]], '#e2e8f0', 4, { bias: 80 });
    } else if (v.thing === 'drop') {
      view.ball([0, top + 9, 0], 14, '#60a5fa', { squash: 0.35, bias: 100 });
    } else {
      const glove = v.thing === 'wool' ? '#dc2626' : v.thing === 'medical' ? '#67e8f9' : COLORS.skin;
      const r = v.thing === 'wool' ? 18 : 14;
      view.ball([0, top + r - 1, 0], r, glove, { bias: 95 });
      view.cylinder([0, top + r - 1, 0], r, 42, glove, { bias: 100 });
      view.cylinder([0, top + r + 41, 0], v.thing === 'finger' ? 14 : 13, 20, COLORS.skin, { bias: 110 });
    }
    view.label([-60, -30, 56], 'k-text', 'pengirim', { dx: 0, dy: 15, fill: '#fdba74' });
    view.label([78, -20, 36], 'k-text', 'penerima', { dx: -4, dy: 20, fill: '#93c5fd' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, AWAY, 100, 'jarak ke kaca (mm)', 'sinyal (%)');
    kit.line(276, Y(limit), 384, Y(limit), COLORS.muted, 1, '4 3');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => `${X((i / 100) * AWAY).toFixed(1)} ${Y(signal(thing, (i / 100) * AWAY * 1e-3) * 100).toFixed(1)}`).join(' L ')}`, COLORS.taken, 2);
    kit.circle(X(air), Y(share * 100), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, `putus-putus: ambang ${limit}%`, 'k-muted', 'middle');

    const water = v.thing === 'drop';
    kit.text(12, 18, `Sinyal ${formatNumber(share * 100, 1)}%`, 'k-strong');
    kit.text(388, 18, seen ? 'dianggap sentuhan' : 'diabaikan', 'k-strong', 'end', seen ? (water ? COLORS.bad : COLORS.good) : COLORS.warn);
    kit.text(12, 34, `${thing.name}, ${formatNumber(air, 1)} mm dari kaca`, 'k-text');
    kit.text(200, 272, seen ? (water ? 'Salah tebak: tetes air dikira jari' : 'Cukup banyak garis medan yang berpindah: ada sentuhan') : water || v.thing === 'pen' ? 'Tanpa jalan ke tubuh, hampir tidak ada medan yang diambil' : 'Medan yang diambil terlalu sedikit untuk melewati ambang', 'k-strong', 'middle', seen ? (water ? COLORS.bad : COLORS.good) : COLORS.warn);
    kit.text(200, 288, 'Hijau: garis medan yang diambil benda. Celah diperbesar.', 'k-muted', 'middle');
    return {
      formulaHtml: `sinyal = C<sub>benda</sub> / C<sub>jari menempel</sub> = ${formatNumber(added(thing, air / 1000) * 1e12, 2)} pF / ${formatNumber(added(THINGS.finger, 0) * 1e12, 2)} pF = <b>${formatNumber(share * 100, 1)}%</b>`,
      items: [
        { label: 'Kapasitansi yang ditambah benda', value: formatNumber(added(thing, air / 1000) * 1e12, 2), unit: 'pF' },
        { label: 'Ambang sentuhan', value: String(limit), unit: '%' },
      ],
      note: 'Tebal kaca 0,7 mm, luas sentuh jari 50 mm², sarung tangan, tetes air, dan ambangnya adalah contoh. Tepi medan diabaikan.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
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
