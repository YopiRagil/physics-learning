// Menengah level: a metal sphere in a magnetic field is cooled. It throws the field out, unless the field is too strong.
import { criticalField, fieldLine, insideField, METALS, type MetalKey } from '../../../core/physics/superconductor';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  metal: MetalKey;
  temperature: number;
  field: number; // mT
}

const START = 9; // K
const PLAY = 8;
const RADIUS = 40; // px
const TALL = 2.4; // half length of the field lines in radii
const GRAPH = { x: 268, y: 66, width: 116, height: 132 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.4, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Garis medan magnet di sekitar bola logam yang didinginkan, dan diagram medan terhadap suhu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { metal: 'lead', temperature: 4.2, field: 30 };
  let played: number | null = null;

  const draw = (): Readout => {
    const { name, tc, bc } = METALS[v.metal];
    const t = START + (v.temperature - START) * Math.min(1, (played ?? PLAY) / (PLAY - 1));
    const critical = criticalField(v.metal, t);
    const inside = insideField(v.field, critical);
    const q = v.field > 0 ? 1 - inside / v.field : 0;
    const state = v.field >= critical ? 'normal' : inside > 0 ? 'mixed' : 'expelled';

    kit.clear();
    if (v.field > 0) {
      const width = 0.8 + v.field / 60;
      const lines: [number, number][] = [[0.28, 4], [0.75, 6], [1.25, 8]];
      for (const [far, count] of lines) {
        for (let i = 0; i < count; i += 1) {
          const a = (2 * Math.PI * (i + 0.25)) / count;
          const line: Vec3[] = Array.from({ length: 49 }, (_, k) => {
            const y = -TALL + (2 * TALL * k) / 48;
            const s = fieldLine(far, y, q);
            return [RADIUS * s * Math.cos(a), RADIUS * y, RADIUS * s * Math.sin(a)];
          });
          view.line(line, COLORS.field, width, { bias: Math.sin(a - camera.yaw) > 0 ? 60 : -60, opacity: 0.85 });
          const tip = line[48];
          view.arrow([tip[0], tip[1] - 2, tip[2]], [tip[0], tip[1] + 9, tip[2]], COLORS.field, 1.6, { bias: 61 });
        }
      }
    }
    view.ball([0, 0, 0], RADIUS, state === 'normal' ? '#78716c' : state === 'mixed' ? '#0e7490' : '#22b8cf', { opacity: 0.8 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 10, 100, 'suhu (K)', 'medan (mT)');
    const curve = Array.from({ length: 41 }, (_, i) => (tc * i) / 40).map((k) => `${X(k).toFixed(1)} ${Y(criticalField(v.metal, k)).toFixed(1)}`);
    kit.path(`M ${X(0)} ${Y(0)} L ${curve.join(' L ')} Z`, 'none', 0, 'rgba(34,184,207,0.25)');
    kit.path(`M ${curve.join(' L ')}`, COLORS.cold, 2.2);
    kit.line(X(START), Y(v.field), X(t), Y(v.field), '#ffffff', 1, '3 3');
    kit.circle(X(t), Y(v.field), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${name}: ${formatFixed(t, 1)} K, medan ${formatNumber(v.field, 0)} mT`, 'k-strong');
    kit.text(388, 18, `batas ${formatFixed(critical, 1)} mT`, 'k-strong', 'end', COLORS.cold);
    const status = { normal: 'Logam biasa: medan menembus bola', mixed: 'Keadaan antara: sebagian medan masuk', expelled: v.field > 0 ? 'Efek Meissner: medan terdorong keluar' : 'Superkonduktor tanpa medan luar' }[state];
    kit.text(200, 272, status, 'k-strong', 'middle', state === 'normal' ? COLORS.warm : COLORS.good);
    kit.text(200, 288, 'Daerah biru di grafik: superkonduktor. Geser untuk memutar.', 'k-muted', 'middle');
    const end = criticalField(v.metal, v.temperature);
    return {
      formulaHtml: `B<sub>c</sub>(T) = ${bc} mT × [1 − (${formatNumber(v.temperature, 1)} / ${formatNumber(tc, 2)})²] = <b>${formatFixed(end, 1)} mT</b>`,
      items: [
        { label: 'Suhu kritis tanpa medan', value: formatNumber(tc, 2), unit: 'K' },
        { label: 'Medan kritis pada suhu ini', value: formatFixed(end, 1), unit: 'mT' },
        { label: 'Bola mulai ditembus pada (2/3 medan kritis)', value: formatFixed((2 * end) / 3, 1), unit: 'mT' },
        { label: 'Medan rata-rata di dalam bola', value: formatFixed(insideField(v.field, end), 1), unit: 'mT' },
      ],
      note: `Pendinginan dimulai dari ${START} K dengan medan yang sudah menyala. Medan sebenarnya masih masuk sangat tipis di permukaan, dan ini diabaikan. Di khatulistiwa bola medannya 1,5 kali medan luar, karena itu medan mulai masuk sebelum mencapai batas.`,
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
