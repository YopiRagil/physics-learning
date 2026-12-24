// Dasar level: two pendulums joined by a spring hand their swing over to each other and back.
import { FIRST_LENGTH, pendulums } from '../../../core/physics/coupled-oscillators';
import { spring } from '../../../core/picture3d';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  spring: number; // N/m
  length: number; // m
  mass: number; // kg
}

const PLAY = 16;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const SPAN = 24; // s

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 134, scale: 1, yaw: 0.36, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Dua bandul yang dihubungkan pegas saling bertukar ayunan, dan grafik energi keduanya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { spring: 1, length: 1, mass: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const pair = pendulums(v.spring, v.length, v.mass);
    const t = (time / PLAY) * SPAN;
    const now = pair.at(t);

    kit.clear();
    const M = 78; // px per metre
    const top = 66;
    view.box([0, -70, 0], [180, 6, 70], COLORS.floor, { bias: -500 });
    for (const x of [-84, 84]) view.box([x, 2, 0], [7, 138, 7], COLORS.frame, { bias: x < 0 ? -60 : -50 });
    view.box([0, top + 5, 0], [178, 9, 10], COLORS.frame, { bias: 60 });
    const bob = (x: number, length: number, out: number): Vec3 => {
      const s = Math.max(-0.95, Math.min(0.95, out / length));
      return [x + s * length * M, top - Math.sqrt(1 - s * s) * length * M, 0];
    };
    const one = bob(-40, FIRST_LENGTH, now.x1);
    const two = bob(40, v.length, now.x2);
    const size = 9 * Math.cbrt(v.mass);
    if (v.spring > 0) spring(view, one, two, 4.5, 9, COLORS.spring, 1 + v.spring * 0.45);
    for (const [x, p, color, share] of [[-40, one, COLORS.first, now.first], [40, two, COLORS.second, now.second]] as const) {
      view.line([[x, top, 0], p], '#e2e8f0', 1.6, { bias: 20 });
      if (share > 0.03) view.ball(p, size + 9 * Math.sqrt(share), color, { opacity: 0.12 + 0.2 * share, bias: -30 });
      view.ball(p, size, color, { bias: 40 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, SPAN, 100, 'waktu (s)', 'energi (%)');
    const curve = (key: 'first' | 'second') => `M ${Array.from({ length: 241 }, (_, i) => (i / 240) * SPAN).map((s) => `${X(s).toFixed(1)} ${Y(100 * pair.at(s)[key]).toFixed(1)}`).join(' L ')}`;
    kit.path(curve('first'), COLORS.first, 1.8);
    kit.path(curve('second'), COLORS.second, 1.8);
    kit.line(X(t), 66, X(t), 196, '#f8fafc', 1, '3 3');
    kit.circle(X(t), Y(100 * now.first), 4, COLORS.first, '#f8fafc');
    kit.circle(X(t), Y(100 * now.second), 4, COLORS.second, '#f8fafc');
    kit.text(326, 240, 'jingga: kiri, biru: kanan', 'k-muted', 'middle');

    const full = Math.abs(v.length - FIRST_LENGTH) < 0.01;
    kit.text(12, 18, `Kiri ${formatNumber(100 * now.first, 0)}%, kanan ${formatNumber(100 * now.second, 0)}%`, 'k-strong');
    kit.text(388, 18, v.spring === 0 ? 'tanpa pegas' : `berpindah tiap ${formatNumber(pair.handover, 1)} s`, 'k-strong', 'end', v.spring === 0 ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `panjang tali 1 m dan ${formatNumber(v.length, 2)} m`, 'k-text');
    kit.text(200, 272, v.spring === 0 ? 'Tanpa pegas, bandul kanan tidak pernah ikut berayun' : full ? 'Kedua bandul seirama: hampir seluruh ayunannya berpindah' : 'Panjangnya berbeda: hanya sebagian ayunan yang berpindah', 'k-strong', 'middle', v.spring > 0 && full ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Lingkar cahaya membesar bila energi bandulnya bertambah.', 'k-muted', 'middle');
    return {
      formulaHtml: `waktu pindah = π / (ω<sub>2</sub> − ω<sub>1</sub>)${v.spring === 0 ? ' → <b>tidak pernah berpindah</b>' : ` = π / (${formatNumber(pair.fast, 2)} − ${formatNumber(pair.slow, 2)}) = <b>${formatNumber(pair.handover, 1)} s</b>`}`,
      items: [
        { label: 'Energi terbanyak di bandul kanan', value: formatNumber(100 * pair.most, 0), unit: '%' },
        { label: 'Periode ayunan tunggal, tali 1 m', value: formatNumber(2 * Math.PI * Math.sqrt(FIRST_LENGTH / 9.80665), 2), unit: 's' },
      ],
      note: 'Rumus untuk ayunan kecil tanpa gesekan. Kedua beban sama berat, dan sisa energinya tersimpan di pegas. Simulasi diputar 1,5 kali lebih cepat.',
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
