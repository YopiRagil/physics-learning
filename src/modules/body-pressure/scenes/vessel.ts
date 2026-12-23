// Menengah level: flow through a vessel falls with the fourth power of its radius (Hagen-Poiseuille).
import { flow, meanSpeed, reynolds } from '../../../core/physics/body-pressure';
import { PASCAL_PER_MMHG } from '../../../core/physics/air-pressure';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  radius: number; // mm
  drop: number; // mmHg over 5 cm
}

const LENGTH = 0.05; // m
const HALF = 92; // px
const PER_MINUTE = 6e7; // m^3/s to mL/min
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 142, scale: 1, yaw: 0.4, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Pembuluh darah yang dibelah dengan sel darah mengalir lebih cepat di tengah, dan grafik debit terhadap jari-jari', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { radius: 0.7, drop: 1 };
  let time = 0;

  const draw = (): Readout => {
    const flowOf = (radius: number) => flow(v.drop * PASCAL_PER_MMHG, radius / 1000, LENGTH);
    const q = flowOf(v.radius);
    const speed = meanSpeed(q, v.radius / 1000);
    const share = v.radius ** 4;

    kit.clear();
    const wide = 38; // px for a radius of 1 mm
    const r = v.radius * wide;
    const ring = (x: number, radius: number, from = 0, to = 2 * Math.PI) => Array.from({ length: 31 }, (_, i): Vec3 => [x, radius * Math.sin(from + ((to - from) * i) / 30), radius * Math.cos(from + ((to - from) * i) / 30)]);
    // back half of the wall, seen from inside
    for (let i = 0; i < 12; i += 1) {
      const [a, b] = [Math.PI / 2 + (i * Math.PI) / 12, Math.PI / 2 + ((i + 1) * Math.PI) / 12];
      const p = (x: number, t: number, radius: number): Vec3 => [x, radius * Math.sin(t), radius * Math.cos(t)];
      view.face([p(-HALF, a, r), p(HALF, a, r), p(HALF, b, r), p(-HALF, b, r)], i % 2 === 0 ? '#7f1d1d' : '#881f1f', { bias: -100 });
    }
    for (const x of [-HALF, HALF]) {
      view.line(ring(x, r), COLORS.wall, 3, { bias: -90 });
      view.line(ring(x, wide), COLORS.muted, 1, { dash: '3 3', bias: -95 });
    }
    for (const y of [-1, 1]) view.line([[-HALF, y * r, 0], [HALF, y * r, 0]], COLORS.wall, 3, { bias: 60 });
    // cells on several distances from the axis; the picture runs ten times slower than the blood
    for (let i = 0; i < 42; i += 1) {
      const part = Math.sqrt(((i * 0.8192) % 1) * 0.82);
      const angle = i * 0.6711 * 2 * Math.PI;
      const run = ((i * 0.5497) % 1) * 2 * HALF + (2 * speed * (1 - part * part) * time * (2 * HALF)) / LENGTH / 10;
      view.ball([-HALF + (run % (2 * HALF)), part * r * Math.sin(angle), part * r * Math.cos(angle)], 3.4, COLORS.blood);
    }
    // speed profile: arrows longest in the middle
    for (const part of [-0.8, -0.4, 0, 0.4, 0.8]) view.arrow([-HALF + 20, part * r, 0], [-HALF + 24 + 46 * (1 - part * part), part * r, 0], '#ffffff', 2.4, { bias: 80 });
    view.label([0, -wide, 0], 'k-text', 'panjang 5 cm', { dy: 18 });
    view.paint(kit.layer);

    const yMax = niceMax(flowOf(1) * PER_MINUTE);
    const { X, Y } = axes(kit, GRAPH, 1, yMax, 'jari-jari (mm)', 'debit (mL/menit)');
    kit.path(`M ${Array.from({ length: 51 }, (_, i) => i / 50).map((x) => `${X(x).toFixed(1)} ${Y(flowOf(x) * PER_MINUTE).toFixed(1)}`).join(' L ')}`, COLORS.blood, 2.2);
    kit.circle(X(v.radius), Y(q * PER_MINUTE), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Debit ${formatFixed(q * PER_MINUTE, 1)} mL/menit`, 'k-strong', 'start', COLORS.blood);
    kit.text(388, 18, `${formatFixed(share * 100, 0)}% dari pembuluh 1 mm`, 'k-strong', 'end');
    kit.text(12, 34, `kelajuan rata-rata ${formatFixed(speed * 100, 1)} cm/s`, 'k-text');
    kit.text(200, 272, share > 0.95 ? 'Pembuluh selebar aslinya' : `Jari-jari tinggal ${formatFixed(v.radius * 100, 0)}%, debit tinggal ${formatFixed(share * 100, 0)}%`, 'k-strong', 'middle', share < 0.3 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Lingkaran putus-putus: pembuluh 1 mm. Gerak diperlambat 10 kali.', 'k-muted', 'middle');
    return {
      formulaHtml: `Q = π Δp r<sup>4</sup> / (8 η L), jadi Q / Q<sub>1 mm</sub> = ${formatNumber(v.radius, 2)}<sup>4</sup> = <b>${formatNumber(share, 3)}</b>`,
      items: [
        { label: 'Debit', value: formatFixed(q * PER_MINUTE, 1), unit: 'mL/menit' },
        { label: 'Kelajuan rata-rata', value: formatFixed(speed * 100, 1), unit: 'cm/s' },
        { label: 'Kelajuan di tengah', value: formatFixed(speed * 200, 1), unit: 'cm/s' },
        { label: 'Bilangan Reynolds', value: formatFixed(reynolds(speed, v.radius / 1000), 0) },
      ],
      note: 'Darah dianggap cairan berkekentalan tetap 3,5 mPa·s, alirannya tenang, dan pembuluhnya kaku. Darah sebenarnya lebih rumit. Ini model fisika, bukan alat untuk menilai kesehatan.',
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
