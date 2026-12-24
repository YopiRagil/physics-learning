// Dasar level: a tilted beam that sweeps past Earth, and a ball that spins faster while it shrinks.
import { BEAM, brightness, shrunkPeriod, sight } from '../../../core/physics/pulsar';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axis, COLORS, cone, curve, direction, frame, stage, star } from './view';

interface Values {
  topic: 'beam' | 'collapse';
  tilt: number; // degrees between spin axis and beam
  earth: number; // degrees between spin axis and Earth
  period: number; // s
  size: number; // % of the first radius
}

const END = { beam: 8, collapse: 10 };
const DEG = Math.PI / 180;
const FIRST = 8; // s, example period before the collapse
const SHRINK = [3, 6]; // s, while the ball shrinks
const FULL = 78; // drawn first radius

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 152, scale: 1, yaw: 0.25, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Bintang berputar yang berkasnya menyapu Bumi, atau bola yang berputar makin cepat saat mengecil', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.9, pitch: [0.05, 1.2] });
  let v: Values = { topic: 'beam', tilt: 40, earth: 40, period: 2, size: 50 };
  let turns: number[] = [0]; // turns made after each 0.02 s of the collapse
  let played: number | null = null;

  const sizeAt = (t: number) => {
    const s = Math.min(1, Math.max(0, (t - SHRINK[0]) / (SHRINK[1] - SHRINK[0])));
    return 1 + (v.size / 100 - 1) * s;
  };

  const drawBeam = (t: number): Omit<Readout, 'done'> => {
    const phase = (2 * Math.PI * t) / v.period;
    const now = brightness(v.tilt, v.earth, phase);
    const { pulses, steady, always } = sight(v.tilt, v.earth);
    kit.clear();
    axis(view, 86);
    star(view, camera, 19, phase);
    cone(view, v.tilt * DEG, phase, BEAM * DEG, 80, 19, 0.3);
    cone(view, Math.PI - v.tilt * DEG, phase + Math.PI, BEAM * DEG, 80, 19, 0.3);
    const home = direction(v.earth * DEG, 0, 90);
    view.line([direction(v.earth * DEG, 0, 22), direction(v.earth * DEG, 0, 82)], COLORS.earth, 1, { dash: '2 4' });
    if (now > 0) view.ball(home, 8 + 5 * now, COLORS.beam, { opacity: 0.55, bias: -1 });
    view.ball(home, 7, COLORS.earth);
    view.label(home, 'k-text', 'Bumi', { dy: -15 });
    view.label([0, -86, 0], 'k-muted', 'sumbu putar', { dy: 13 });
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [0, END.beam], [0, 1.1], [[4, '4'], [8, '8']], [[0, '0'], [1, '100']], 'waktu (s)', 'terang di Bumi (%)');
    const points = Array.from({ length: 401 }, (_, i) => (i / 400) * t);
    kit.path(curve(points.map((s) => [X(s), Y(brightness(v.tilt, v.earth, (2 * Math.PI * s) / v.period))])), COLORS.beam, 1.6);
    kit.circle(X(t), Y(now), 3.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'satu denyut tiap', 'k-muted', 'middle');
    kit.text(326, 253, 'berkas menyapu Bumi', 'k-muted', 'middle');

    kit.text(12, 18, 'Mercusuar di langit', 'k-strong');
    kit.text(388, 18, steady ? 'terang tetap' : always ? 'terang berubah' : pulses ? `${pulses} denyut tiap putaran` : 'tidak terlihat', 'k-strong', 'end', pulses || steady ? COLORS.beam : COLORS.warn);
    kit.text(12, 34, `satu putaran ${formatNumber(v.period, 1)} s`, 'k-text');
    const status = steady ? 'Bumi selalu disinari sama terang: tidak ada denyut'
      : always ? 'Terangnya naik turun, tetapi tidak pernah padam'
      : pulses === 2 ? 'Kedua berkas bergantian menyapu Bumi'
      : pulses ? (now > 0 ? 'Berkas mengenai Bumi: tampak satu denyut' : 'Berkas mengarah ke tempat lain: Bumi gelap')
      : 'Berkas tidak pernah mengenai Bumi';
    kit.text(200, 272, status, 'k-strong', 'middle', pulses || steady ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Bintangnya terus bersinar. Yang berubah hanya arahnya.', 'k-muted', 'middle');
    const rate = steady || always ? 0 : pulses;
    return {
      formulaHtml: rate ? `denyut tiap detik = ${rate} / ${formatNumber(v.period, 1)} s = <b>${formatNumber(rate / v.period, 2)}</b>` : `selisih arah berkas dan Bumi: <b>${formatNumber(Math.abs(v.tilt - v.earth), 0)}°</b>, setengah lebar berkas ${BEAM}°`,
      items: [
        { label: 'Miring berkas', value: formatNumber(v.tilt, 0), unit: '°' },
        { label: 'Arah Bumi dari sumbu', value: formatNumber(v.earth, 0), unit: '°' },
        { label: 'Terang di Bumi sekarang', value: formatNumber(100 * now, 0), unit: '%' },
      ],
      note: 'Lebar berkas di sini contoh. Garis jingga di bintang hanya penanda putaran. Ukuran dan jarak tidak sesuai skala.',
    };
  };

  const drawCollapse = (t: number): Omit<Readout, 'done'> => {
    const s = sizeAt(t);
    const turn = 2 * Math.PI * turns[Math.min(turns.length - 1, Math.round(t / 0.02))];
    const times = 1 / (s * s);
    const period = shrunkPeriod(FIRST, s);
    const moving = t > SHRINK[0] && t < SHRINK[1] && v.size < 100;
    kit.clear();
    axis(view, 90);
    view.line(Array.from({ length: 49 }, (_, i) => direction(Math.PI / 2, (i / 24) * Math.PI, FULL)), '#64748b', 1, { dash: '3 3', bias: -200 });
    star(view, camera, FULL * s, turn);
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [0, 100], [0, 12], [[50, '50'], [100, '100']], [[6, '6'], [12, '12']], 'ukuran (% semula)', 'laju putar (× semula)');
    kit.path(curve(Array.from({ length: 36 }, (_, i) => 30 + 2 * i).map((x) => [X(x), Y(1e4 / (x * x))])), COLORS.path, 2);
    kit.circle(X(100 * s), Y(times), 4, COLORS.warn, '#0f172a');
    kit.text(326, 240, 'putus-putus:', 'k-muted', 'middle');
    kit.text(326, 253, 'ukuran semula', 'k-muted', 'middle');

    kit.text(12, 18, 'Bola yang mengecil', 'k-strong');
    kit.text(388, 18, times < 1.05 ? 'laju putar semula' : `${formatNumber(times, 1)} kali lebih cepat`, 'k-strong', 'end', COLORS.path);
    kit.text(12, 34, `ukuran ${formatNumber(100 * s, 0)}%, satu putaran ${formatNumber(period, 2)} s`, 'k-text');
    const status = v.size === 100 ? 'Ukurannya tetap, putarannya juga tetap'
      : moving ? 'Makin kecil, putarannya makin cepat'
      : t <= SHRINK[0] ? 'Masih besar: putarannya lambat' : `Sudah kecil: ${formatNumber(times, 1)} kali lebih cepat dari semula`;
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Garis jingga menandai putarannya.', 'k-muted', 'middle');
    return {
      formulaHtml: `laju putar = 1 / (${formatNumber(s, 2)})² = <b>${formatNumber(times, 1)}</b> kali semula`,
      items: [
        { label: 'Ukuran', value: formatNumber(100 * s, 0), unit: '%' },
        { label: 'Satu putaran', value: formatNumber(period, 2), unit: 's' },
        { label: 'Laju putar', value: formatNumber(times, 1), unit: '× semula' },
      ],
      note: `Contoh: bola ini semula berputar sekali dalam ${FIRST} s. Massanya dianggap tetap dan tidak ada yang mengerem.`,
    };
  };

  const draw = (): Readout => {
    const end = END[v.topic];
    const t = played ?? end;
    return { ...(v.topic === 'beam' ? drawBeam(t) : drawCollapse(t)), done: played !== null && played >= end };
  };

  return {
    update(values) {
      v = values;
      turns = [0];
      for (let i = 0; i < END.collapse / 0.02; i += 1) turns.push(turns[i] + 0.02 / shrunkPeriod(FIRST, sizeAt((i + 0.5) * 0.02)));
      played = null;
      return draw();
    },
    tick(dt) {
      const end = END[v.topic];
      if (played === null || played >= end) played = 0;
      played = Math.min(end, played + dt);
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
