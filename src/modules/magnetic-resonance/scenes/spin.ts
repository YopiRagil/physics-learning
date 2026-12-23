// Dasar level: the magnetization of many protons in a strong field. Only a radio wave with the Larmor frequency tips it over.
import { alignment, larmor, largestTip, pulseLength } from '../../../core/physics/magnetic-resonance';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { circle, COLORS, direction, fieldArrows, stage } from './view';

interface Values {
  field: number;
  radio: 'match' | 'low' | 'high';
}

const START = 1.5; // s on screen: the radio wave begins
const STOP = 5.5; // and ends
const PLAY = 9;
const LENGTH = 74;
const GRAPH = { x: 262, y: 128, width: 124, height: 76 };
const SHIFT = { match: 1, low: 0.95, high: 1.05 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 156, scale: 1, yaw: 0.4, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Panah magnetisasi proton di dalam medan magnet, gelombang radio, dan sinyal di kumparan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { field: 1.5, radio: 'match' };
  let time = 0;

  const draw = (): Readout => {
    const frequency = larmor(v.field);
    const radio = frequency * SHIFT[v.radio];
    const most = Math.min(Math.PI / 2, largestTip(Math.abs(radio - frequency)));
    const tipAt = (t: number) => most * Math.min(1, Math.max(0, (t - START) / (STOP - START)));
    const turns = 0.6 * v.field; // turns per second on screen
    const turnAt = (t: number) => -2 * Math.PI * turns * t;
    const tip = tipAt(time);
    const sending = time > START && time < STOP;

    kit.clear();
    view.cylinder([0, -92, 0], 54, 12, COLORS.north, { bias: -400 });
    view.cylinder([0, 92, 0], 54, 12, COLORS.south, { bias: -400, opacity: 0.5 });
    fieldArrows(view, 58, -70, 80);
    view.line(circle(LENGTH, 0), '#475569', 1, { dash: '3 4' });
    view.line([[0, -10, 0], [0, 88, 0]], '#94a3b8', 1, { dash: '3 4' });
    // path of the tip of the arrow during the last moments
    const trail = Array.from({ length: 61 }, (_, i) => Math.max(0, time - 1.6) + (Math.min(1.6, time) * i) / 60).map((t) => direction(tipAt(t), turnAt(t), LENGTH));
    if (time > 0 && most > 0.1) view.line(trail, COLORS.total, 1.2, { opacity: 0.7 });
    view.arrow([0, 0, 0], direction(tip, turnAt(time), LENGTH), COLORS.total, 6, { bias: 60 });
    view.ball([0, 0, 0], 7, COLORS.spin, { bias: 20 });
    // receiver coil beside the sample
    for (const dz of [-3, 0, 3]) view.line(Array.from({ length: 25 }, (_, i): Vec3 => [88 + dz, 20 * Math.cos((i * Math.PI) / 12), 20 * Math.sin((i * Math.PI) / 12)]), COLORS.coil, 2);
    if (sending) {
      for (let k = 0; k < 3; k += 1) {
        const x = -104 + ((time * 40 + k * 26) % 78);
        view.line(Array.from({ length: 13 }, (_, i): Vec3 => [x + i * 1.6, 7 * Math.sin((i * Math.PI) / 3), 0]), COLORS.radio, 2, { bias: 30 });
      }
    }
    view.label([-62, 62, 0], 'k-text', 'B₀', { dx: -10, anchor: 'end', fill: COLORS.field });
    view.label([88, -20, 0], 'k-text', 'kumparan', { dy: 16, fill: COLORS.coil });
    view.paint(kit.layer);

    // steps on the right
    const steps = [['1. sejajar medan', 0, START], ['2. gelombang radio', START, STOP], ['3. sinyal di kumparan', STOP, PLAY]] as const;
    steps.forEach(([name, from, to], i) => {
      const active = time >= from && (time < to || (i === 2 && time >= to));
      kit.text(250, 62 + i * 16, name, active ? 'k-strong' : 'k-muted', 'start', active ? COLORS.total : undefined);
    });
    kit.text(GRAPH.x - 12, GRAPH.y - 8, 'tegangan di kumparan', 'k-muted');
    kit.line(GRAPH.x, GRAPH.y + GRAPH.height / 2, GRAPH.x + GRAPH.width, GRAPH.y + GRAPH.height / 2, 'var(--c-stage-muted)', 1);
    kit.line(GRAPH.x, GRAPH.y, GRAPH.x, GRAPH.y + GRAPH.height, 'var(--c-stage-muted)', 1);
    const count = Math.max(2, Math.round((220 * time) / PLAY));
    const wave = Array.from({ length: count + 1 }, (_, i) => (time * i) / count).map((t) => {
      const size = most > 0.1 ? Math.sin(tipAt(t)) : 0;
      return `${(GRAPH.x + (t / PLAY) * GRAPH.width).toFixed(1)} ${(GRAPH.y + (GRAPH.height / 2) * (1 - size * Math.sin(turnAt(t)))).toFixed(1)}`;
    });
    if (time > 0) kit.path(`M ${wave.join(' L ')}`, COLORS.across, 1.6);
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 14, 'waktu', 'k-muted', 'middle');

    kit.text(12, 18, `Proton berputar ${formatFixed(frequency / 1e6, 1)} MHz`, 'k-strong');
    kit.text(388, 18, `radio ${formatFixed(radio / 1e6, 1)} MHz`, 'k-strong', 'end', COLORS.radio);
    const matched = v.radio === 'match';
    kit.text(200, 272, matched ? 'Resonansi: frekuensinya sama, panah kuning rebah' : 'Tidak cocok: panah kuning hampir tidak bergerak', 'k-strong', 'middle', matched ? COLORS.along : COLORS.radio);
    kit.text(200, 288, 'Putarannya sangat diperlambat. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `f = γ̄ B₀ = 42,58 MHz/T × ${formatNumber(v.field, 1)} T = <b>${formatFixed(frequency / 1e6, 2)} MHz</b>`,
      items: [
        { label: 'Frekuensi putar proton (frekuensi Larmor)', value: formatFixed(frequency / 1e6, 2), unit: 'MHz' },
        { label: 'Kelebihan proton yang searah medan', value: formatFixed(alignment(v.field) * 1e6, 1), unit: 'tiap sejuta' },
        { label: 'Panah rebah paling jauh', value: matched ? '90' : formatNumber((most * 180) / Math.PI, 3), unit: '°' },
        { label: 'Lama gelombang radio untuk rebah 90°', value: formatFixed(1000 * pulseLength(Math.PI / 2), 2), unit: 'ms' },
      ],
      note: 'Panah kuning adalah jumlah magnet kecil dari sangat banyak proton. Suhu 37 °C, medan radio contoh 10 µT. Gelombang radio dihentikan saat panah rebah 90°. Lama gelombang radio di gambar tidak berskala.',
      done: time >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= PLAY) time = 0;
      time = Math.min(PLAY, time + dt);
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
