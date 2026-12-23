// Lanjut level: vortices leave the deck in turn and push it up and down. The swing grows when they keep time with the bridge.
import { lockWind, shedding, swing } from '../../../core/physics/bridge';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  wind: number; // m/s
  own: number; // Hz
  depth: number; // m
  damping: number; // percent
}

const PLAY = 12;
const FAST = 25; // m/s, end of the sweep
const GRAPH = { x: 278, y: 66, width: 106, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 150, scale: 1, yaw: 0.6, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Dek jembatan berayun naik turun karena pusaran angin, dan grafik simpangan terhadap laju angin', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { wind: 19, own: 0.2, depth: 2.4, damping: 0.5 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const wind = played === null ? v.wind : Math.max(0.5, FAST * (played / PLAY));
    const zeta = v.damping / 100;
    const rate = shedding(wind, v.depth);
    const size = swing(wind, v.depth, v.own, zeta);
    const lock = lockWind(v.own, v.depth);
    const peak = swing(lock, v.depth, v.own, zeta);
    const near = Math.abs(rate / v.own - 1) < 0.08;
    const drawn = Math.min(26, 26 * Math.sqrt(size / Math.max(peak, 1e-9)));
    const phase = time * 5;

    kit.clear();
    const lift = (x: number) => drawn * Math.sin((Math.PI * (x + 90)) / 90) * Math.sin(phase);
    const thick = 4 + v.depth * 2.2;
    for (let i = 0; i < 24; i += 1) {
      const [a, b] = [-90 + i * 7.5, -82.5 + i * 7.5];
      view.face([[a, lift(a), -16], [b, lift(b), -16], [b, lift(b), 16], [a, lift(a), 16]], i % 2 === 0 ? '#64748b' : '#56657a');
      view.face([[a, lift(a), 16], [b, lift(b), 16], [b, lift(b) - thick, 16], [a, lift(a) - thick, 16]], '#334155', { bias: 1 });
    }
    view.line(Array.from({ length: 25 }, (_, i): Vec3 => [-90 + i * 7.5, lift(-90 + i * 7.5) + 0.5, 0]), '#facc15', 1.2, { dash: '4 4', bias: 12 });
    for (const x of [-92, 92]) view.box([x, -22, 0], [8, 44, 40], '#475569', { bias: -30 });
    // vortices leave alternately at the top and the bottom edge and drift away with the wind (toward -z)
    for (let i = 0; i < 6; i += 1) {
      const age = (phase / (2 * Math.PI) + i / 2) % 3;
      const upper = i % 2 === 0;
      const z = -20 - age * 24;
      for (const x of [-45, 45]) {
        const r = 5 + 2 * age;
        view.line(Array.from({ length: 15 }, (_, k): Vec3 => {
          const a = (k / 14) * 1.7 * Math.PI + (upper ? 1 : -1) * phase;
          return [x, (upper ? 8 : -12) + r * Math.sin(a), z + r * Math.cos(a)];
        }), COLORS.pull, 1.6, { opacity: Math.max(0.1, 0.9 - age * 0.28) });
      }
    }
    for (const x of [-60, 0, 60]) view.arrow([x, 4, 40 + 20 + wind], [x, 4, 34], COLORS.wind, 4, { bias: 20 });
    view.paint(kit.layer);

    const cm = (u: number) => 100 * swing(Math.max(0.01, u), v.depth, v.own, zeta);
    const most = Math.max(cm(FAST), lock < FAST ? cm(lock) : 0, 0.1);
    const { X, Y } = axes(kit, GRAPH, FAST, niceMax(most), 'laju angin (m/s)', 'simpangan (cm)');
    const marks = [...Array.from({ length: 101 }, (_, i) => i / 4), ...Array.from({ length: 41 }, (_, i) => lock * (0.95 + i * 0.0025))].filter((u) => u <= FAST).sort((a, b) => a - b);
    kit.path(`M ${marks.map((u) => `${X(u).toFixed(1)} ${Y(cm(u)).toFixed(1)}`).join(' L ')}`, COLORS.pull, 2);
    kit.circle(X(wind), Y(100 * size), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Simpangan ${formatFixed(100 * size, size < 0.001 ? 2 : 1)} cm`, 'k-strong', 'start', near ? COLORS.bad : COLORS.pull);
    kit.text(388, 18, `angin ${formatFixed(wind, 1)} m/s`, 'k-strong', 'end', COLORS.wind);
    kit.text(12, 34, `pusaran ${formatFixed(rate, 2)} Hz, jembatan ${formatFixed(v.own, 2)} Hz`, 'k-text');
    kit.text(200, 272, near ? 'Resonansi: pusaran seirama dengan ayunan jembatan' : rate > v.own ? 'Pusaran terlalu cepat untuk mengayunkan jembatan' : 'Pusaran masih lebih lambat daripada ayunan jembatan', 'k-strong', 'middle', near ? COLORS.bad : COLORS.good);
    kit.text(200, 288, 'Kuning: angin. Biru: pusaran. Ayunan dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `f = St v / D = 0,11 × ${formatFixed(wind, 1)} / ${formatNumber(v.depth, 1)} = <b>${formatFixed(rate, 2)} Hz</b>`,
      items: [
        { label: 'Frekuensi pusaran', value: formatFixed(rate, 2), unit: 'Hz' },
        { label: 'Angin yang seirama', value: formatFixed(lock, 1), unit: 'm/s' },
        { label: 'Simpangan sekarang', value: formatFixed(100 * size, 2), unit: 'cm' },
        { label: 'Simpangan saat seirama', value: formatFixed(100 * peak, 1), unit: 'cm' },
      ],
      note: 'Bilangan Strouhal 0,11, massa 4.250 kg tiap meter, dan besar gaya angkat adalah contoh. Model ini hanya memuat resonansi pusaran, bukan kibaran (flutter), yaitu ayunan yang memperkuat dirinya sendiri seperti pada Jembatan Tacoma Narrows.',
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
