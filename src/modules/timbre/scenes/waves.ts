// Dasar level: the same note from four instruments has the same period but a different wave shape.
import { noteName, RECIPES, shift, SOUND, tone } from '../../../core/physics/timbre';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  instrument: string;
  frequency: number;
  loudness: number; // %
}


export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 158, scale: 1, yaw: 0.3, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Alat musik mengirim rapatan dan renggangan udara, dan grafik tekanan udara terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { instrument: 'violin', frequency: 220, loudness: 70 };
  let time = 0;

  const draw = (): Readout => {
    const { name, parts } = RECIPES[v.instrument];
    const period = 1000 / v.frequency; // ms
    const wavelength = SOUND / v.frequency;
    const force = v.loudness / 100;
    const cycle = time * 0.5; // cycles; the picture is far slower than the sound

    kit.clear();
    view.box([0, -52, 0], [196, 5, 70], '#1e293b', { bias: -400 });
    const x = -74;
    if (v.instrument === 'fork') {
      view.line([[x, -48, 0], [x, -14, 0]], COLORS.metal, 5);
      const bend = 2.5 * force * Math.sin(2 * Math.PI * cycle);
      for (const side of [-1, 1]) view.line([[x, -14, 0], [x + side * 8, -8, 0], [x + side * (8 + bend), 34, 0]], COLORS.metal, 5);
    } else if (v.instrument === 'flute') {
      view.line([[x - 14, 0, -34], [x + 6, 0, 34]], COLORS.metal, 8);
      for (let i = 0; i < 6; i += 1) view.ball([x - 6 + i * 2.2, 4, -8 + i * 7.5], 2, '#475569', { bias: 30 });
    } else if (v.instrument === 'clarinet') {
      view.line([[x - 6, 40, 0], [x, -30, 0]], '#334155', 8);
      view.line([[x, -30, 0], [x + 1, -42, 0]], '#334155', 14);
      view.line([[x - 9, 48, 0], [x - 6, 40, 0]], COLORS.wood, 5);
      for (let i = 0; i < 6; i += 1) view.ball([x - 4 + i * 0.8, 26 - i * 10, 5], 2, COLORS.metal, { bias: 30 });
    } else {
      view.box([x, -34, 0], [12, 26, 38], COLORS.wood);
      view.box([x, -10, 0], [12, 24, 28], COLORS.wood, { bias: 1 });
      view.box([x, 24, 0], [6, 46, 6], '#451a03', { bias: 2 });
      for (const z of [-3, 0, 3]) view.line([[x + 7, -40, z], [x + 7 + force * Math.sin(2 * Math.PI * cycle), 0, z], [x + 4, 46, z]], COLORS.string, 1, { bias: 40 });
    }
    // air: 1 m of sound is 110 px
    const k = (2 * Math.PI) / (wavelength * 110);
    for (let i = 0; i < 46; i += 1) {
      const rest = -50 + i * 3.1;
      const moved = rest - (0.45 * force * shift(parts, k * rest - 2 * Math.PI * cycle)) / k;
      for (let j = 0; j < 5; j += 1) view.ball([moved, -30 + j * 15 + ((i * 7) % 5), -22 + ((i * 13 + j * 17) % 45)], 1.6, COLORS.air, { opacity: 0.85 });
    }
    view.paint(kit.layer);

    // pressure against time at one place: 10 ms, as on an oscilloscope
    const X = (ms: number) => 280 + ms * 10.4;
    const Y = (value: number) => 131 - value * 26;
    kit.path('M 280 66 V 196 M 280 131 H 384', 'var(--c-stage-muted)', 1);
    kit.text(258, 54, 'tekanan udara', 'k-muted');
    for (const ms of [0, 5, 10]) kit.text(X(ms), 210, String(ms), 'k-muted', 'middle');
    kit.text(332, 224, 'waktu (ms)', 'k-muted', 'middle');
    const curve = (of: number[]) => `M ${Array.from({ length: 261 }, (_, i) => i / 26).map((ms) => `${X(ms).toFixed(1)} ${Y(force * tone(of, 2 * Math.PI * (ms / period - cycle))).toFixed(1)}`).join(' L ')}`;
    if (v.instrument !== 'fork') kit.path(curve([1]), COLORS.plain, 1.2);
    kit.path(curve(parts), COLORS.tone, 2);
    kit.line(X(0), 74, X(period), 74, COLORS.good, 2);
    kit.text(X(0) + 2, 69, 'satu periode', 'k-muted');

    kit.text(12, 18, `Nada ${noteName(v.frequency)}, ${formatNumber(v.frequency, 0)} Hz`, 'k-strong', 'start', COLORS.tone);
    kit.text(388, 18, name, 'k-strong', 'end');
    kit.text(12, 34, `periode ${formatNumber(period, 2)} ms`, 'k-text');
    kit.text(200, 272, v.instrument === 'fork' ? 'Garpu tala: gelombangnya halus, hampir satu frekuensi saja' : 'Periodenya sama dengan garpu tala, bentuknya berbeda', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, v.instrument === 'fork' ? 'Gerak sangat diperlambat.' : 'Abu-abu: garpu tala pada nada yang sama. Gerak sangat diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `T = 1 / f = 1 / ${formatNumber(v.frequency, 0)} = <b>${formatNumber(period, 2)} ms</b>`,
      items: [
        { label: 'Tinggi nada', value: `${formatNumber(v.frequency, 0)} Hz` },
        { label: 'Panjang gelombang di udara', value: formatNumber(wavelength, 2), unit: 'm' },
        { label: 'Nada harmonik yang ikut', value: parts.length === 1 ? 'tidak ada' : String(parts.length - 1) },
      ],
      note: 'Nama nada adalah yang terdekat pada tangga nada dengan A4 = 440 Hz. Campuran harmonik tiap alat adalah contoh yang disederhanakan. Pada alat sungguhan, campurannya berubah menurut nada, tiupan, dan waktu.',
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
