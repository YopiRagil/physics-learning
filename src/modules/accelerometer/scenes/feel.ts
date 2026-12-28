// Dasar level: tilt the phone, push it sideways or let it drop on a cushion, and watch the mass on its springs lag behind.
import { fall, FALL_END, G, HOLD, push, PUSH_TIME, restReading } from '../../../core/physics/accelerometer';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, num, PHONE, phone, plot, RAD, sig, stage } from './view';

interface Values {
  act: 'tilt' | 'push' | 'fall';
  angle: number; // degrees
  peak: number; // m/s^2
  drop: number; // m
}

const TURN_TIME = 2; // s
const TILT_END = 3; // s
const SLOW = { tilt: 1, push: 5, fall: 7 };
const END = { tilt: TILT_END, push: PUSH_TIME * 1.2, fall: FALL_END };
const SHOWN = { tilt: TILT_END, push: 0.25, fall: HOLD + 0.2 }; // moment of the picture before the start
const PER_G = { tilt: 13, push: 13, fall: 4.5 }; // drawn way of the mass for 1 g
const PER_METRE = 39;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.32, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Ponsel dengan massa pada pegas di dalamnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.1, 0.4] });
  let v: Values = { act: 'tilt', angle: 60, peak: 4, drop: 1 };
  let played: number | null = null;

  const turnAt = (t: number) => {
    const u = Math.min(1, t / TURN_TIME);
    return v.angle * RAD * u * u * (3 - 2 * u);
  };
  const reading = (t: number): [number, number] => {
    if (v.act === 'tilt') return restReading(turnAt(t));
    if (v.act === 'push') return [push(v.peak, t).acceleration / G, 1];
    return [0, fall(v.drop, t).reading];
  };

  const draw = (): Readout => {
    kit.clear();
    const t = Math.min(played === null ? SHOWN[v.act] : played / SLOW[v.act], END[v.act]);
    const [x, y] = reading(t);
    const total = Math.hypot(x, y);
    const turn = v.act === 'tilt' ? turnAt(t) : 0;
    const quarter = Math.round(turn / (Math.PI / 2));
    const lag: [number, number] = [-x * PER_G[v.act], -y * PER_G[v.act]];
    const dropping = v.act === 'fall' ? fall(v.drop, t) : null;
    const pushing = v.act === 'push' ? push(v.peak, t) : null;
    const center: [number, number, number] = dropping ? [0, -34 + PER_METRE * dropping.height, 0] : pushing ? [-38 + 76 * pushing.part, -8, 0] : [0, 2, 0];
    if (dropping) {
      const pressed = dropping.phase === 'land' || dropping.phase === 'rest' ? dropping.height : 0.5;
      const top = -34 - PHONE.height / 2 + PER_METRE * pressed;
      view.box([0, (top - 106) / 2, 0], [96, top + 106, 50], '#7c3aed', { opacity: 0.85, bias: -60 });
      view.label([48, top - 8, 0], 'k-text', 'bantal', { dx: 6, anchor: 'start', fill: '#c4b5fd' });
    } else {
      view.box([0, -84, 0], [220, 4, 54], COLORS.base, { opacity: 0.8, bias: -80 });
    }
    phone(view, center, turn, lag, -quarter * (Math.PI / 2));
    if (pushing && Math.abs(x) > 0.02) {
      const way = Math.sign(x);
      const reach = 14 + 34 * Math.abs(x);
      const from = center[0] - way * (PHONE.width / 2 + reach + 4);
      view.arrow([from, 12, 0], [from + way * reach, 12, 0], COLORS.push, 5, { bias: 60 });
    }
    view.paint(kit.layer);

    const end = END[v.act];
    const high = v.act === 'fall' ? 4 : 1;
    const { X, Y, curve } = plot(kit, [0, end], v.act === 'fall' ? [0, 4] : [-1, 1], 0, { x: 'waktu (detik)', y: 'bacaan sensor (g)', xMarks: [end / 2, end], yMarks: v.act === 'fall' ? [1, 2, 3, 4] : [-1, 0, high] });
    if (v.act !== 'fall') kit.path(curve(0, t, (s) => reading(s)[0], 80), COLORS.x, 2);
    kit.path(curve(0, t, (s) => reading(s)[1], v.act === 'fall' ? 240 : 80), COLORS.y, 2);
    if (v.act !== 'fall') kit.circle(X(t), Y(x), 3.6, COLORS.x, '#0f172a');
    kit.circle(X(t), Y(y), 3.6, COLORS.y, '#0f172a');
    if (v.act !== 'fall') kit.text(330, 240, 'biru: ke sisi kanan', 'k-text', 'middle', COLORS.x);
    kit.text(330, v.act === 'fall' ? 240 : 253, 'hijau: ke sisi atas', 'k-text', 'middle', COLORS.y);

    let status = '';
    let color = COLORS.good;
    let title = '';
    let line = '';
    if (v.act === 'tilt') {
      const degrees = Math.round(turn / RAD);
      title = degrees === 0 ? 'Ponsel tegak' : `Dimiringkan ${Math.abs(degrees)}° ke ${degrees > 0 ? 'kiri' : 'kanan'}`;
      line = 'dipegang, tidak didorong';
      status = quarter === 0 ? (degrees === 0 ? 'Massa turun ke sisi bawah: gambar tegak' : 'Miringnya kurang dari 45°: gambar belum diputar') : 'Miringnya lebih dari 45°: gambar diputar';
      color = quarter === 0 ? COLORS.good : COLORS.mass;
    } else if (pushing) {
      const a = pushing.acceleration;
      title = Math.abs(a) < 0.05 ? 'Tidak dipercepat' : a > 0 ? `Didorong ke kanan ${num(a, 1)} m/s²` : `Direm ${num(-a, 1)} m/s²`;
      line = t >= PUSH_TIME ? 'sudah berhenti' : t === 0 ? 'masih diam' : 'bergerak ke kanan';
      status = Math.abs(a) < 0.05 ? 'Tidak didorong: massa hanya turun oleh beratnya' : a > 0 ? 'Ponsel mendahului, massa tertinggal ke kiri' : 'Ponsel melambat, massa masih melaju ke kanan';
      color = Math.abs(a) < 0.05 ? COLORS.good : COLORS.push;
    } else if (dropping) {
      title = { hold: 'Masih dipegang', fall: 'Jatuh bebas', land: 'Ditahan bantal', rest: 'Diam di atas bantal' }[dropping.phase];
      line = `dilepas ${num(v.drop, 2)} m di atas bantal`;
      status = { hold: 'Pegas menahan berat massa: terbaca 1 g', fall: 'Massa dan ponsel jatuh bersama: pegas lurus, 0 g', land: `Bantal mengerem: pegas ditekan, ${sig(dropping.reading)} g`, rest: 'Diam lagi: terbaca 1 g' }[dropping.phase];
      color = dropping.phase === 'fall' ? COLORS.x : dropping.phase === 'land' ? COLORS.warn : COLORS.good;
    }
    kit.text(12, 18, title, 'k-strong');
    kit.text(388, 18, `terbaca ${num(total, 2)} g`, 'k-strong', 'end', COLORS.mass);
    kit.text(12, 34, line, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', color);
    kit.text(200, 288, v.act === 'tilt' ? 'Sensor digambar sangat besar. Gerak massanya dilebih-lebihkan.' : `Diperlambat ${SLOW[v.act]} kali. Sensor dan gerak massanya dilebih-lebihkan.`, 'k-muted', 'middle');
    return {
      formulaHtml: v.act === 'fall' ? `bacaan = <b>${sig(y)} g</b>` : `bacaan = √(${num(x, 2)}² + ${num(y, 2)}²) = <b>${num(total, 2)} g</b>`,
      items: [
        ...(v.act === 'fall' ? [] : [{ label: 'Ke sisi kanan ponsel', value: num(x, 2), unit: 'g' }]),
        { label: 'Ke sisi atas ponsel', value: num(y, 2), unit: 'g' },
        ...(v.act === 'fall' ? [{ label: 'Bacaan terbesar saat mendarat', value: sig(1 + v.drop / 0.5), unit: 'g' }] : []),
      ],
      note: v.act === 'push' ? `Jarak sebenarnya ${sig(push(v.peak, t).distance)} m, digambar lebih pendek. Getaran massa sesudah didorong tidak digambar.`
        : v.act === 'fall' ? 'Hambatan udara diabaikan. Bantal dianggap mengerem dengan gaya tetap sejauh 0,5 m.' : '1 g berarti pegas menahan massa sekuat saat ponsel diam.',
      done: played !== null && played / SLOW[v.act] >= END[v.act],
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      const last = END[v.act] * SLOW[v.act];
      if (played !== null && played >= last) played = 0;
      played = Math.min(last, (played ?? 0) + dt);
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
