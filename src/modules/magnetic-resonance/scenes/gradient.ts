// Lanjut level: a field gradient gives every place its own frequency. The Fourier transform of the signal is a picture along x.
import { GAMMA_BAR, profile, readout, resolution, tubes, TUBE_WIDTH } from '../../../core/physics/magnetic-resonance';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  gradient: number; // mT/m
  duration: number; // ms
  gap: number; // cm
}

const PLAY = 8;
const PX = 20; // px per cm
const REACH = 5; // cm to each side
const SIGNAL = { x: 20, y: 178, width: 168, height: 62 };
const IMAGE = { x: 216, y: 178, width: 168, height: 62 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 128, scale: 1, yaw: 0.12, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Dua tabung air di medan yang makin kuat ke kanan, sinyal gabungannya, dan gambar hasil hitungannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { gradient: 5, duration: 2, gap: 4 };
  let played: number | null = null; // null: the finished picture

  const draw = (): Readout => {
    const list = tubes(v.gap / 100);
    const G = v.gradient / 1000;
    const T = v.duration / 1000;
    const part = (played ?? PLAY) / PLAY;
    const fine = resolution(G, T);
    const offset = (cm: number) => (GAMMA_BAR * G * cm) / 100; // Hz
    const slow = played === null ? 0 : played;

    kit.clear();
    view.face([[-REACH * PX, 0, -26], [REACH * PX, 0, -26], [REACH * PX, 0, 26], [-REACH * PX, 0, 26]], '#1e293b', { bias: -500, stroke: '#475569' });
    for (let cm = -REACH; cm <= REACH; cm += 1) {
      const tall = 22 + 3.2 * cm; // stronger to the right
      view.arrow([cm * PX, 0, -24], [cm * PX, tall, -24], COLORS.field, 2.4, { opacity: 0.6, bias: -200 });
    }
    list.forEach((tube, i) => {
      const x = tube.centre * 100 * PX;
      const color = i === 0 ? '#38bdf8' : '#f472b6';
      const width = (TUBE_WIDTH * 100 * PX) / 2;
      view.cylinder([x, 0, 4], width, 44 * tube.amount, color, { opacity: 0.85 });
      view.cylinder([x, 44 * tube.amount, 4], width, 48 - 44 * tube.amount, '#94a3b8', { opacity: 0.2, bias: 5 });
      // the right tube turns faster
      const turn = 2 * Math.PI * (0.8 + (0.12 * v.gradient * tube.centre * 100) / 5) * slow;
      view.arrow([x, 62, 4], [x + 13 * Math.cos(turn), 62, 4 - 13 * Math.sin(turn)], COLORS.total, 3, { bias: 40 });
      view.label([x, 62, 4], 'k-text', `${offset(tube.centre * 100) > 0 ? '+' : ''}${formatFixed(offset(tube.centre * 100) / 1000, 1).replace('-', '−')} kHz`, { dx: i === 0 ? 12 : -12, dy: -14, anchor: i === 0 ? 'end' : 'start', fill: color });
    });
    view.paint(kit.layer);

    // measured signal
    const mid = SIGNAL.y + SIGNAL.height / 2;
    const xt = (p: number) => SIGNAL.x + p * SIGNAL.width;
    kit.text(SIGNAL.x, SIGNAL.y - 8, 'sinyal dari kedua tabung', 'k-muted');
    kit.line(SIGNAL.x, mid, SIGNAL.x + SIGNAL.width, mid, 'var(--c-stage-muted)', 1);
    const count = Math.max(2, Math.round(840 * part));
    const wave = Array.from({ length: count + 1 }, (_, i) => (part * i) / count).map((p) => `${xt(p).toFixed(1)} ${(mid - (readout(list, G, (p - 0.5) * T)[0] / 1.6) * (SIGNAL.height / 2)).toFixed(1)}`);
    if (part > 0) kit.path(`M ${wave.join(' L ')}`, COLORS.total, 1.3);
    kit.text(SIGNAL.x + SIGNAL.width / 2, SIGNAL.y + SIGNAL.height + 13, `waktu, ${formatNumber(v.duration, 1)} ms`, 'k-muted', 'middle');

    // picture, with the true tubes in grey
    const xi = (cm: number) => IMAGE.x + ((cm + REACH) / (2 * REACH)) * IMAGE.width;
    const floor = IMAGE.y + IMAGE.height;
    const high = IMAGE.height / 1.25;
    kit.text(IMAGE.x, IMAGE.y - 8, 'gambar hasil hitungan', 'k-muted');
    for (const tube of list) kit.rect(xi(tube.centre * 100 - 0.5), floor - tube.amount * high, IMAGE.width / (2 * REACH), tube.amount * high, '#334155', 'none', 0);
    kit.line(IMAGE.x, floor, IMAGE.x + IMAGE.width, floor, 'var(--c-stage-muted)', 1);
    const xs = Array.from({ length: 141 }, (_, i) => -REACH + (2 * REACH * i) / 140);
    const picture = part > 0.004 ? profile(list, G, T, part, xs.map((cm) => cm / 100)) : xs.map(() => 0);
    kit.path(`M ${xs.map((cm, i) => `${xi(cm).toFixed(1)} ${(floor - Math.min(1.25, picture[i]) * high).toFixed(1)}`).join(' L ')}`, COLORS.along, 2);
    for (const cm of [-4, -2, 0, 2, 4]) kit.text(xi(cm), floor + 13, `${String(cm).replace('-', '−')}`, 'k-muted', 'middle');
    kit.text(IMAGE.x + IMAGE.width + 2, floor + 13, 'cm', 'k-muted', 'middle');

    kit.text(12, 18, `Gradien ${formatNumber(v.gradient, 1)} mT/m`, 'k-strong');
    kit.text(388, 18, `rincian terkecil ${formatFixed(fine * 1000, 1)} mm`, 'k-strong', 'end', COLORS.along);
    const clear = fine * 100 < v.gap - 1;
    const sharp = fine < TUBE_WIDTH / 3;
    const measuring = part < 1;
    kit.text(200, 272, measuring ? 'Sedang mengukur…' : sharp ? 'Tajam: bentuk tiap tabung terlihat' : clear ? 'Kabur, tetapi kedua tabung masih terpisah' : 'Terlalu kabur: kedua tabung menyatu', 'k-strong', 'middle', measuring ? COLORS.total : sharp ? COLORS.along : clear ? COLORS.total : COLORS.radio);
    kit.text(200, 288, 'Kotak abu-abu: tabung sebenarnya. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `f(x) = γ̄ (B₀ + G x); Δx = 1 / (γ̄ G T) = <b>${formatFixed(fine * 1000, 2)} mm</b>`,
      items: [
        { label: 'Perubahan frekuensi tiap cm', value: formatFixed(offset(1) / 1000, 2), unit: 'kHz' },
        { label: 'Beda frekuensi kedua tabung', value: formatFixed(offset(v.gap) / 1000, 2), unit: 'kHz' },
        { label: 'Rincian terkecil (Δx)', value: formatFixed(fine * 1000, 2), unit: 'mm' },
      ],
      note: 'Tabung selebar 1 cm; yang kanan berisi 60% air tabung kiri. Pelemahan sinyal dan derau diabaikan. Frekuensi ditulis sebagai selisih dari frekuensi di tengah (x = 0).',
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
