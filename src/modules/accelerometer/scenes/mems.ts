// Lanjut level: the comb capacitor of a chip sensor, its answer to fast shaking, and the growing error of a computed position.
import { combs, drift, flatUpTo, G, GAP, response, REST_CAPACITANCE, sag, thermalNoise } from '../../../core/physics/accelerometer';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, niceMax, num, plot, sig, spring, stage, TAU } from './view';

interface Values {
  topic: 'comb' | 'shake' | 'drift';
  load: number; // g
  natural: number; // kHz
  frequency: number; // Hz
  quality: number;
  bias: number; // mg
  time: number; // s
}

const CYCLE = 4; // s on screen
const SHAKE = 2; // s on screen for one shake
const RUN = 8; // s on screen
const PER_MICRON = 7; // drawn way for 1 micrometre in the comb picture
const [SIDE_A, SIDE_B] = ['#f87171', '#60a5fa'];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 121, cy: 146, scale: 0.94, yaw: 0.3, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Sensor gerak dalam cip', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.3, 0.8] });
  let v: Values = { topic: 'comb', load: 8, natural: 2, frequency: 1000, quality: 0.7, bias: 10, time: 60 };
  let played: number | null = null;

  const difference = (load: number) => {
    const [a, b] = combs(sag(load * G, v.natural * 1000));
    return (a - b) * 1e15;
  };

  // The chip lies flat: x is the sensing direction, z runs along the fingers.
  const comb = (): Readout => {
    const load = v.load * (played === null ? 1 : Math.sin((TAU * played) / CYCLE));
    const x = sag(load * G, v.natural * 1000);
    const [left, right] = combs(x).map((c) => c * 1e15);
    const shift = -PER_MICRON * x * 1e6;
    view.box([0, -14, 0], [224, 4, 128], '#1e293b', { bias: -200 });
    view.box([shift, 0, 0], [186, 12, 16], COLORS.mass, { bias: 2 });
    for (const side of [-1, 1]) {
      view.box([side * 109, 0, 0], [6, 14, 30], COLORS.body);
      spring(view, [side * 106, 2, 0], [shift + side * 93, 2, 0], 6, 6, 6);
    }
    for (const place of [-66, -22, 22, 66]) {
      for (const end of [-1, 1]) {
        view.box([place + shift, 0, end * 30], [4, 12, 44], COLORS.mass, { bias: 1 });
        view.box([place - 18, 0, end * 36], [4, 12, 44], SIDE_A);
        view.box([place + 18, 0, end * 36], [4, 12, 44], SIDE_B);
      }
    }
    view.paint(kit.layer);

    const high = niceMax(difference(16));
    const { X, Y, curve } = plot(kit, [-16, 16], [-high, high], 0, { x: 'percepatan (g)', y: 'selisih ΔC (fF)', xMarks: [-16, 16], yMarks: [-high, 0, high] });
    kit.path(curve(-16, 16, difference), COLORS.good, 2);
    kit.circle(X(load), Y(left - right), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, `merah ${num(left, 0)} fF`, 'k-text', 'middle', SIDE_A);
    kit.text(330, 253, `biru ${num(right, 0)} fF`, 'k-text', 'middle', SIDE_B);
    const still = Math.abs(load) < 0.05;
    kit.text(12, 18, `Percepatan ${num(load, 1)} g`, 'k-strong');
    kit.text(388, 18, `ΔC ${sig(left - right)} fF`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `massa bergeser ${sig(-x * 1e9)} nm`, 'k-text');
    kit.text(200, 272, still ? 'Massa di tengah: kedua kapasitansi sama' : load > 0 ? 'Massa ke kiri: celah merah menyempit, C merah naik' : 'Massa ke kanan: celah biru menyempit, C biru naik', 'k-strong', 'middle', still ? COLORS.good : load > 0 ? SIDE_A : SIDE_B);
    kit.text(200, 288, 'Kuning: massa. Hanya beberapa jari digambar, tidak sesuai skala.', 'k-muted', 'middle');
    const peak = sag(Math.abs(v.load) * G, v.natural * 1000);
    return {
      formulaHtml: `ΔC = 2 C<sub>0</sub> (x/d) / (1 − (x/d)²) = <b>${sig(difference(v.load))} fF</b> pada ${num(v.load, 0)} g`,
      items: [
        { label: 'Pergeseran terbesar', value: sig(peak * 1e9), unit: 'nm' },
        { label: 'Bagian dari celah', value: num((100 * peak) / GAP, 1), unit: '%' },
        { label: 'C₀', value: num(REST_CAPACITANCE * 1e15, 0), unit: 'fF' },
      ],
      note: 'Sensor contoh: celah 2 µm, luas jari tiap sisi 0,2 mm². Gaya listrik antarjari dan medan di tepi diabaikan.',
      done: false,
    };
  };

  const shake = (): Readout => {
    const f0 = v.natural * 1000;
    const ratio = v.frequency / f0;
    const { gain, lag } = response(ratio, v.quality);
    const angle = (TAU * (played ?? SHAKE / 4)) / SHAKE;
    // acceleration of the frame ~ sin(angle); the mass moves against it, later by `lag`
    const frame = -9 * Math.sin(angle);
    const shift = -7 * gain * Math.sin(angle - lag);
    view.box([0, -14, 0], [224, 4, 110], '#1e293b', { bias: -200 });
    for (const side of [-1, 1]) {
      view.box([frame, 0, side * 40], [176, 14, 6], COLORS.body, { bias: side * 10 });
      view.box([frame + side * 85, 0, 0], [6, 14, 74], COLORS.body);
      for (const z of [-14, 14]) spring(view, [frame + side * 82, 2, z], [frame + shift + side * 28, 2, z], 5, 4, 10);
    }
    view.box([frame + shift, 0, 0], [56, 14, 44], COLORS.mass, { bias: 6 });
    view.paint(kit.layer);

    const end = 8000;
    const high = niceMax(Math.max(1.5, ...Array.from({ length: 161 }, (_, k) => response((k * 50) / f0, v.quality).gain)));
    const { X, Y, curve } = plot(kit, [0, end], [0, high], 0, { x: 'getaran (Hz)', y: 'bacaan / sebenarnya', xMarks: [4000, end], yMarks: [high / 2, high] });
    kit.line(X(0), Y(1), X(end), Y(1), COLORS.spring, 1, '3 3');
    kit.path(curve(0, end, (f) => response(f / f0, v.quality).gain, 160), COLORS.good, 2);
    kit.circle(X(v.frequency), Y(gain), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'putus-putus: tepat', 'k-text', 'middle');
    const fine = Math.abs(gain - 1) <= 0.1;
    kit.text(12, 18, `Getaran ${num(v.frequency, 0)} Hz`, 'k-strong');
    kit.text(388, 18, `terbaca ${num(gain, 2)} kali`, 'k-strong', 'end', fine ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `frekuensi alami ${num(f0, 0)} Hz, Q = ${num(v.quality, 1)}`, 'k-text');
    kit.text(200, 272, fine ? 'Bacaannya masih tepat dalam batas 10%' : gain > 1 ? 'Di dekat resonansi: bacaannya terlalu besar' : 'Massa tidak sempat mengikuti: bacaannya terlalu kecil', 'k-strong', 'middle', fine ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Diperlambat ${num(v.frequency * SHAKE, 0)} kali. Gerak rangka tidak sesuai skala.`, 'k-muted', 'middle');
    const noise = thermalNoise(f0, v.quality) / G;
    return {
      formulaHtml: `|x| / (a/ω<sub>0</sub>²) = 1 / √((1 − r²)² + (r/Q)²) = <b>${num(gain, 2)}</b>, r = ${sig(ratio)}`,
      items: [
        { label: 'Tepat dalam 10% sampai', value: num(Math.floor(flatUpTo(v.quality) * v.natural * 100) * 10, 0), unit: 'Hz' },
        { label: 'Massa tertinggal', value: num((lag * 360) / TAU, 0), unit: '°' },
        { label: 'Derau panas', value: num(noise * 1e6, 1), unit: 'µg/√Hz' },
      ],
      note: 'Percepatan rangka sama besar pada semua frekuensi. Derau dihitung untuk massa contoh 5 µg pada 300 K; µg di satuan derau berarti sepersejuta g.',
      done: false,
    };
  };

  const driftTopic = (): Readout => {
    const b = (v.bias * G) / 1000;
    const t = v.time * (played === null ? 1 : Math.min(1, played / RUN));
    const wrong = drift(b, t);
    const last = drift(b, v.time);
    const high = niceMax(last);
    const start = -84;
    const along = (metres: number) => start + (168 * metres) / high;
    view.box([0, -8, 0], [222, 6, 76], COLORS.base, { bias: -200 });
    for (let k = 0; k <= 4; k += 1) view.line([[along((high * k) / 4), -4, -30], [along((high * k) / 4), -4, 36]], '#94a3b8', 1, { bias: -100 });
    for (const k of [0, 2, 4]) view.label([along((high * k) / 4), -4, 40], 'k-muted', `${num((high * k) / 4, 2)} m`, { dy: 14 });
    const flat = (x: number, color: string, options: { opacity?: number; bias: number }) => {
      view.box([x, 0, 0], [18, 5, 32], color, options);
      view.face([[x - 7, 3, -13], [x + 7, 3, -13], [x + 7, 3, 13], [x - 7, 3, 13]], options.opacity ? '#fed7aa' : COLORS.screen, { bias: options.bias + 2, opacity: options.opacity });
    };
    flat(along(0), COLORS.body, { bias: 0 });
    if (wrong > 0) flat(along(wrong), COLORS.warn, { opacity: 0.6, bias: 20 });
    view.label([along(0), 6, -16], 'k-text', 'sebenarnya', { dy: -26 });
    if (along(wrong) - along(0) > 90) view.label([along(wrong), 6, -16], 'k-text', 'hasil hitungan', { dy: -12, fill: COLORS.warn });
    view.paint(kit.layer);

    const { X, Y, curve } = plot(kit, [0, v.time], [0, high], 0, { x: 'waktu (detik)', y: 'salah letak (m)', xMarks: [v.time / 2, v.time], yMarks: [high / 2, high] });
    kit.path(curve(0, v.time, (s) => drift(b, s)), COLORS.warn, 2);
    kit.circle(X(t), Y(wrong), 4, '#ffffff', '#0f172a');
    kit.text(12, 18, `Setelah ${num(t, 0)} detik`, 'k-strong');
    kit.text(388, 18, `meleset ${sig(wrong)} m`, 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, `kesalahan tetap ${v.bias} mg = ${sig(b)} m/s²`, 'k-text');
    kit.text(200, 272, 'Ponselnya diam, tetapi hitungannya mengira ia pergi', 'k-strong', 'middle', COLORS.warn);
    kit.text(200, 288, `${v.time} detik ditayangkan dalam ${RUN} detik. Ukuran ponsel tidak sesuai skala.`, 'k-muted', 'middle');
    return {
      formulaHtml: `s = ½ b t² = ½ × ${sig(b)} × ${v.time}² = <b>${sig(last)} m</b>`,
      items: [
        { label: 'Laju semu di akhir', value: sig(b * v.time), unit: 'm/s' },
        { label: 'Salah letak di separuh waktu', value: sig(last / 4), unit: 'm' },
      ],
      note: 'Hanya kesalahan tetap satu sumbu yang dihitung. mg di sini berarti seperseribu g.',
      done: played !== null && played >= RUN,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return { comb, shake, drift: driftTopic }[v.topic]();
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      const last = v.topic === 'drift' ? RUN : Infinity;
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
